# 🪄 Configuração da API do Gemini - Varinha Mágica IA

## Como configurar a chave da API do Gemini

### Passo 1: Obter a chave da API

1. Acesse [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Faça login com sua conta Google
3. Clique em **"Get API Key"** ou **"Create API Key"**
4. Copie a chave gerada (formato: `AIza...`)

### Passo 2: Adicionar a chave no código

Abra o arquivo `/components/events-cms.tsx` e localize a linha 39:

```typescript
const GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY_HERE';
```

Substitua `'YOUR_GEMINI_API_KEY_HERE'` pela sua chave real:

```typescript
const GEMINI_API_KEY = 'AIzaSyC...sua_chave_aqui';
```

### Passo 3: Testar a integração

1. Abra o painel administrativo (botão + vermelho)
2. Digite a senha: `mercatta2026`
3. Preencha o campo "Título" do evento
4. Clique em **"🪄 Gerar Descrição"**
5. Aguarde 1-2 segundos e a descrição aparecerá automaticamente

## Como funciona

A varinha mágica envia um prompt otimizado para o Gemini que inclui:

- **Contexto**: Grupo Mercatta, agência martech com 16+ anos
- **Requisitos**: Descrição objetiva, 2-3 frases, focada em benefícios
- **Especialização**: Marketing digital, tráfego pago, SEO, automação, IA
- **Tom**: Profissional mas acessível, com call-to-action

O Gemini analisa o título e categoria do evento e gera uma descrição personalizada e convincente.

## Sistema de Fallback

Se a API do Gemini estiver indisponível ou a chave for inválida, o sistema:

1. Exibe um alerta informando o problema
2. Gera automaticamente uma descrição usando templates locais
3. Continua funcionando normalmente

## Segurança

⚠️ **IMPORTANTE**: Nunca compartilhe sua chave de API publicamente ou em repositórios Git!

Para produção, considere:
- Usar variáveis de ambiente
- Implementar rate limiting
- Criar um backend para proteger a chave

## Custo

A API do Gemini tem um plano gratuito generoso:
- 60 requisições por minuto
- Suficiente para uso do CMS de eventos

Para mais informações: [Google AI Pricing](https://ai.google.dev/pricing)

---

**Pronto! Sua varinha mágica está configurada! ✨**
