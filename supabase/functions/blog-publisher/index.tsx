// Supabase Edge Function for automatic blog post publishing AND generation
// This function runs on a cron schedule: 4 times per day at 9 AM, 12 PM, 3 PM, and 6 PM Brasilia time

import { createClient } from "npm:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

const BLOG_BUCKET_NAME = 'make-176c04f1-blog';

// AI Article Generator functions (simplified inline version)
const ARTICLE_THEMES = [
  {
    id: 'marketing',
    name: 'Marketing Digital',
    prompts: [
      'Estratégias de marketing digital para 2026',
      'Como usar redes sociais para gerar leads',
      'SEO: técnicas avançadas de otimização',
      'Inbound marketing: atraindo clientes com conteúdo',
      'Email marketing: melhores práticas',
      'Marketing de conteúdo: criando autoridade',
      'Automação de marketing para empresas',
      'Google Ads: otimizando campanhas',
      'Facebook e Instagram Ads: guia completo',
      'Marketing de influência: como implementar'
    ]
  },
  {
    id: 'ai',
    name: 'Inteligência Artificial',
    prompts: [
      'IA no marketing: ferramentas e aplicações',
      'ChatGPT para empresas: casos de uso',
      'Automação com IA: aumentando produtividade',
      'IA generativa: impacto nos negócios',
      'Machine Learning aplicado ao marketing',
      'IA e análise preditiva de dados',
      'Chatbots inteligentes para atendimento',
      'IA na criação de conteúdo',
      'Tendências de IA para 2026',
      'IA e personalização de experiências'
    ]
  },
  {
    id: 'entrepreneurship',
    name: 'Empreendedorismo',
    prompts: [
      'Como começar um negócio digital do zero',
      'Validação de ideias de negócio',
      'Modelo de negócio SaaS: guia completo',
      'Como escalar uma startup',
      'Captação de recursos para startups',
      'Pitch perfeito: convencendo investidores',
      'MVP: criando seu produto mínimo viável',
      'Networking para empreendedores',
      'Gestão financeira para startups',
      'Cultura organizacional em empresas jovens'
    ]
  },
  {
    id: 'careers',
    name: 'Carreiras',
    prompts: [
      'Carreira em marketing digital: guia completo',
      'Profissões do futuro em tecnologia',
      'Como se destacar no mercado de trabalho',
      'Transição de carreira para tech',
      'Desenvolvimento de soft skills essenciais',
      'Personal branding para profissionais',
      'LinkedIn: otimizando seu perfil',
      'Trabalho remoto: dicas de produtividade',
      'Certificações profissionais que valem a pena',
      'Como negociar salário e benefícios'
    ]
  }
];

// KV Store functions
const kv = {
  async getByPrefix(prefix: string) {
    const { data, error } = await supabase
      .from('kv_store_176c04f1')
      .select('*')
      .like('key', `${prefix}%`);
    
    if (error) throw error;
    return data?.map(row => row.value) || [];
  },
  
  async set(key: string, value: any) {
    const { error } = await supabase
      .from('kv_store_176c04f1')
      .upsert({
        key,
        value,
        updated_at: new Date().toISOString()
      });
    
    if (error) throw error;
  }
};

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .substring(0, 100);
}

async function generateArticleWithAI(themeId: string): Promise<any> {
  const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
  
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  const theme = ARTICLE_THEMES.find(t => t.id === themeId);
  if (!theme) {
    throw new Error(`Theme ${themeId} not found`);
  }

  const randomPrompt = theme.prompts[Math.floor(Math.random() * theme.prompts.length)];

  const systemPrompt = `Você é um redator especialista em conteúdo corporativo para o Grupo Mercatta, uma agência martech e educação digital com mais de 17 anos de mercado.

INSTRUÇÕES:
- Escreva artigos profissionais, informativos e otimizados para SEO
- Use tom corporativo mas acessível
- Inclua dados, estatísticas e exemplos práticos
- Estruture com títulos H2 e H3 (usando <h2> e <h3>)
- Use parágrafos curtos e objetivos
- Inclua listas quando apropriado
- SEMPRE termine com uma seção de conclusão
- NÃO inclua saudações ou despedidas (isso será adicionado depois)
- Tamanho: 1500-2000 palavras
- SEMPRE retorne JSON válido no formato especificado`;

  const userPrompt = `Crie um artigo completo sobre: "${randomPrompt}"

Tema: ${theme.name}

Retorne APENAS um JSON válido (sem markdown, sem \`\`\`json) neste formato exato:
{
  "title": "Título atrativo e otimizado para SEO (máx 60 caracteres)",
  "excerpt": "Resumo do artigo em 1-2 frases (máx 160 caracteres)",
  "content": "HTML completo do artigo com <h2>, <h3>, <p>, <ul>, <ol>, <strong>, etc. Bem estruturado e longo (1500-2000 palavras)",
  "metaTitle": "Título SEO otimizado (50-60 caracteres)",
  "metaDescription": "Meta descrição para Google (150-160 caracteres)",
  "keywords": ["palavra1", "palavra2", "palavra3", "palavra4", "palavra5"],
  "coverImageQuery": "Termo de busca para imagem no Unsplash (2-3 palavras em inglês)"
}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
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

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(`OpenAI API error: ${response.status} - ${errorData}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content.trim();
  
  let jsonContent = content;
  if (content.startsWith('```')) {
    jsonContent = content.replace(/```json?\n?/g, '').replace(/```\n?/g, '').trim();
  }
  
  const article = JSON.parse(jsonContent);
  article.slug = generateSlug(article.title);
  
  // Add author signature to content
  article.content += `

<div style="margin-top: 3rem; padding-top: 2rem; border-top: 2px solid #e5e5e5;">
  <p style="margin-bottom: 0.5rem;"><strong>Matheus Conti</strong></p>
  <p style="color: #666666; margin-bottom: 0;">CEO - Grupo Mercatta</p>
</div>`;

  return article;
}

