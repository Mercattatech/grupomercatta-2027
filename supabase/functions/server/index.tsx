import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as auth from "./auth.tsx";
import * as leads from "./leads.tsx";
import * as events from "./events.tsx";
import * as services from "./services.tsx";

const app = new Hono();

// Initialize Supabase client with service role key
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// IMPORTANTE: CORS Headers customizado - aplicar ANTES de tudo
const corsHeaders = {
  'Access-Control-Allow-Origin': '*', // Em produção, use 'https://www.grupomercatta.com.br'
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Auth-Token, apikey, x-client-info',
  'Access-Control-Max-Age': '600',
};

// Middleware CORS customizado - FORÇAR headers em TODAS as respostas
app.use('*', async (c, next) => {
  const startTime = Date.now();
  const method = c.req.method;
  const path = c.req.path;
  
  console.log(`\n========================================`);
  console.log(`📥 REQUEST: ${method} ${path}`);
  console.log(`🕐 Time: ${new Date().toISOString()}`);
  console.log(`🔍 Headers:`, JSON.stringify(Object.fromEntries(c.req.raw.headers.entries()), null, 2));
  
  // Se for OPTIONS, responder imediatamente
  if (c.req.method === 'OPTIONS') {
    console.log(`✅ OPTIONS - Responding with CORS headers`);
    console.log(`========================================\n`);
    return new Response(null, {
      status: 204,
      headers: corsHeaders
    });
  }

  // Processar requisição
  try {
    await next();
    
    const duration = Date.now() - startTime;
    console.log(`✅ RESPONSE: ${c.res.status} (${duration}ms)`);
    console.log(`========================================\n`);
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`❌ ERROR: ${error} (${duration}ms)`);
    console.error(`Stack:`, error.stack);
    console.log(`========================================\n`);
    throw error;
  }

  // FORÇAR headers CORS na resposta (sobrescrever se necessário)
  Object.entries(corsHeaders).forEach(([key, value]) => {
    c.res.headers.set(key, value);
  });
});

// Create storage bucket on startup
const BUCKET_NAME = 'make-176c04f1-services';
const CLIENTS_BUCKET_NAME = 'make-176c04f1-clients';
const BLOG_BUCKET_NAME = 'make-176c04f1-blog';
const EVENTS_BUCKET_NAME = 'make-176c04f1-events';
const SERVICES_BUCKET_NAME = 'make-176c04f1-services';

async function initializeStorage() {
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === BUCKET_NAME);
    const clientsBucketExists = buckets?.some(bucket => bucket.name === CLIENTS_BUCKET_NAME);
    const blogBucketExists = buckets?.some(bucket => bucket.name === BLOG_BUCKET_NAME);
    const eventsBucketExists = buckets?.some(bucket => bucket.name === EVENTS_BUCKET_NAME);
    const servicesBucketExists = buckets?.some(bucket => bucket.name === SERVICES_BUCKET_NAME);
    
    if (!bucketExists) {
      await supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']
      });
      console.log(`Storage bucket "${BUCKET_NAME}" created successfully`);
    } else {
      console.log(`Storage bucket "${BUCKET_NAME}" already exists`);
    }
    
    if (!clientsBucketExists) {
      await supabase.storage.createBucket(CLIENTS_BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
      });
      console.log(`Storage bucket "${CLIENTS_BUCKET_NAME}" created successfully`);
    } else {
      console.log(`Storage bucket "${CLIENTS_BUCKET_NAME}" already exists`);
    }
    
    if (!blogBucketExists) {
      await supabase.storage.createBucket(BLOG_BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
      });
      console.log(`Storage bucket "${BLOG_BUCKET_NAME}" created successfully`);
    } else {
      console.log(`Storage bucket "${BLOG_BUCKET_NAME}" already exists`);
    }
    
    if (!eventsBucketExists) {
      await supabase.storage.createBucket(EVENTS_BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']
      });
      console.log(`Storage bucket "${EVENTS_BUCKET_NAME}" created successfully`);
    } else {
      console.log(`Storage bucket "${EVENTS_BUCKET_NAME}" already exists`);
    }
    
    if (!servicesBucketExists) {
      await supabase.storage.createBucket(SERVICES_BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']
      });
      console.log(`Storage bucket "${SERVICES_BUCKET_NAME}" created successfully`);
    } else {
      console.log(`Storage bucket "${SERVICES_BUCKET_NAME}" already exists`);
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
}

// Initialize storage on startup
initializeStorage();

// Enable logger
app.use('*', logger(console.log));

// Health check endpoint
app.get("/make-server-176c04f1/health", (c) => {
  return c.json({ 
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "2.0.1" // Updated to force reload
  });
});

// Test endpoint for blog generate
app.get("/make-server-176c04f1/blog/test", (c) => {
  return c.json({ 
    status: "ok",
    message: "Blog generate endpoint is accessible",
    timestamp: new Date().toISOString()
  });
});

