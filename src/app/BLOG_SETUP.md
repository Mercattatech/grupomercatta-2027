# 🤖 Sistema de Blog com IA - Geração Automática de Artigos

## ✨ O QUE FOI IMPLEMENTADO

### **Geração Automática de Artigos com IA**

✅ **4 artigos gerados automaticamente POR DIA** (às 9h AM Brasília)
✅ **Conteúdo 100% original** criado por GPT-4o
✅ **Temas rotacionados**:
   - 🎯 Marketing Digital
   - 🤖 Inteligência Artificial
   - 💼 Empreendedorismo
   - 👨‍💼 Carreiras

✅ **SEO otimizado automaticamente** (meta tags, Open Graph, Schema.org)
✅ **Imagens de capa automáticas** (Unsplash)
✅ **Assinatura padrão**: "Matheus Conti - CEO - Grupo Mercatta"
✅ **Formulário de agendamento** no final de cada artigo
✅ **Integração com webhook n8n** para captura de leads

---

## 🚀 COMO FUNCIONA

### **1. Geração Automática Diária**

**Quando roda:** Todo dia às **9:00 AM Brasília** (12:00 PM UTC)

**O que acontece:**
1. Edge Function `blog-publisher` é executada
2. IA (GPT-4o) gera **4 artigos completos**:
   - 1 artigo sobre **Marketing Digital**
   - 1 artigo sobre **Inteligência Artificial**
   - 1 artigo sobre **Empreendedorismo**
   - 1 artigo sobre **Carreiras**
3. Para cada artigo:
   - ✍️ Gera título, conteúdo (1500-2000 palavras), resumo
   - 🔍 Otimiza SEO (meta title, meta description, keywords)
   - 📸 Baixa imagem do Unsplash
   - 💾 Salva no banco de dados
   - ✅ Publica automaticamente no blog
   - 🖊️ Adiciona assinatura do Matheus Conti

**Resultado:** Você acorda com **4 artigos novos** publicados!

---

## 📋 CONFIGURAÇÃO NECESSÁRIA

### ⚠️ IMPORTANTE: Configurar OpenAI API Key

O sistema já solicitou sua **OpenAI API Key**. Se não adicionou, siga:

1. Acesse: https://platform.openai.com/api-keys
2. Crie uma nova API key
3. Cole no campo que apareceu no Figma Make
4. A key será armazenada como `OPENAI_API_KEY`

**Custo estimado:** ~$0.50 - $2.00 por dia (4 artigos com GPT-4o)

---

## 🎯 TEMAS E PROMPTS

### **Marketing Digital** (25 variações)
Exemplos:
- Estratégias de marketing digital para 2026
- Como usar redes sociais para gerar leads
- SEO: técnicas avançadas de otimização
- Inbound marketing: atraindo clientes com conteúdo
- Email marketing: melhores práticas
- Marketing de conteúdo: criando autoridade
- *...e mais 19 tópicos*

### **Inteligência Artificial** (25 variações)
Exemplos:
- IA no marketing: ferramentas e aplicações
- ChatGPT para empresas: casos de uso
- Automação com IA: aumentando produtividade
- IA generativa: impacto nos negócios
- Machine Learning aplicado ao marketing
- *...e mais 20 tópicos*

### **Empreendedorismo** (25 variações)
Exemplos:
- Como começar um negócio digital do zero
- Validação de ideias de negócio
- Modelo de negócio SaaS: guia completo
- Como escalar uma startup
- Captação de recursos para startups
- *...e mais 20 tópicos*

### **Carreiras** (25 variações)
Exemplos:
- Carreira em marketing digital: guia completo
- Profissões do futuro em tecnologia
- Como se destacar no mercado de trabalho
- Transição de carreira para tech
- Personal branding para profissionais
- *...e mais 20 tópicos*

**Total:** 100+ combinações únicas de artigos!

---

## 📝 ESTRUTURA DOS ARTIGOS GERADOS

### **Cada artigo contém:**

