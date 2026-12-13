# Configuração do Blog com Publicação Automática

## 📝 Sistema Completo de Blog Implementado

### Funcionalidades:

✅ **Páginas Públicas**
- `/blog` - Listagem de artigos publicados com busca
- `/blog/[slug]` - Página individual do artigo com SEO completo

✅ **CMS de Gerenciamento** (`/admin` → aba Blog)
- Criar, editar e excluir artigos
- Upload de imagens de capa (1200x630px recomendado)
- Editor de conteúdo HTML
- Campos de SEO (meta title, meta description)
- Gerenciamento de status (Rascunho, Agendado, Publicado)
- Agendamento de publicação

✅ **SEO Otimizado para Google**
- Meta tags (title, description)
- Open Graph (Facebook, Twitter, LinkedIn)
- Schema.org JSON-LD (BlogPosting)
- URLs amigáveis (slugs automáticos)
- Alt text para imagens
- Sitemap ready

✅ **Automação de Publicação**
- Cron job configurado para rodar **todos os dias às 9h AM (horário de Brasília)**
- Publica automaticamente artigos agendados
- Logs detalhados de cada publicação

---

## ⚙️ Configuração do Cron (Publicação Automática)

### Como funciona:

A publicação automática é feita através de um **Supabase Edge Function** com cron schedule.

### Arquivo de configuração criado:

**`/supabase/functions/_cron.txt`**
```
# Publica artigos agendados todo dia às 9h AM Brasília (12h PM UTC)
0 12 * * * blog-publisher
```

### Edge Function criada:

**`/supabase/functions/blog-publisher/index.tsx`**
- Verifica artigos com status "scheduled"
- Compara data agendada com hora atual
- Publica artigos cuja hora de publicação já passou
- Registra logs de cada publicação

---

## 🚀 Como Ativar o Cron no Supabase

### Opção 1: Via Supabase Dashboard (Recomendado)

1. Acesse o **Supabase Dashboard**: https://supabase.com/dashboard
2. Selecione seu projeto
3. Vá em **Edge Functions** → **blog-publisher**
4. Clique em **Settings** ou **Triggers**
5. Adicione um **Cron Trigger**:
   - **Schedule**: `0 12 * * *` (todo dia às 12h UTC = 9h BRT)
   - **Function**: `blog-publisher`
6. Salve a configuração

### Opção 2: Via CLI do Supabase

```bash
# 1. Instale o Supabase CLI (se ainda não tiver)
npm install -g supabase

# 2. Login no Supabase
supabase login

# 3. Link com seu projeto
supabase link --project-ref SEU_PROJECT_ID

# 4. Deploy da função com cron
supabase functions deploy blog-publisher --cron "0 12 * * *"
```

### Opção 3: Usando webhook externo (Alternativa)

Se preferir usar um serviço externo de cron (como cron-job.org ou easycron.com):

1. Configure o webhook para chamar:
   ```
   POST https://SEU_PROJECT_ID.supabase.co/functions/v1/blog-publisher
   Authorization: Bearer SEU_ANON_KEY
   ```

2. Agende para rodar todo dia às **9:00 AM Brasília**

---

## 📅 Como Usar o Sistema de Publicação

### 1. Criar um Artigo Agendado

1. Acesse `/admin` → aba **Blog**
2. Clique em **+ Novo Artigo**
3. Preencha todos os campos:
   - **Título**: Ex: "Como criar estratégias de marketing digital"
   - **Resumo**: Breve descrição (máx 160 caracteres)
   - **Conteúdo**: HTML completo do artigo
   - **Imagem de Capa**: 1200x630px (ideal para redes sociais)
   - **Alt Text**: Descrição da imagem
   - **Meta Title/Description**: Para SEO
   - **Autor**: Nome do autor
   - **Tempo de Leitura**: Em minutos
4. Selecione **Status**: "Agendado"
5. Defina a **Data de Publicação**: Ex: 05/01/2026 09:00
6. Clique em **Publicar Artigo**

### 2. Publicação Automática

- Todo dia **às 9h AM Brasília**, o cron rodará automaticamente
- Ele verificará todos os artigos com status "scheduled"
- Se a data agendada já passou, o artigo será publicado automaticamente
- O status mudará para "published" e a data de publicação será definida

### 3. Monitorar Publicações

Você pode verificar os logs no Supabase Dashboard:
- **Edge Functions** → **blog-publisher** → **Logs**
- Verá mensagens como: `✅ Published scheduled post: "Nome do Artigo"`

---

## 🎯 Estratégia de Publicação Diária

### Exemplo de uso:

**Segunda-feira:**
- Crie 7 artigos (um para cada dia da semana)
- Agende cada um para 9h AM dos próximos 7 dias
- O sistema publicará automaticamente 1 por dia

**Resultado:**
- Conteúdo consistente sem trabalho manual
- SEO otimizado automaticamente
- URLs amigáveis e compartilháveis

---

## 📊 Estrutura de SEO Implementada

### Meta Tags (Google, Bing)
```html
<title>Título do Artigo - Grupo Mercatta</title>
<meta name="description" content="Resumo do artigo...">
```

### Open Graph (Facebook, LinkedIn, WhatsApp)
```html
<meta property="og:title" content="Título do Artigo">
<meta property="og:description" content="Resumo...">
<meta property="og:image" content="URL_da_capa">
<meta property="og:type" content="article">
<meta property="article:published_time" content="2026-01-05T09:00:00">
<meta property="article:author" content="Grupo Mercatta">
```

### Schema.org JSON-LD (Google Rich Results)
```json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "Título do Artigo",
  "image": "URL_da_capa",
  "datePublished": "2026-01-05T09:00:00",
  "author": {
    "@type": "Person",
    "name": "Grupo Mercatta"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Grupo Mercatta"
  }
}
```

---

## 🔧 Manutenção e Testes

### Testar manualmente a publicação:

Você pode testar manualmente chamando o endpoint:

```bash
curl -X POST \
  https://SEU_PROJECT_ID.supabase.co/functions/v1/make-server-176c04f1/blog/publish-scheduled \
  -H "Authorization: Bearer SEU_ANON_KEY"
```

Isso publicará imediatamente todos os artigos agendados cuja data já passou.

---

## 📝 Próximos Passos Recomendados

1. ✅ **Ativar o cron no Supabase** (seguir instruções acima)
2. ✅ **Criar seu primeiro artigo de teste** com publicação agendada
3. ✅ **Verificar se publicou corretamente** após a hora agendada
4. ✅ **Adicionar link do blog no footer** (se desejar)
5. ✅ **Configurar Google Search Console** para indexação
6. ✅ **Compartilhar artigos nas redes sociais** (Open Graph funcionando)

---

## 🎉 Pronto!

Seu blog está completamente funcional com:
- CMS profissional
- Publicação automática diária
- SEO otimizado para Google
- Design responsivo e moderno
- Integração total com o site Mercatta

**Qualquer dúvida, consulte este documento!** 📚
