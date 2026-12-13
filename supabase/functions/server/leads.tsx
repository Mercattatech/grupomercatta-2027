import { Context } from "npm:hono";
import * as kv from "./kv_store.tsx";

const LEADS_PREFIX = "lead_";
const ANALYTICS_PREFIX = "analytics_";

export interface Lead {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  service?: string;
  message?: string;
  source: 'form_contact' | 'form_service' | 'sdr_chat' | 'manual';
  createdAt: string;
  sentToWebhook?: boolean;
  sentToWebhookAt?: string;
}

// Criar lead
export async function createLead(c: Context) {
  try {
    const body = await c.req.json();
    
    console.log('📝 Creating lead with data:', body);
    
    const lead: Lead = {
      id: crypto.randomUUID(),
      name: body.name || '',
      email: body.email,
      phone: body.phone,
      whatsapp: body.whatsapp,
      service: body.service,
      message: body.message,
      source: body.source || 'manual',
      createdAt: new Date().toISOString(),
      sentToWebhook: false
    };

    const leadKey = `${LEADS_PREFIX}${lead.id}`;
    console.log('💾 Saving lead with key:', leadKey);
    
    await kv.set(leadKey, lead);
    
    console.log('✅ Lead saved successfully:', lead.id);

    return c.json({ success: true, lead });
  } catch (error) {
    console.error("❌ Erro ao criar lead:", error);
    return c.json({ error: "Erro ao criar lead" }, 500);
  }
}

// Listar todos os leads
export async function getLeads(c: Context) {
  try {
    console.log('📋 Fetching all leads with prefix:', LEADS_PREFIX);
    const leads = await kv.getByPrefix(LEADS_PREFIX);
    
    console.log(`📊 Found ${leads.length} leads in database`);
    
    // Ordenar por data de criação (mais recentes primeiro)
    const sortedLeads = leads.sort((a: Lead, b: Lead) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    console.log('✅ Returning sorted leads');
    return c.json({ success: true, leads: sortedLeads });
  } catch (error) {
    console.error("❌ Erro ao listar leads:", error);
    return c.json({ error: "Erro ao listar leads" }, 500);
  }
}

// Obter um lead específico
export async function getLead(c: Context) {
  try {
    const id = c.req.param('id');
    const lead = await kv.get(`${LEADS_PREFIX}${id}`);

    if (!lead) {
      return c.json({ error: "Lead não encontrado" }, 404);
    }

    return c.json({ success: true, lead });
  } catch (error) {
    console.error("Erro ao obter lead:", error);
    return c.json({ error: "Erro ao obter lead" }, 500);
  }
}

// Atualizar lead
export async function updateLead(c: Context) {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    
    const existingLead = await kv.get(`${LEADS_PREFIX}${id}`);
    
    if (!existingLead) {
      return c.json({ error: "Lead não encontrado" }, 404);
    }

    const updatedLead = {
      ...existingLead,
      ...body,
      id, // Garantir que o ID não seja alterado
      updatedAt: new Date().toISOString()
    };

    await kv.set(`${LEADS_PREFIX}${id}`, updatedLead);

    return c.json({ success: true, lead: updatedLead });
  } catch (error) {
    console.error("Erro ao atualizar lead:", error);
    return c.json({ error: "Erro ao atualizar lead" }, 500);
  }
}

// Deletar lead
export async function deleteLead(c: Context) {
  try {
    const id = c.req.param('id');
    const lead = await kv.get(`${LEADS_PREFIX}${id}`);

    if (!lead) {
      return c.json({ error: "Lead não encontrado" }, 404);
    }

    await kv.del(`${LEADS_PREFIX}${id}`);

    return c.json({ success: true });
  } catch (error) {
    console.error("Erro ao deletar lead:", error);
    return c.json({ error: "Erro ao deletar lead" }, 500);
  }
}