1. **Título otimizado** (máx 60 caracteres para SEO)
2. **Resumo/Excerpt** (160 caracteres)
3. **Conteúdo completo** (1500-2000 palavras)
   - Introdução
   - Múltiplos H2 e H3 (subtítulos)
   - Parágrafos curtos e objetivos
   - Listas e bullet points
   - Dados e estatísticas
   - Exemplos práticos
   - Conclusão
4. **Assinatura do Matheus Conti** (adicionada automaticamente)
5. **Formulário de agendamento** (integrado no final)
6. **Meta tags completas** (SEO)
7. **Imagem de capa profissional** (Unsplash)
8. **Slug automático** (URL amigável)

### **Exemplo de estrutura HTML gerada:**

```html
<h2>Introdução</h2>
<p>Conteúdo introdutório...</p>

<h2>Tópico Principal 1</h2>
<p>Explicação detalhada...</p>
<ul>
  <li>Ponto importante 1</li>
  <li>Ponto importante 2</li>
</ul>

<h3>Subtópico 1.1</h3>
<p>Detalhamento...</p>

<h2>Tópico Principal 2</h2>
<p>Mais conteúdo...</p>

<h2>Conclusão</h2>
<p>Fechamento do artigo...</p>

<!-- Assinatura adicionada automaticamente -->
<div style="...">
  <p><strong>Matheus Conti</strong></p>
  <p>CEO - Grupo Mercatta</p>
</div>
```

---

## 📞 FORMULÁRIO DE AGENDAMENTO

### **Localização:**
- Aparece **no final de cada artigo**
- Acima da seção "Gostou deste artigo?"

### **Campos do formulário:**
- Nome Completo *
- Email *
- Telefone / WhatsApp *
- Empresa
- Mensagem

### **Webhook n8n:**
```
https://n8neditor.mercattatech.com.br/webhook-test/33b83177-b68a-471b-a069-0e256c6cb1ba
```

### **Dados enviados:**
```json
{
  "name": "Nome do Lead",
  "email": "email@exemplo.com",
  "phone": "(11) 99999-9999",
  "company": "Empresa Ltda",
  "message": "Mensagem do lead",
  "source": "Blog Article - Meeting Request",
  "timestamp": "2026-01-05T12:00:00.000Z"
}
```

---

## 🔧 CONFIGURAÇÃO DO CRON

### **Arquivo:** `/supabase/functions/_cron.txt`

```
# Gera 4 artigos todo dia às 9 AM Brasília (12 PM UTC)
0 12 * * * blog-publisher
```

### **Como ativar no Supabase:**

**Opção 1: Dashboard (Recomendado)**
1. Acesse: https://supabase.com/dashboard
2. Selecione seu projeto
3. Vá em **Edge Functions** → **blog-publisher**
4. Configure **Cron Trigger**: `0 12 * * *`
5. Salve

**Opção 2: CLI**
```bash
supabase functions deploy blog-publisher --cron "0 12 * * *"
```

**Opção 3: Testar manualmente agora**
```bash
curl -X POST \
  https://SEU_PROJECT_ID.supabase.co/functions/v1/blog-publisher \
  -H "Authorization: Bearer SEU_ANON_KEY"
```

---

## 📊 EXEMPLO DE RESULTADO

### **Após rodar o cron (ou teste manual):**

```json
{
  "success": true,
  "timestamp": "2026-01-05T12:00:00.000Z",
  "message": "Blog publisher completed: 0 scheduled post(s) published, 4 AI article(s) generated",
  "scheduledPublished": 0,
  "publishedPosts": [],
  "aiGenerated": 4,
  "generatedArticles": [
    "Marketing Digital: Estratégias de marketing digital para 2026",
    "Inteligência Artificial: ChatGPT para empresas: casos de uso",
    "Empreendedorismo: Como escalar uma startup",
    "Carreiras: Carreira em marketing digital: guia completo"
  ]
}
```

---

## 🎨 PÁGINAS DO SISTEMA

### **1. Blog Principal** (`/blog`)
- Grid de artigos
- Busca em tempo real
- Filtro por categoria
- Cards com imagem, título, resumo, autor, data

