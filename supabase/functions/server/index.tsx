import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();

// Initialize Supabase client with service role key
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Create storage bucket on startup
const BUCKET_NAME = 'make-176c04f1-services';
const CLIENTS_BUCKET_NAME = 'make-176c04f1-clients';
const BLOG_BUCKET_NAME = 'make-176c04f1-blog';

async function initializeStorage() {
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === BUCKET_NAME);
    const clientsBucketExists = buckets?.some(bucket => bucket.name === CLIENTS_BUCKET_NAME);
    const blogBucketExists = buckets?.some(bucket => bucket.name === BLOG_BUCKET_NAME);
    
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
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
}

// Initialize storage on startup
initializeStorage();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: false,
  }),
);

// Explicitly handle OPTIONS for preflight
app.options('*', (c) => {
  return c.text('', 200, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '600',
  });
});

// Health check endpoint
app.get("/make-server-176c04f1/health", (c) => {
  return c.json({ status: "ok" });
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

    // Add author signature
    article.content += `

<div style="margin-top: 3rem; padding-top: 2rem; border-top: 2px solid #e5e5e5;">
  <p style="margin-bottom: 0.5rem;"><strong>Matheus Conti</strong></p>
  <p style="color: #666666; margin-bottom: 0;">CEO - Grupo Mercatta</p>
</div>`;

    // Generate timestamp and random string for unique identifiers
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);

    // Step 2: Download image from Unsplash
    console.log('[Blog Generate] Step 2: Downloading image from Unsplash:', article.coverImageQuery);
    
    let imageBuffer;
    let imageSuccess = false;
    
    // Generate unique seeds for image variation
    const imageSeed = `${timestamp}-${randomString}-${Math.random().toString(36).substring(2, 9)}`;
    const randomPage = Math.floor(Math.random() * 10) + 1; // Random page 1-10
    const randomOrientation = Math.random() > 0.5 ? 'landscape' : 'horizontal';
    
    // Create variations of the search query for more diversity
    const queryVariations = [
      article.coverImageQuery,
      `${article.coverImageQuery},modern`,
      `${article.coverImageQuery},business`,
      `${article.coverImageQuery},professional`,
      `${article.coverImageQuery},office`,
      `${article.coverImageQuery},workspace`
    ];
    
    // Select random variation
    const selectedQuery = queryVariations[Math.floor(Math.random() * queryVariations.length)];
    
    console.log('[Blog Generate] Using query variation:', selectedQuery, 'with seed:', imageSeed);
    
    // Try multiple Unsplash endpoints with heavy randomization
    const unsplashUrls = [
      // Method 1: Random with orientation and sig
      `https://source.unsplash.com/1200x630/?${encodeURIComponent(selectedQuery)}&orientation=${randomOrientation}&sig=${imageSeed}`,
      
      // Method 2: Featured with random seed
      `https://source.unsplash.com/featured/1200x630/?${encodeURIComponent(selectedQuery)}&${timestamp}&r=${Math.random()}`,
      
      // Method 3: Daily with unique timestamp
      `https://source.unsplash.com/daily/1200x630/?${encodeURIComponent(selectedQuery)}&t=${Date.now()}`,
      
      // Method 4: Random with page number
      `https://source.unsplash.com/1200x630/?${encodeURIComponent(article.coverImageQuery)}&page=${randomPage}&sig=${randomString}`,
      
      // Method 5: Alternative query format
      `https://source.unsplash.com/random/1200x630?${encodeURIComponent(selectedQuery)}&cachebust=${imageSeed}`,
      
      // Fallback: Generic business image with unique params
      `https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&h=630&fit=crop&auto=format&q=80&t=${imageSeed}`
    ];
    
    for (let i = 0; i < unsplashUrls.length && !imageSuccess; i++) {
      try {
        console.log(`[Blog Generate] Attempting to download from URL ${i + 1}/${unsplashUrls.length}:`, unsplashUrls[i]);
        
        const imageResponse = await fetch(unsplashUrls[i], {
          headers: {
            'User-Agent': 'Grupo-Mercatta-Blog/1.0'
          }
        });
        
        if (imageResponse.ok) {
          imageBuffer = await imageResponse.arrayBuffer();
          console.log('[Blog Generate] Image downloaded successfully, size:', imageBuffer.byteLength);
          imageSuccess = true;
        } else {
          console.log(`[Blog Generate] URL ${i + 1} failed with status:`, imageResponse.status);
        }
      } catch (error) {
        console.error(`[Blog Generate] URL ${i + 1} error:`, error.message);
      }
      
      // Wait a bit before retry
      if (!imageSuccess && i < unsplashUrls.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    if (!imageSuccess || !imageBuffer) {
      console.error('[Blog Generate] All Unsplash URLs failed, using placeholder image');
      
      // Create a simple placeholder image data (1x1 red pixel as fallback)
      // In production, you'd want to use a proper placeholder service
      return c.json({ 
        error: 'Failed to download cover image from Unsplash. Please try again or the service may be temporarily unavailable.' 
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

Deno.serve(app.fetch);