// Upload image endpoint
app.post("/make-server-176c04f1/upload-image", async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const fileExt = file.name.split('.').pop();
    const fileName = `service-${timestamp}-${randomString}.${fileExt}`;

    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, uint8Array, {
        contentType: file.type,
        upsert: false
      });

    if (error) {
      console.error('Storage upload error:', error);
      return c.json({ error: `Upload failed: ${error.message}` }, 500);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

    return c.json({ 
      success: true, 
      url: publicUrl,
      fileName: fileName
    });
  } catch (error) {
    console.error('Upload error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Delete image endpoint
app.delete("/make-server-176c04f1/delete-image/:fileName", async (c) => {
  try {
    const fileName = c.req.param('fileName');
    
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([fileName]);

    if (error) {
      console.error('Storage delete error:', error);
      return c.json({ error: `Delete failed: ${error.message}` }, 500);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// ============ CLIENT LOGOS ENDPOINTS ============

// Upload client logo
app.post("/make-server-176c04f1/clients", async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    const name = formData.get('name') as string;
    
    if (!file || !name) {
      return c.json({ error: 'File and name are required' }, 400);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const fileExt = file.name.split('.').pop();
    const fileName = `client-${timestamp}-${randomString}.${fileExt}`;

    // Convert File to Uint8Array
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(CLIENTS_BUCKET_NAME)
      .upload(fileName, uint8Array, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      console.error('Storage upload error for client logo:', uploadError);
      return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(CLIENTS_BUCKET_NAME)
      .getPublicUrl(fileName);

    // Get current max order
    const allClients = await kv.getByPrefix('client:');
    const maxOrder = allClients.length > 0 
      ? Math.max(...allClients.map((c: any) => c.order || 0))
      : -1;

    // Save to KV with order
    const clientId = `${timestamp}-${randomString}`;
    const client = {
      id: clientId,
      name: name.trim(),
      logoUrl: publicUrl,
      fileName: fileName,
      order: maxOrder + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`client:${clientId}`, client);

    return c.json({ 
      success: true, 
      client
    });
  } catch (error) {
    console.error('Client upload error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Get all client logos
app.get("/make-server-176c04f1/clients", async (c) => {
  try {
    const clients = await kv.getByPrefix('client:');
    
    // Sort by order ascending (or by createdAt if order is missing)
    const sortedClients = clients.sort((a: any, b: any) => {
      if (a.order !== undefined && b.order !== undefined) {
        return a.order - b.order;
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    return c.json({ 
      success: true, 
      clients: sortedClients
    });
  } catch (error) {
    console.error('Error fetching clients:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Delete client logo
app.delete("/make-server-176c04f1/clients/:clientId", async (c) => {
  try {
    const clientId = c.req.param('clientId');
    
    // Get client data
    const client = await kv.get(`client:${clientId}`);
    
    if (!client) {
      return c.json({ error: 'Client not found' }, 404);
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from(CLIENTS_BUCKET_NAME)
      .remove([client.fileName]);

    if (storageError) {
      console.error('Storage delete error for client logo:', storageError);
      return c.json({ error: `Delete failed: ${storageError.message}` }, 500);
    }

    // Delete from KV
    await kv.del(`client:${clientId}`);

    return c.json({ success: true });
  } catch (error) {
    console.error('Client delete error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Update client (name and/or logo)
app.put("/make-server-176c04f1/clients/:clientId", async (c) => {
  try {
    const clientId = c.req.param('clientId');
    const formData = await c.req.formData();
    const name = formData.get('name') as string;
    const file = formData.get('file') as File | null;
    
    // Get existing client
    const existingClient = await kv.get(`client:${clientId}`);
    
    if (!existingClient) {
      return c.json({ error: 'Client not found' }, 404);
    }

    let logoUrl = existingClient.logoUrl;
    let fileName = existingClient.fileName;

    // If new file is provided, upload it and delete old one
    if (file && file.size > 0) {
      // Upload new file
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const fileExt = file.name.split('.').pop();
      const newFileName = `client-${timestamp}-${randomString}.${fileExt}`;

      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      const { error: uploadError } = await supabase.storage
        .from(CLIENTS_BUCKET_NAME)
        .upload(newFileName, uint8Array, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) {
        console.error('Storage upload error for updated client logo:', uploadError);
        return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
      }

      // Delete old file
      await supabase.storage
        .from(CLIENTS_BUCKET_NAME)
        .remove([existingClient.fileName]);

      // Get new public URL
      const { data: { publicUrl } } = supabase.storage
        .from(CLIENTS_BUCKET_NAME)
        .getPublicUrl(newFileName);

      logoUrl = publicUrl;
      fileName = newFileName;
    }

    // Update client data
    const updatedClient = {
      ...existingClient,
      name: name || existingClient.name,
      logoUrl,
      fileName,
      updatedAt: new Date().toISOString()
    };

    // Save to KV
    await kv.set(`client:${clientId}`, updatedClient);

    return c.json({ 
      success: true, 
      client: updatedClient
    });
  } catch (error) {
    console.error('Client update error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Reorder clients
app.post("/make-server-176c04f1/clients/reorder", async (c) => {
  try {
    const { orderedIds } = await c.req.json();
    
    if (!Array.isArray(orderedIds)) {
      return c.json({ error: 'orderedIds must be an array' }, 400);
    }

    // Get all clients
    const clients = await kv.getByPrefix('client:');
    
    // Update order for each client
    const updates = orderedIds.map(async (clientId: string, index: number) => {
      const client = clients.find((c: any) => c.id === clientId);
      if (client) {
        const updatedClient = {
          ...client,
          order: index,
          updatedAt: new Date().toISOString()
        };
        await kv.set(`client:${clientId}`, updatedClient);
        return updatedClient;
      }
      return null;
    });

    await Promise.all(updates);

    return c.json({ success: true });
  } catch (error) {
    console.error('Reorder error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// ============ BLOG ENDPOINTS ============

// Generate article with AI
app.post("/make-server-176c04f1/blog/generate", async (c) => {
  console.log('[Blog Generate] Request received');
  
  try {
    const body = await c.req.json();
    console.log('[Blog Generate] Request body:', body);
    
    const { theme } = body;
    
    if (!theme) {
      console.log('[Blog Generate] Missing theme parameter');
      return c.json({ error: 'Theme is required' }, 400);
    }

    console.log('[Blog Generate] Theme selected:', theme);

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      console.log('[Blog Generate] OPENAI_API_KEY not configured');
      return c.json({ error: 'OPENAI_API_KEY not configured' }, 500);
    }

    console.log('[Blog Generate] OpenAI API key found');

    // Step 1.5: Get existing articles for correlation
    console.log('[Blog Generate] Step 1.5: Fetching existing articles for correlation...');
    let existingArticles = [];
    try {
      const articles = await kv.getByPrefix('blog:');
      existingArticles = articles
        .filter((a: any) => a.status === 'published')
        .map((a: any) => ({ title: a.title, slug: a.slug }))
        .slice(0, 5); // Get up to 5 most recent articles
      console.log('[Blog Generate] Found', existingArticles.length, 'existing articles for correlation');
    } catch (error) {
      console.log('[Blog Generate] Could not fetch existing articles:', error.message);
    }

    // Theme definitions
    const ARTICLE_THEMES: any = {
      'marketing': {
        name: 'Marketing Digital',
        prompts: [
          'Estratégias de marketing digital para 2026',
          'Como usar redes sociais para gerar leads',
          'SEO: técnicas avançadas de otimização',
          'Inbound marketing: atraindo clientes com conteúdo',
          'Email marketing: melhores práticas'
        ]
      },
      'ai': {
        name: 'Inteligência Artificial',
        prompts: [
          'IA no marketing: ferramentas e aplicações',
          'ChatGPT para empresas: casos de uso',
          'Automação com IA: aumentando produtividade',
          'IA generativa: impacto nos negócios',
          'Machine Learning aplicado ao marketing'
        ]
      },
      'entrepreneurship': {
        name: 'Empreendedorismo',
        prompts: [
          'Como começar um negócio digital do zero',
          'Validação de ideias de negócio',
          'Modelo de negócio SaaS: guia completo',
          'Como escalar uma startup',
          'Captação de recursos para startups'
        ]
      },
      'careers': {
        name: 'Carreiras',
        prompts: [
          'Carreira em marketing digital: guia completo',
          'Profissões do futuro em tecnologia',
          'Como se destacar no mercado de trabalho',
          'Transição de carreira para tech',
          'Personal branding para profissionais'
        ]
      }
    };

    const selectedTheme = ARTICLE_THEMES[theme];
    if (!selectedTheme) {
      console.log('[Blog Generate] Invalid theme');
      return c.json({ error: 'Invalid theme' }, 400);
    }

    // Select random prompt
    const randomPrompt = selectedTheme.prompts[Math.floor(Math.random() * selectedTheme.prompts.length)];
    console.log('[Blog Generate] Selected prompt:', randomPrompt);

    // Step 1: Generate content with AI
    console.log('[Blog Generate] Step 1: Calling OpenAI API...');
    
    const systemPrompt = `Você é um redator especialista em conteúdo corporativo para o Grupo Mercatta, uma agência martech e educação digital com mais de 17 anos de mercado.

INSTRUÇÕES DE FORMATAÇÃO HTML:
- Use títulos H2 com: style="font-family: Arial, sans-serif; font-weight: bold; margin-top: 2rem; margin-bottom: 1.5rem;"
- Use títulos H3 com: style="font-family: Arial, sans-serif; font-weight: bold; margin-top: 1.5rem; margin-bottom: 1rem;"
- Use parágrafos <p> com: style="font-family: Arial, sans-serif; line-height: 1.8; margin-bottom: 1.5rem;"
- Use <strong> para texto em negrito (mas NÃO deixe parágrafos inteiros em negrito)
- Use listas <ul> e <ol> com margin-bottom: 1.5rem
- Após cada título (h2, h3), sempre adicione quebra de linha com o margin-bottom
- Após cada parágrafo que termina com ponto final, o margin-bottom garante espaçamento

INSTRUÇÕES DE CONTEÚDO:
- Escreva artigos profissionais, informativos e otimizados para SEO
- Use tom corporativo mas acessível
- Inclua dados, estatísticas e exemplos práticos
- SEMPRE termine com uma seção "Conclusão"
- NÃO inclua saudações ou despedidas (isso será adicionado depois)
- Tamanho: 1500-2000 palavras
- SEMPRE retorne JSON válido no formato especificado

INSTRUÇÕES ESPECIAIS PARA COVERIMAGEQUERY:
- Para artigos de Marketing Digital, use termos como: "digital marketing strategy", "social media team", "seo analytics dashboard", "content marketing workspace"
- Para artigos de IA, use termos como: "artificial intelligence technology", "ai neural network", "machine learning code", "chatbot interface"
- Para artigos de Empreendedorismo, use termos como: "entrepreneur presentation", "startup team meeting", "business planning workspace", "startup office"
- Para artigos de Carreiras, use termos como: "professional career growth", "job interview success", "remote work professional", "career development training"
- SEMPRE use 2-3 palavras específicas em inglês que representem EXATAMENTE a essência visual do artigo`;

    const userPrompt = `Crie um artigo completo sobre: \"${randomPrompt}\"

Tema: ${selectedTheme.name}

Retorne APENAS um JSON válido (sem markdown, sem \`\`\`json) neste formato exato:
{
  "title": "Título atrativo e otimizado para SEO (máx 60 caracteres)",
  "excerpt": "Resumo do artigo em 1-2 frases (máx 160 caracteres)",
  "content": "HTML completo do artigo com <h2>, <h3>, <p>, <ul>, <ol>, <strong>, etc. Bem estruturado e longo (1500-2000 palavras). IMPORTANTE: Adicione margin-top: 1.5rem após cada <h2> e <h3>, e margin-bottom: 1rem em cada <p>",
  "metaTitle": "Título SEO otimizado (50-60 caracteres)",
  "metaDescription": "Meta descrição para Google (150-160 caracteres)",
  "keywords": ["palavra1", "palavra2", "palavra3", "palavra4", "palavra5"],
  "coverImageQuery": "2-3 palavras específicas em inglês que representem perfeitamente o tema visual do artigo (ex: 'digital marketing team', 'ai technology screen', 'entrepreneur presentation', 'career professional workspace')"
}`;

    let aiResponse;
    try {
      aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.8,
          max_tokens: 4000
        })
      });
    } catch (error) {
      console.error('[Blog Generate] OpenAI fetch error:', error);
      return c.json({ error: `Failed to connect to OpenAI: ${error.message}` }, 500);
    }

    if (!aiResponse.ok) {
      const errorData = await aiResponse.text();
      console.error('[Blog Generate] OpenAI API error:', aiResponse.status, errorData);
      return c.json({ error: `OpenAI API error: ${errorData}` }, 500);
    }

    console.log('[Blog Generate] OpenAI API response received');

    let aiData, article;
    try {
      aiData = await aiResponse.json();
      let content = aiData.choices[0].message.content.trim();
      console.log('[Blog Generate] AI content length:', content.length);
      
      // Remove markdown code blocks if present
      if (content.startsWith('```')) {
        content = content.replace(/```json?\n?/g, '').replace(/```\n?/g, '').trim();
      }
      
      article = JSON.parse(content);
      console.log('[Blog Generate] Article parsed successfully:', article.title);
    } catch (error) {
      console.error('[Blog Generate] Error parsing AI response:', error);
      return c.json({ error: `Failed to parse AI response: ${error.message}` }, 500);
    }

    // Generate slug
    const generateSlug = (text: string): string => {
      return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
        .substring(0, 100);
    };

    article.slug = generateSlug(article.title);
    console.log('[Blog Generate] Slug generated:', article.slug);

    // Step 1.7: Add related articles section
    console.log('[Blog Generate] Step 1.7: Adding related articles section...');
    
    let relatedArticlesHTML = '';
    if (existingArticles.length > 0) {
      // Select up to 3 random articles
      const shuffled = [...existingArticles].sort(() => 0.5 - Math.random());
      const selectedArticles = shuffled.slice(0, Math.min(3, existingArticles.length));
      
      relatedArticlesHTML = `
<div style="margin-top: 3rem; padding: 2rem; background-color: #f8f9fa; border-radius: 8px;">
  <h2 style="font-family: Arial, sans-serif; font-weight: bold; margin-top: 0; margin-bottom: 1.5rem; color: #D72638;">Artigos Relacionados</h2>
  <ul style="list-style: none; padding: 0; margin: 0;">
    ${selectedArticles.map(a => `
    <li style="margin-bottom: 1rem;">
      <a href="/blog/${a.slug}" style="color: #1a1a1a; text-decoration: none; font-family: Arial, sans-serif; font-size: 1.1rem; display: block; padding: 0.75rem; background-color: white; border-radius: 4px; transition: all 0.2s;">
        <strong>→</strong> ${a.title}
      </a>
    </li>
    `).join('')}
  </ul>
</div>`;
      console.log('[Blog Generate] Added', selectedArticles.length, 'related articles');
    } else {
      console.log('[Blog Generate] No existing articles found for related section');
    }

    // Add related articles before author signature
    article.content += relatedArticlesHTML;

    // Add author signature
    article.content += `
<div style="margin-top: 3rem; padding-top: 2rem; border-top: 2px solid #e5e5e5;">
  <p style="margin-bottom: 0.5rem;"><strong>Matheus Conti</strong></p>
  <p style="color: #666666; margin-bottom: 0;">CEO - Grupo Mercatta</p>
</div>`;

    // Generate timestamp and random string for unique identifiers
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);

    // Step 2: Generate image with DALL-E 3
    console.log('[Blog Generate] Step 2: Generating image with DALL-E 3...');
    
    let imageBuffer;
    let imageSuccess = false;
    
    // Create a detailed prompt for DALL-E based on the article theme
    const imagePromptMap: any = {
      'marketing': 'A cinematic professional digital marketing workspace, team collaborating on laptops with analytics dashboards on large screens, modern bright office with glass walls, natural daylight, depth of field, realistic photography, 8k quality, professional color grading',
      'ai': 'A cinematic futuristic artificial intelligence technology scene, neural networks visualization, modern tech workspace with holographic displays, blue ambient lighting, depth of field, realistic photography, 8k quality, cinematic color grading',
      'entrepreneurship': 'A cinematic dynamic startup team meeting, entrepreneurs presenting innovative ideas on digital screens, modern sleek office space with natural light, depth of field, realistic photography, 8k quality, professional color grading',
      'careers': 'A cinematic professional career development scene, business professionals in modern corporate environment, elegant office workspace with natural lighting, depth of field, realistic photography, 8k quality, cinematic color grading'
    };
    
    // Get the appropriate image prompt based on theme
    let imagePrompt = imagePromptMap[theme] || 'A cinematic professional modern business workspace with people collaborating, bright office environment with natural lighting, depth of field, realistic photography, 8k quality, professional color grading';
    
    // Add variation to the prompt to ensure uniqueness
    const variations = [
      'morning golden hour lighting through large windows',
      'diverse international team members in focus',
      'ultra-modern minimalist Scandinavian design aesthetic',
      'warm ambient lighting with bokeh background',
      'dynamic composition with leading lines and symmetry'
    ];
    const randomVariation = variations[Math.floor(Math.random() * variations.length)];
    imagePrompt = `${imagePrompt} ${randomVariation}`;
    
    console.log('[Blog Generate] DALL-E prompt:', imagePrompt);
    
    try {
      const dalleResponse = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'dall-e-3',
          prompt: imagePrompt,
          n: 1,
          size: '1792x1024',
          quality: 'standard',
          style: 'natural'
        })
      });

      if (!dalleResponse.ok) {
        const errorData = await dalleResponse.text();
        console.error('[Blog Generate] DALL-E API error:', dalleResponse.status, errorData);
        throw new Error(`DALL-E API error: ${errorData}`);
      }

      const dalleData = await dalleResponse.json();
      const imageUrl = dalleData.data[0].url;
      
      console.log('[Blog Generate] DALL-E image URL generated:', imageUrl);
      
      // Download the image from DALL-E
      const imageResponse = await fetch(imageUrl);
      
      if (imageResponse.ok) {
        imageBuffer = await imageResponse.arrayBuffer();
        console.log('[Blog Generate] Image downloaded successfully, size:', imageBuffer.byteLength);
        imageSuccess = true;
      } else {
        console.log('[Blog Generate] Failed to download DALL-E image, status:', imageResponse.status);
      }
    } catch (error) {
      console.error('[Blog Generate] DALL-E generation error:', error.message);
    }
    
    if (!imageSuccess || !imageBuffer) {
      console.error('[Blog Generate] Failed to generate image with DALL-E');
      return c.json({ 
        error: 'Failed to generate cover image with AI. Please try again.' 
      }, 500);
    }

    // Step 3: Upload image to Supabase
    console.log('[Blog Generate] Step 3: Uploading image to Supabase...');
    
    const fileName = `blog-ai-${timestamp}-${randomString}.jpg`;

    let publicUrl;
    try {
      const { error: uploadError } = await supabase.storage
        .from(BLOG_BUCKET_NAME)
        .upload(fileName, new Uint8Array(imageBuffer), {
          contentType: 'image/jpeg',
          upsert: false
        });

      if (uploadError) {
        console.error('[Blog Generate] Storage upload error:', uploadError);
        return c.json({ error: `Failed to upload cover image: ${uploadError.message}` }, 500);
      }

      const { data: { publicUrl: url } } = supabase.storage
        .from(BLOG_BUCKET_NAME)
        .getPublicUrl(fileName);
      
      publicUrl = url;
      console.log('[Blog Generate] Image uploaded successfully:', publicUrl);
    } catch (error) {
      console.error('[Blog Generate] Upload error:', error);
      return c.json({ error: `Failed to upload image: ${error.message}` }, 500);
    }

    // Step 4: Save post to database
    console.log('[Blog Generate] Step 4: Saving post to database...');
    
    const postId = `${timestamp}-${randomString}`;
    const now = new Date().toISOString();

    const post = {
      id: postId,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      coverImage: publicUrl,
      coverImageAlt: article.title,
      fileName: fileName,
      metaTitle: article.metaTitle,
      metaDescription: article.metaDescription,
      author: 'Matheus Conti - CEO - Grupo Mercatta',
      readTime: Math.ceil(article.content.split(' ').length / 200),
      status: 'published',
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
      generatedByAI: true,
      theme: selectedTheme.name,
      keywords: article.keywords
    };

    try {
      await kv.set(`blog:${postId}`, post);
      console.log('[Blog Generate] Post saved successfully:', postId);
    } catch (error) {
      console.error('[Blog Generate] Database save error:', error);
      return c.json({ error: `Failed to save post: ${error.message}` }, 500);
    }

    console.log('[Blog Generate] Article generation completed successfully!');
    
    return c.json({ 
      success: true, 
      post,
      message: `Article "${article.title}" generated and published successfully!`
    });
  } catch (error) {
    console.error('[Blog Generate] Unexpected error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Create blog post
app.post("/make-server-176c04f1/blog/posts", async (c) => {
  try {
    const formData = await c.req.formData();
    const title = formData.get('title') as string;
    const slug = formData.get('slug') as string;
    const excerpt = formData.get('excerpt') as string;
    const content = formData.get('content') as string;
    const coverImageAlt = formData.get('coverImageAlt') as string;
    const metaTitle = formData.get('metaTitle') as string;
    const metaDescription = formData.get('metaDescription') as string;
    const author = formData.get('author') as string;
    const readTime = parseInt(formData.get('readTime') as string) || 5;
    const status = formData.get('status') as string;
    const scheduledFor = formData.get('scheduledFor') as string;
    const file = formData.get('file') as File;
    
    if (!title || !slug || !excerpt || !content || !file) {
      return c.json({ error: 'Required fields missing' }, 400);
    }

    // Upload cover image
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const fileExt = file.name.split('.').pop();
    const fileName = `blog-${timestamp}-${randomString}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from(BLOG_BUCKET_NAME)
      .upload(fileName, uint8Array, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      console.error('Blog cover upload error:', uploadError);
      return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
    }

    const { data: { publicUrl } } = supabase.storage
      .from(BLOG_BUCKET_NAME)
      .getPublicUrl(fileName);

    // Create post
    const postId = `${timestamp}-${randomString}`;
    const now = new Date().toISOString();
    
    const post = {
      id: postId,
      title: title.trim(),
      slug: slug.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      coverImage: publicUrl,
      coverImageAlt: coverImageAlt || title,
      fileName: fileName,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || excerpt,
      author: author || 'Grupo Mercatta',
      readTime,
      status: status || 'draft',
      scheduledFor: scheduledFor || null,
      publishedAt: status === 'published' ? now : null,
      createdAt: now,
      updatedAt: now
    };

    await kv.set(`blog:${postId}`, post);

    return c.json({ success: true, post });
  } catch (error) {
    console.error('Blog post creation error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Get all blog posts (with optional status filter)
app.get("/make-server-176c04f1/blog/posts", async (c) => {
  try {
    const status = c.req.query('status');
    let posts = await kv.getByPrefix('blog:');
    
    // Filter by status if provided
    if (status) {
      posts = posts.filter((p: any) => p.status === status);
    }
    
    // Sort by publishedAt desc (or createdAt if not published)
    posts.sort((a: any, b: any) => {
      const dateA = new Date(a.publishedAt || a.createdAt).getTime();
      const dateB = new Date(b.publishedAt || b.createdAt).getTime();
      return dateB - dateA;
    });

    return c.json({ success: true, posts });
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Get single blog post by slug
app.get("/make-server-176c04f1/blog/posts/:slug", async (c) => {
  try {
    const slug = c.req.param('slug');
    const posts = await kv.getByPrefix('blog:');
    const post = posts.find((p: any) => p.slug === slug);
    
    if (!post) {
      return c.json({ error: 'Post not found' }, 404);
    }

    // Only return published posts to public
    if (post.status !== 'published') {
      return c.json({ error: 'Post not found' }, 404);
    }

    return c.json({ success: true, post });
  } catch (error) {
    console.error('Error fetching blog post:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Update blog post
app.put("/make-server-176c04f1/blog/posts/:postId", async (c) => {
  try {
    const postId = c.req.param('postId');
    const formData = await c.req.formData();
    
    const existingPost = await kv.get(`blog:${postId}`);
    if (!existingPost) {
      return c.json({ error: 'Post not found' }, 404);
    }

    let coverImage = existingPost.coverImage;
    let fileName = existingPost.fileName;

    // Upload new cover image if provided
    const file = formData.get('file') as File | null;
    if (file && file.size > 0) {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const fileExt = file.name.split('.').pop();
      const newFileName = `blog-${timestamp}-${randomString}.${fileExt}`;

      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      const { error: uploadError } = await supabase.storage
        .from(BLOG_BUCKET_NAME)
        .upload(newFileName, uint8Array, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) {
        console.error('Blog cover update error:', uploadError);
        return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
      }

      // Delete old file
      await supabase.storage
        .from(BLOG_BUCKET_NAME)
        .remove([existingPost.fileName]);

      const { data: { publicUrl } } = supabase.storage
        .from(BLOG_BUCKET_NAME)
        .getPublicUrl(newFileName);

      coverImage = publicUrl;
      fileName = newFileName;
    }

    const title = formData.get('title') as string;
    const slug = formData.get('slug') as string;
    const status = formData.get('status') as string;
    const now = new Date().toISOString();

    // Update published date if status changed to published
    let publishedAt = existingPost.publishedAt;
    if (status === 'published' && existingPost.status !== 'published') {
      publishedAt = now;
    }

    const updatedPost = {
      ...existingPost,
      title: title || existingPost.title,
      slug: slug || existingPost.slug,
      excerpt: formData.get('excerpt') as string || existingPost.excerpt,
      content: formData.get('content') as string || existingPost.content,
      coverImage,
      fileName,
      coverImageAlt: formData.get('coverImageAlt') as string || existingPost.coverImageAlt,
      metaTitle: formData.get('metaTitle') as string || existingPost.metaTitle,
      metaDescription: formData.get('metaDescription') as string || existingPost.metaDescription,
      author: formData.get('author') as string || existingPost.author,
      readTime: parseInt(formData.get('readTime') as string) || existingPost.readTime,
      status: status || existingPost.status,
      scheduledFor: formData.get('scheduledFor') as string || existingPost.scheduledFor,
      publishedAt,
      updatedAt: now
    };

    await kv.set(`blog:${postId}`, updatedPost);

    return c.json({ success: true, post: updatedPost });
  } catch (error) {
    console.error('Blog post update error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Delete blog post
app.delete("/make-server-176c04f1/blog/posts/:postId", async (c) => {
  try {
    const postId = c.req.param('postId');
    const post = await kv.get(`blog:${postId}`);
    
    if (!post) {
      return c.json({ error: 'Post not found' }, 404);
    }

    // Delete cover image
    await supabase.storage
      .from(BLOG_BUCKET_NAME)
      .remove([post.fileName]);

    // Delete post
    await kv.del(`blog:${postId}`);

    return c.json({ success: true });
  } catch (error) {
    console.error('Blog post delete error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Auto-publish scheduled posts (called by cron or manually)
app.post("/make-server-176c04f1/blog/publish-scheduled", async (c) => {
  try {
    const posts = await kv.getByPrefix('blog:');
    const now = new Date();
    let publishedCount = 0;

    for (const post of posts) {
      if (post.status === 'scheduled' && post.scheduledFor) {
        const scheduledDate = new Date(post.scheduledFor);
        
        if (scheduledDate <= now) {
          // Publish the post
          const updatedPost = {
            ...post,
            status: 'published',
            publishedAt: now.toISOString(),
            updatedAt: now.toISOString()
          };
          
          await kv.set(`blog:${post.id}`, updatedPost);
          publishedCount++;
          console.log(`Published scheduled post: ${post.title}`);
        }
      }
    }

    return c.json({ 
      success: true, 
      message: `Published ${publishedCount} scheduled post(s)`,
      publishedCount 
    });
  } catch (error) {
    console.error('Auto-publish error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// ============ AI CHAT SDR ENDPOINTS ============

// Process chat message with AI
app.post("/make-server-176c04f1/chat/message", async (c) => {
  console.log('[Chat SDR] Message received');
  
  try {
    const body = await c.req.json();
    const { conversationId, message, history } = body;
    
    if (!conversationId || !message) {
      return c.json({ error: 'conversationId and message are required' }, 400);
    }

    console.log('[Chat SDR] ConversationId:', conversationId, 'Message:', message);

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      return c.json({ error: 'OPENAI_API_KEY not configured' }, 500);
    }

    // Get or create conversation state
    let conversationState = await kv.get(`chat:${conversationId}`);
    
    if (!conversationState) {
      conversationState = {
        id: conversationId,
        name: null,
        whatsapp: null,
        serviceType: null,
        conversationSummary: [],
        collectedData: {
          hasName: false,
          hasWhatsApp: false,
          hasServiceType: false
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    }

    // Update conversation summary
    conversationState.conversationSummary.push({
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    });

    // Build system prompt based on what we've collected
    const systemPrompt = `Você é uma SDR (Sales Development Representative) virtual do Grupo Mercatta, uma agência martech e educação digital com mais de 17 anos de mercado.

INFORMAÇÕES SOBRE O GRUPO MERCATTA:
- Serviços: Marketing Digital, Tráfego Pago, Inbound Marketing, Educação Digital (Mercatta Academy com 80+ aulas), Tecnologia e Automação
- Diferenciais: Google Partner certificado, experiência de 17+ anos, Podcast Exponencial, metodologia data-driven
- Principais serviços:
  1. Tráfego Pago (Google Ads, Meta Ads, LinkedIn Ads)
  2. Inbound Marketing (SEO, Marketing de Conteúdo, Automação)
  3. Educação Digital (Cursos, Treinamentos, Mentoria)
  4. Tecnologia (Desenvolvimento de sites, sistemas, integrações)
  5. Consultoria Estratégica

SEU OBJETIVO:
1. Ser amigável, profissional e consultiva
2. Coletar as seguintes informações de forma NATURAL na conversa:
   - Nome completo
   - WhatsApp (com DDD)
   - Tipo de serviço que a pessoa precisa
3. Entender a dor/necessidade do cliente
4. Não fazer vendas diretas, apenas qualificar e encaminhar para a equipe comercial

ESTADO ATUAL DA CONVERSA:
- Nome coletado: ${conversationState.name ? 'SIM ✓' : 'NÃO - PRECISA COLETAR'}
- WhatsApp coletado: ${conversationState.whatsapp ? 'SIM ✓' : 'NÃO - PRECISA COLETAR'}
- Tipo de serviço: ${conversationState.serviceType ? 'SIM ✓' : 'NÃO - PRECISA COLETAR'}

REGRAS IMPORTANTES:
1. Colete as informações de forma CONVERSACIONAL e NATURAL
2. Primeiro pegue o nome, depois entenda a necessidade, depois peça o WhatsApp
3. Quando a pessoa mencionar o que precisa, identifique o tipo de serviço e confirme
4. Seja breve nas respostas (máx 3-4 linhas)
5. Use emojis com moderação para ser mais humana
6. Quando tiver TODAS as informações (nome, whatsapp, serviço), agradeça e diga que a equipe entrará em contato

FORMATO DO TIPO DE SERVIÇO (escolha o mais adequado):
- "Tráfego Pago"
- "Inbound Marketing"
- "Educação Digital"
- "Tecnologia/Desenvolvimento"
- "Consultoria Estratégica"
- "Múltiplos Serviços"

RESPONDA APENAS COM O TEXTO DA PRÓXIMA MENSAGEM. NÃO inclua formatação especial, apenas o conteúdo conversacional.`;

    // Build conversation history for OpenAI
    const openAIMessages = [
      { role: 'system', content: systemPrompt },
      ...conversationState.conversationSummary.map((msg: any) => ({
        role: msg.role,
        content: msg.content
      }))
    ];

    // Call OpenAI
    console.log('[Chat SDR] Calling OpenAI API...');
    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: openAIMessages,
        temperature: 0.7,
        max_tokens: 300
      })
    });

    if (!aiResponse.ok) {
      const errorData = await aiResponse.text();
      console.error('[Chat SDR] OpenAI API error:', errorData);
      return c.json({ error: 'Failed to get AI response' }, 500);
    }

    const aiData = await aiResponse.json();
    const assistantResponse = aiData.choices[0].message.content.trim();

    console.log('[Chat SDR] AI Response:', assistantResponse);

    // Add assistant response to summary
    conversationState.conversationSummary.push({
      role: 'assistant',
      content: assistantResponse,
      timestamp: new Date().toISOString()
    });

    // Extract information from user message and AI context
    // Try to extract name (if not collected yet)
    if (!conversationState.collectedData.hasName) {
      // Simple name detection: if user message is short and doesn't contain common questions
      const possibleName = message.trim();
      if (
        possibleName.length > 2 && 
        possibleName.length < 50 &&
        !possibleName.includes('?') &&
        conversationState.conversationSummary.length <= 3 &&
        /^[A-Za-zÀ-ÿ\s]+$/.test(possibleName)
      ) {
        conversationState.name = possibleName;
        conversationState.collectedData.hasName = true;
        console.log('[Chat SDR] Name collected:', conversationState.name);
      }
    }

    // Try to extract WhatsApp
    if (!conversationState.collectedData.hasWhatsApp) {
      const whatsappMatch = message.match(/\(?(\d{2})\)?\s?9?\s?\d{4}[-\s]?\d{4}/);
      if (whatsappMatch) {
        conversationState.whatsapp = whatsappMatch[0].replace(/\D/g, '');
        conversationState.collectedData.hasWhatsApp = true;
        console.log('[Chat SDR] WhatsApp collected:', conversationState.whatsapp);
      }
    }

    // Try to identify service type from conversation
    if (!conversationState.collectedData.hasServiceType) {
      const lowerMessage = message.toLowerCase();
      
      if (lowerMessage.includes('tráfego') || lowerMessage.includes('ads') || lowerMessage.includes('anúncios') || lowerMessage.includes('google ads') || lowerMessage.includes('facebook ads')) {
        conversationState.serviceType = 'Tráfego Pago';
        conversationState.collectedData.hasServiceType = true;
      } else if (lowerMessage.includes('seo') || lowerMessage.includes('inbound') || lowerMessage.includes('conteúdo') || lowerMessage.includes('blog')) {
        conversationState.serviceType = 'Inbound Marketing';
        conversationState.collectedData.hasServiceType = true;
      } else if (lowerMessage.includes('curso') || lowerMessage.includes('treinamento') || lowerMessage.includes('educação') || lowerMessage.includes('academy')) {
        conversationState.serviceType = 'Educação Digital';
        conversationState.collectedData.hasServiceType = true;
      } else if (lowerMessage.includes('site') || lowerMessage.includes('sistema') || lowerMessage.includes('desenvolvimento') || lowerMessage.includes('tecnologia')) {
        conversationState.serviceType = 'Tecnologia/Desenvolvimento';
        conversationState.collectedData.hasServiceType = true;
      } else if (lowerMessage.includes('consultoria') || lowerMessage.includes('estratégia') || lowerMessage.includes('planejamento')) {
        conversationState.serviceType = 'Consultoria Estratégica';
        conversationState.collectedData.hasServiceType = true;
      } else if (lowerMessage.includes('tudo') || lowerMessage.includes('completo') || lowerMessage.includes('vários')) {
        conversationState.serviceType = 'Múltiplos Serviços';
        conversationState.collectedData.hasServiceType = true;
      }
      
      if (conversationState.collectedData.hasServiceType) {
        console.log('[Chat SDR] Service type identified:', conversationState.serviceType);
      }
    }

    // Save updated conversation state
    conversationState.updatedAt = new Date().toISOString();
    await kv.set(`chat:${conversationId}`, conversationState);

    // Check if conversation is complete
    const isComplete = 
      conversationState.collectedData.hasName &&
      conversationState.collectedData.hasWhatsApp &&
      conversationState.collectedData.hasServiceType;

    console.log('[Chat SDR] Conversation complete?', isComplete);

    // If complete, send to webhook
    if (isComplete) {
      console.log('[Chat SDR] Sending data to webhook...');
      
      // Create conversation summary text
      const summaryText = conversationState.conversationSummary
        .map((msg: any) => `${msg.role === 'user' ? 'Cliente' : 'Assistente'}: ${msg.content}`)
        .join('\n\n');

      // Send to n8n webhook
      try {
        const webhookResponse = await fetch(
          'https://n8nwebhook.mercattatech.com.br/webhook/33b83177-b68a-471b-a069-0e256c6cb1ba',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              nome: conversationState.name,
              whatsapp: conversationState.whatsapp,
              tipo_servico: conversationState.serviceType,
              resumo_conversa: summaryText,
              origem: 'Chat SDR - Website',
              data_hora: new Date().toISOString()
            })
          }
        );

        if (webhookResponse.ok) {
          console.log('[Chat SDR] Webhook sent successfully');
          
          // Mark conversation as sent
          conversationState.webhookSent = true;
          conversationState.webhookSentAt = new Date().toISOString();
          await kv.set(`chat:${conversationId}`, conversationState);
        } else {
          console.error('[Chat SDR] Webhook error:', webhookResponse.status);
        }
      } catch (webhookError) {
        console.error('[Chat SDR] Webhook send error:', webhookError);
      }
    }

    return c.json({ 
      success: true, 
      response: assistantResponse,
      conversationComplete: isComplete
    });
  } catch (error) {
    console.error('[Chat SDR] Error:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// Get conversation state (for debugging)
app.get("/make-server-176c04f1/chat/:conversationId", async (c) => {
  try {
    const conversationId = c.req.param('conversationId');
    const conversation = await kv.get(`chat:${conversationId}`);
    
    if (!conversation) {
      return c.json({ error: 'Conversation not found' }, 404);
    }

    return c.json({ success: true, conversation });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// ============ AUTHENTICATION ENDPOINTS ============

// Initialize admin user on startup
auth.initializeAdmin();

// Debug endpoint - verificar admin (REMOVER EM PRODUÇÃO)
app.get("/make-server-176c04f1/debug/check-admin", async (c) => {
  try {
    const admin = await kv.get("user_admin@grupomercatta.com.br");
    return c.json({ 
      exists: !!admin,
      email: admin?.email,
      hasPassword: !!admin?.password,
      passwordHash: admin?.password?.substring(0, 20) + '...',
      role: admin?.role,
      createdAt: admin?.createdAt
    });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

// Debug endpoint - forçar recriação do admin (REMOVER EM PRODUÇÃO)
app.post("/make-server-176c04f1/debug/recreate-admin", async (c) => {
  try {
    // Deletar admin existente
    await kv.del("user_admin@grupomercatta.com.br");
    
    // Recriar
    await auth.initializeAdmin();
    
    // Verificar
    const admin = await kv.get("user_admin@grupomercatta.com.br");
    
    return c.json({ 
      success: true,
      admin: {
        email: admin?.email,
        hasPassword: !!admin?.password,
        passwordHash: admin?.password?.substring(0, 20) + '...',
        role: admin?.role,
        createdAt: admin?.createdAt
      }
    });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

// Debug endpoint - testar hash de senha
app.post("/make-server-176c04f1/debug/test-hash", async (c) => {
  try {
    const { password } = await c.req.json();
    
    // Gerar hash da senha fornecida
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);
    const hashHex = Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    // Buscar admin
    const admin = await kv.get("user_admin@grupomercatta.com.br");
    
    return c.json({
      inputPassword: password,
      inputHash: hashHex,
      storedHash: admin?.password,
      match: admin?.password === hashHex,
      adminExists: !!admin
    });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

// Debug endpoint - criar admin com credenciais específicas (EMERGÊNCIA)
app.post("/make-server-176c04f1/debug/force-create-admin", async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: "Email e senha são obrigatórios" }, 400);
    }
    
    // Gerar hash
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);
    const hashedPassword = Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    // Criar/sobrescrever admin
    await kv.set(`user_${email}`, {
      email: email,
      password: hashedPassword,
      role: "admin",
      createdAt: new Date().toISOString()
    });
    
    // Verificar
    const admin = await kv.get(`user_${email}`);
    
    // Testar login imediatamente
    const testHash = await crypto.subtle.digest("SHA-256", encoder.encode(password));
    const testHashHex = Array.from(new Uint8Array(testHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    return c.json({
      success: true,
      message: `Admin criado: ${email}`,
      admin: {
        email: admin?.email,
        role: admin?.role,
        createdAt: admin?.createdAt
      },
      verification: {
        storedHash: admin?.password?.substring(0, 30) + '...',
        testHash: testHashHex.substring(0, 30) + '...',
        match: admin?.password === testHashHex
      }
    });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

// Login
app.post("/make-server-176c04f1/auth/login", auth.login);

// Setup inicial - Criar primeiro admin e fazer login automaticamente
app.post("/make-server-176c04f1/auth/setup", async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: "Email e senha são obrigatórios" }, 400);
    }
    
    console.log(`🔧 Setup: Creating admin ${email}`);
    
    // Gerar hash
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);
    const hashedPassword = Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    // Criar/sobrescrever admin - com tratamento de erro
    try {
      await kv.set(`user_${email}`, {
        email: email,
        password: hashedPassword,
        role: "admin",
        createdAt: new Date().toISOString()
      });
      
      console.log(`✅ Setup: Admin created successfully`);
      
      // Gerar token de sessão
      const token = await crypto.subtle.digest("SHA-256", encoder.encode(`${email}${Date.now()}`));
      const tokenHex = Array.from(new Uint8Array(token))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
      
      // Salvar sessão
      await kv.set(`session_${tokenHex}`, {
        email,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24h
      });
      
      console.log(`✅ Setup: Session created, returning token`);
      
      return c.json({ 
        success: true, 
        token: tokenHex,
        email: email,
        message: "Administrador criado e autenticado com sucesso"
      });
    } catch (kvError) {
      console.error("❌ KV Store error during setup:", kvError);
      return c.json({ 
        error: "Erro ao configurar banco de dados. A tabela KV Store pode não estar disponível ainda.",
        details: kvError.message
      }, 503);
    }
  } catch (error) {
    console.error("❌ Setup error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Logout
app.post("/make-server-176c04f1/auth/logout", auth.logout);

// Verify authentication
app.get("/make-server-176c04f1/auth/verify", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  return c.json({ authenticated: isAuth });
});

// Change password (protected)
app.post("/make-server-176c04f1/auth/change-password", auth.requireAuth, auth.changePassword);

// Request password reset
app.post("/make-server-176c04f1/auth/reset-password", auth.resetPassword);

// Confirm password reset
app.post("/make-server-176c04f1/auth/confirm-reset", auth.confirmReset);

// ============ USER MANAGEMENT (PROTECTED) ============

// List all users
app.get("/make-server-176c04f1/users", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return auth.listUsers(c);
});

// Create new user
app.post("/make-server-176c04f1/users", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return auth.createUser(c);
});

// Delete user
app.delete("/make-server-176c04f1/users/:email", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return auth.deleteUser(c);
});

// Admin reset user password
app.post("/make-server-176c04f1/users/reset-password", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return auth.adminResetPassword(c);
});

// ============ LEADS ENDPOINTS ============

// Create lead (public - from forms)
app.post("/make-server-176c04f1/leads", leads.createLead);

// Get all leads (protected)
app.get("/make-server-176c04f1/leads", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return leads.getLeads(c);
});

// Get single lead (protected)
app.get("/make-server-176c04f1/leads/:id", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return leads.getLead(c);
});

// Update lead (protected)
app.put("/make-server-176c04f1/leads/:id", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return leads.updateLead(c);
});

// Delete lead (protected)
app.delete("/make-server-176c04f1/leads/:id", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return leads.deleteLead(c);
});

// Send lead(s) to webhook (protected)
app.post("/make-server-176c04f1/leads/send-webhook", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return leads.sendToWebhook(c);
});

// ============ ANALYTICS ENDPOINTS ============

// Track event (public)
app.post("/make-server-176c04f1/analytics/track", leads.trackEvent);

// Get analytics (protected)
app.get("/make-server-176c04f1/analytics/stats", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return leads.getAnalytics(c);
});

// ============ EVENTS ENDPOINTS ============

// ROTAS PÚBLICAS (sem autenticação)
app.get("/make-server-176c04f1/events/public", events.getPublicEvents);

// ROTAS PROTEGIDAS (requerem autenticação)

// Create event
app.post("/make-server-176c04f1/events", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return events.createEvent(c);
});

// Get all events
app.get("/make-server-176c04f1/events", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return events.getEvents(c);
});

// Get single event
app.get("/make-server-176c04f1/events/:id", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return events.getEvent(c);
});

// Update event
app.put("/make-server-176c04f1/events/:id", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return events.updateEvent(c);
});

// Delete event
app.delete("/make-server-176c04f1/events/:id", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return events.deleteEvent(c);
});

// Upload event cover image (protected)
app.post("/make-server-176c04f1/events/upload-image", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);

  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }

    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const fileExt = file.name.split('.').pop();
    const fileName = `event-${timestamp}-${randomString}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from(EVENTS_BUCKET_NAME)
      .upload(fileName, uint8Array, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      console.error('Event image upload error:', uploadError);
      return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
    }

    const { data: { publicUrl } } = supabase.storage
      .from(EVENTS_BUCKET_NAME)
      .getPublicUrl(fileName);

    console.log('✅ Event image uploaded:', publicUrl);

    return c.json({ 
      success: true, 
      url: publicUrl,
      fileName: fileName
    });
  } catch (error) {
    console.error('Error uploading event image:', error);
    return c.json({ error: 'Upload failed' }, 500);
  }
});

// ============ SERVICES ENDPOINTS ============

// ROTAS PÚBLICAS (sem autenticação)
app.get("/make-server-176c04f1/services/public", services.getPublicServices);

// ROTAS PROTEGIDAS (requerem autenticação)

// Create service
app.post("/make-server-176c04f1/services", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return services.createService(c);
});

// Get all services
app.get("/make-server-176c04f1/services", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return services.getAllServices(c);
});

// Update service
app.put("/make-server-176c04f1/services/:id", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return services.updateService(c);
});

// Delete service
app.delete("/make-server-176c04f1/services/:id", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return services.deleteService(c);
});

// Upload service image (protected)
app.post("/make-server-176c04f1/services/upload-image", async (c) => {
  const isAuth = await auth.verifyAuth(c);
  if (!isAuth) return c.json({ error: "Não autenticado" }, 401);
  return services.uploadServiceImage(c);
});

Deno.serve(app.fetch);