### **2. Artigo Individual** (`/blog/[slug]`)
- Imagem de capa grande
- Conteúdo formatado
- Meta tags completas
- Botão de compartilhar
- Formulário de agendamento
- Assinatura do autor
- Links relacionados

### **3. CMS Admin** (`/admin` → Blog)
- Visualizar todos os artigos
- Editar artigos gerados por IA
- Criar artigos manuais
- Agendar publicações
- Deletar artigos
- Badge "Gerado por IA"

---

## 🤖 GERENCIAMENTO MANUAL (CMS)

### **Você pode:**
✅ Editar artigos gerados por IA
✅ Criar artigos manualmente
✅ Agendar publicações futuras
✅ Deletar artigos
✅ Trocar imagens de capa
✅ Ajustar SEO

### **O sistema mostra:**
- Status: Rascunho | Agendado | Publicado
- Tag "Gerado por IA" nos artigos automáticos
- Data de publicação
- Autor
- Tema do artigo

---

## 🔍 SEO COMPLETO AUTOMÁTICO

### **Meta Tags Geradas:**
```html
<title>Título do Artigo - Grupo Mercatta</title>
<meta name="description" content="Meta descrição otimizada...">
<meta property="og:title" content="Título do Artigo">
<meta property="og:description" content="Descrição...">
<meta property="og:image" content="URL_da_imagem">
<meta property="og:type" content="article">
<meta property="article:published_time" content="2026-01-05T09:00:00">
<meta property="article:author" content="Matheus Conti">
```

### **Schema.org JSON-LD:**
```json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "Título do Artigo",
  "image": "URL_da_imagem",
  "datePublished": "2026-01-05T09:00:00",
  "author": {
    "@type": "Person",
    "name": "Matheus Conti - CEO - Grupo Mercatta"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Grupo Mercatta"
  }
}
```

---

## 📈 PROJEÇÕES

### **Conteúdo gerado:**
- **4 artigos/dia** = 28 artigos/semana
- **120 artigos/mês**
- **1.460 artigos/ano**

### **Tráfego esperado:**
Com SEO otimizado e 120 artigos/mês:
- Mês 1: Base de conteúdo
- Mês 3: Primeiras indexações do Google
- Mês 6: Tráfego orgânico crescente
- Mês 12: Autoridade de domínio estabelecida

### **Leads esperados:**
Com formulário em cada artigo:
- Taxa de conversão: 0.5% - 2%
- 1.000 visitas/mês = 5-20 leads
- 10.000 visitas/mês = 50-200 leads

---

## ⚡ TESTAR AGORA

### **1. Gerar artigos manualmente (teste):**

```bash
# Chame o endpoint diretamente
curl -X POST \
  https://SEU_PROJECT_ID.supabase.co/functions/v1/blog-publisher \
  -H "Authorization: Bearer SEU_ANON_KEY"
```

Isso irá:
1. Gerar 4 artigos imediatamente
2. Publicar no blog
3. Retornar os títulos gerados

### **2. Verificar no blog:**
- Acesse `/blog`
- Veja os 4 novos artigos
- Clique em um para ver o artigo completo
- Teste o formulário de agendamento

### **3. Verificar no CMS:**
- Acesse `/admin` → aba **Blog**
- Veja os artigos com badge "Gerado por IA"
- Edite se necessário

---

## 🎉 CONCLUSÃO

Você agora tem:

✅ **Blog 100% automatizado** com IA
✅ **4 artigos profissionais por dia**
✅ **SEO otimizado automaticamente**
✅ **Formulário de captura de leads**
✅ **Integração com n8n**
✅ **Assinatura do CEO em todos os artigos**
✅ **0 trabalho manual** (opcional editar)

**Próximos passos:**

1. ✅ Adicionar sua OpenAI API Key (já feito)
2. ✅ Ativar o cron no Supabase (ver instruções acima)
3. ✅ Testar gerando artigos manualmente
4. ✅ Configurar Google Search Console
5. ✅ Compartilhar artigos nas redes sociais
6. ✅ Monitorar leads no n8n

**Está tudo pronto! 🚀**