// Enviar lead(s) para webhook
export async function sendToWebhook(c: Context) {
  try {
    const { leadIds } = await c.req.json();
    const webhookUrl = "https://n8nwebhook.mercattatech.com.br/webhook/33b83177-b68a-471b-a069-0e256c6cb1ba";
    
    if (!leadIds || !Array.isArray(leadIds)) {
      return c.json({ error: "IDs de leads são obrigatórios" }, 400);
    }

    const results = [];

    for (const id of leadIds) {
      try {
        const lead = await kv.get(`${LEADS_PREFIX}${id}`);
        
        if (!lead) {
          results.push({ id, success: false, error: "Lead não encontrado" });
          continue;
        }

        // Enviar para webhook
        const response = await fetch(webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(lead)
        });

        if (response.ok) {
          // Marcar como enviado
          const updatedLead = {
            ...lead,
            sentToWebhook: true,
            sentToWebhookAt: new Date().toISOString()
          };
          
          await kv.set(`${LEADS_PREFIX}${id}`, updatedLead);
          
          results.push({ id, success: true });
        } else {
          results.push({ 
            id, 
            success: false, 
            error: `Webhook retornou status ${response.status}` 
          });
        }
      } catch (error) {
        results.push({ 
          id, 
          success: false, 
          error: error instanceof Error ? error.message : "Erro desconhecido" 
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const errorCount = results.filter(r => !r.success).length;

    return c.json({ 
      success: true, 
      results,
      summary: {
        total: leadIds.length,
        success: successCount,
        error: errorCount
      }
    });
  } catch (error) {
    console.error("Erro ao enviar leads para webhook:", error);
    return c.json({ error: "Erro ao enviar leads para webhook" }, 500);
  }
}

// Registrar evento de analytics
export async function trackEvent(c: Context) {
  try {
    const body = await c.req.json();
    
    const event = {
      id: crypto.randomUUID(),
      type: body.type, // pageview, button_click, form_submit, etc
      page: body.page,
      data: body.data || {},
      timestamp: new Date().toISOString(),
      userAgent: c.req.header('user-agent'),
      referer: c.req.header('referer')
    };

    // Salvar evento - com tratamento de erro
    try {
      await kv.set(`${ANALYTICS_PREFIX}${event.id}`, event);
      console.log(`✅ Evento registrado: ${event.type} em ${event.page}`);
    } catch (kvError) {
      console.error('❌ Erro ao registrar evento no KV store:', kvError);
      // Continuar mesmo se falhar - não bloquear a aplicação
    }

    return c.json({ success: true });
  } catch (error) {
    console.error("Erro ao registrar evento:", error);
    return c.json({ error: "Erro ao registrar evento" }, 500);
  }
}

// Obter estatísticas de analytics
export async function getAnalytics(c: Context) {
  try {
    const { startDate, endDate } = c.req.query();
    
    const events = await kv.getByPrefix(ANALYTICS_PREFIX);
    
    // Filtrar por data se fornecido
    let filteredEvents = events;
    if (startDate || endDate) {
      filteredEvents = events.filter((event: any) => {
        const eventDate = new Date(event.timestamp);
        if (startDate && new Date(startDate) > eventDate) return false;
        if (endDate && new Date(endDate) < eventDate) return false;
        return true;
      });
    }

    // Calcular estatísticas
    const stats = {
      totalVisits: filteredEvents.filter((e: any) => e.type === 'pageview').length,
      
      // Páginas mais acessadas
      topPages: Object.entries(
        filteredEvents
          .filter((e: any) => e.type === 'pageview')
          .reduce((acc: any, e: any) => {
            acc[e.page] = (acc[e.page] || 0) + 1;
            return acc;
          }, {})
      )
        .map(([page, count]) => ({ page, count }))
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 10),
      
      // Botões mais clicados
      topButtons: Object.entries(
        filteredEvents
          .filter((e: any) => e.type === 'button_click')
          .reduce((acc: any, e: any) => {
            const button = e.data?.button || 'Desconhecido';
            acc[button] = (acc[button] || 0) + 1;
            return acc;
          }, {})
      )
        .map(([button, count]) => ({ button, count }))
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 10),
      
      // Serviços mais procurados
      topServices: Object.entries(
        filteredEvents
          .filter((e: any) => e.type === 'service_view')
          .reduce((acc: any, e: any) => {
            const service = e.data?.service || 'Desconhecido';
            acc[service] = (acc[service] || 0) + 1;
            return acc;
          }, {})
      )
        .map(([service, count]) => ({ service, count }))
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 10),
      
      // Eventos mais clicados
      topEvents: Object.entries(
        filteredEvents
          .filter((e: any) => e.type === 'event_click')
          .reduce((acc: any, e: any) => {
            const eventName = e.data?.event || 'Desconhecido';
            acc[eventName] = (acc[eventName] || 0) + 1;
            return acc;
          }, {})
      )
        .map(([event, count]) => ({ event, count }))
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 10),
      
      // Visitas por mês
      visitsByMonth: Object.entries(
        filteredEvents
          .filter((e: any) => e.type === 'pageview')
          .reduce((acc: any, e: any) => {
            const month = new Date(e.timestamp).toLocaleDateString('pt-BR', { 
              year: 'numeric', 
              month: 'long' 
            });
            acc[month] = (acc[month] || 0) + 1;
            return acc;
          }, {})
      )
        .map(([month, count]) => ({ month, count }))
        .sort((a: any, b: any) => {
          // Ordenar cronologicamente
          return new Date(a.month).getTime() - new Date(b.month).getTime();
        }),
      
      // Tempo médio de permanência (simulado - em produção calcular de verdade)
      avgSessionTime: '3:45', // minutos:segundos
      
      // Fontes de tráfego (referer)
      trafficSources: Object.entries(
        filteredEvents
          .filter((e: any) => e.type === 'pageview' && e.referer)
          .reduce((acc: any, e: any) => {
            try {
              const url = new URL(e.referer);
              const source = url.hostname;
              acc[source] = (acc[source] || 0) + 1;
            } catch {
              acc['Direto'] = (acc['Direto'] || 0) + 1;
            }
            return acc;
          }, {})
      )
        .map(([source, count]) => ({ source, count }))
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 10)
    };

    return c.json({ success: true, stats });
  } catch (error) {
    console.error("Erro ao obter analytics:", error);
    return c.json({ error: "Erro ao obter analytics" }, 500);
  }
}