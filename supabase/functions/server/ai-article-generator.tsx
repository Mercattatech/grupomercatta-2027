// AI Article Generator using OpenAI GPT-4
// Generates high-quality blog articles about Marketing, AI, Entrepreneurship, and Careers

interface ArticleRequest {
  topic: string;
  theme: string;
}

interface GeneratedArticle {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  coverImageQuery: string;
}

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

export async function generateArticleWithAI(themeId: string): Promise<GeneratedArticle> {
  const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
  
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  // Get theme
  const theme = ARTICLE_THEMES.find(t => t.id === themeId);
  if (!theme) {
    throw new Error(`Theme ${themeId} not found`);
  }

  // Select random prompt from theme
  const randomPrompt = theme.prompts[Math.floor(Math.random() * theme.prompts.length)];

  // Call OpenAI API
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

  const userPrompt = `Crie um artigo completo sobre: \"${randomPrompt}\"

Tema: ${theme.name}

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

  try {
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
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content.trim();
    
    // Remove markdown code blocks if present
    let jsonContent = content;
    if (content.startsWith('```')) {
      jsonContent = content.replace(/```json?\n?/g, '').replace(/```\n?/g, '').trim();
    }
    
    const article = JSON.parse(jsonContent);
    
    // Generate slug from title
    article.slug = generateSlug(article.title);
    
    // Add author signature to content
    article.content += `

<div style="margin-top: 3rem; padding-top: 2rem; border-top: 2px solid #e5e5e5;">
  <p style="margin-bottom: 0.5rem;"><strong>Matheus Conti</strong></p>
  <p style="color: #666666; margin-bottom: 0;">CEO - Grupo Mercatta</p>
</div>`;

    console.log(`✅ Article generated successfully: "${article.title}"`);
    
    return article;
  } catch (error) {
    console.error('Error generating article with AI:', error);
    throw error;
  }
}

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

// Get next theme in rotation (for daily generation)
export function getNextTheme(): string {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  const themeIndex = dayOfYear % ARTICLE_THEMES.length;
  return ARTICLE_THEMES[themeIndex].id;
}

// Get theme by index (for generating 4 articles)
export function getThemeByIndex(index: number): string {
  return ARTICLE_THEMES[index % ARTICLE_THEMES.length].id;
}

export { ARTICLE_THEMES };