async function downloadUnsplashImage(query: string): Promise<{ url: string, buffer: Uint8Array }> {
  const unsplashUrl = `https://source.unsplash.com/1200x630/?${encodeURIComponent(query)}`;
  
  const response = await fetch(unsplashUrl);
  if (!response.ok) {
    throw new Error('Failed to download image from Unsplash');
  }
  
  const arrayBuffer = await response.arrayBuffer();
  return {
    url: response.url,
    buffer: new Uint8Array(arrayBuffer)
  };
}

async function generateAndPublishArticle(themeId: string, themeName: string): Promise<string> {
  console.log(`🤖 Generating article for theme: ${themeName}...`);
  
  // Generate article content with AI
  const article = await generateArticleWithAI(themeId);
  
  console.log(`✅ Article generated: "${article.title}"`);
  
  // Download cover image from Unsplash
  console.log(`📸 Downloading cover image: ${article.coverImageQuery}...`);
  const { buffer } = await downloadUnsplashImage(article.coverImageQuery);
  
  // Upload to Supabase Storage
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(7);
  const fileName = `blog-ai-${timestamp}-${randomString}.jpg`;
  
  const { error: uploadError } = await supabase.storage
    .from(BLOG_BUCKET_NAME)
    .upload(fileName, buffer, {
      contentType: 'image/jpeg',
      upsert: false
    });
  
  if (uploadError) {
    throw new Error(`Storage upload error: ${uploadError.message}`);
  }
  
  const { data: { publicUrl } } = supabase.storage
    .from(BLOG_BUCKET_NAME)
    .getPublicUrl(fileName);
  
  console.log(`✅ Image uploaded: ${publicUrl}`);
  
  // Create post in KV store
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
    readTime: Math.ceil(article.content.split(' ').length / 200), // ~200 words per minute
    status: 'published',
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
    generatedByAI: true,
    theme: themeName,
    keywords: article.keywords
  };
  
  await kv.set(`blog:${postId}`, post);
  
  console.log(`✅ Article published: "${article.title}" (ID: ${postId})`);
  
  return article.title;
}

Deno.serve(async (req) => {
  try {
    console.log('🚀 Blog Publisher Cron Job started at:', new Date().toISOString());
    
    const publishedPosts: string[] = [];
    const generatedArticles: string[] = [];
    
    // 1. Publish scheduled posts
    console.log('📅 Checking for scheduled posts...');
    const posts = await kv.getByPrefix('blog:');
    const now = new Date();
    
    for (const post of posts) {
      if (post.status === 'scheduled' && post.scheduledFor) {
        const scheduledDate = new Date(post.scheduledFor);
        
        if (scheduledDate <= now) {
          const updatedPost = {
            ...post,
            status: 'published',
            publishedAt: now.toISOString(),
            updatedAt: now.toISOString()
          };
          
          await kv.set(`blog:${post.id}`, updatedPost);
          publishedPosts.push(post.title);
          console.log(`✅ Published scheduled post: "${post.title}"`);
        }
      }
    }
    
    // 2. Generate 4 new articles (one for each theme)
    console.log('🤖 Generating 4 new AI articles...');
    
    for (let i = 0; i < ARTICLE_THEMES.length; i++) {
      const theme = ARTICLE_THEMES[i];
      try {
        const articleTitle = await generateAndPublishArticle(theme.id, theme.name);
        generatedArticles.push(`${theme.name}: ${articleTitle}`);
      } catch (error) {
        console.error(`❌ Error generating article for ${theme.name}:`, error);
        generatedArticles.push(`${theme.name}: FAILED - ${error.message}`);
      }
    }
    
    const response = {
      success: true,
      timestamp: now.toISOString(),
      message: `Blog publisher completed: ${publishedPosts.length} scheduled post(s) published, ${generatedArticles.length} AI article(s) generated`,
      scheduledPublished: publishedPosts.length,
      publishedPosts,
      aiGenerated: generatedArticles.length,
      generatedArticles
    };

    console.log('✅ Blog Publisher Cron Job completed:', response);

    return new Response(
      JSON.stringify(response),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('❌ Blog Publisher Cron Job error:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
