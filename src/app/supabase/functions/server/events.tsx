import { Context } from "npm:hono";
import * as kv from "./kv_store.tsx";

const EVENTS_PREFIX = 'mercatta_events_';

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string; // ISO format
  time: string;
  location: string;
  type: 'online' | 'presencial' | 'híbrido';
  spots: number;
  spotsAvailable: number;
  image?: string;
  checkoutUrl?: string;
  tags?: string[];
  instructor?: string;
  price?: number;
  status: 'active' | 'cancelled' | 'completed';
  createdAt: string;
  updatedAt: string;
}

// Criar evento
export async function createEvent(c: Context) {
  try {
    const eventData = await c.req.json();
    
    // Validações
    if (!eventData.title || !eventData.date || !eventData.time) {
      return c.json({ error: "Título, data e hora são obrigatórios" }, 400);
    }

    const id = `event_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const now = new Date().toISOString();

    const event: Event = {
      id,
      title: eventData.title,
      description: eventData.description || '',
      date: eventData.date,
      time: eventData.time,
      location: eventData.location || 'Online',
      type: eventData.type || 'online',
      spots: eventData.spots || 30,
      spotsAvailable: eventData.spotsAvailable || eventData.spots || 30,
      image: eventData.image || '',
      checkoutUrl: eventData.checkoutUrl || '',
      tags: eventData.tags || [],
      instructor: eventData.instructor || '',
      price: eventData.price || 0,
      status: eventData.status || 'active',
      createdAt: now,
      updatedAt: now
    };

    await kv.set(`${EVENTS_PREFIX}${id}`, event);

    console.log('✅ Evento criado:', { id, title: event.title });

    return c.json({ success: true, event });
  } catch (error) {
    console.error("Erro ao criar evento:", error);
    return c.json({ error: "Erro ao criar evento" }, 500);
  }
}

// Listar todos os eventos
export async function getEvents(c: Context) {
  try {
    const { includeExpired } = c.req.query();
    
    const events = await kv.getByPrefix(EVENTS_PREFIX);
    
    // Filtrar eventos expirados se não quiser incluí-los
    let filteredEvents = events;
    
    if (includeExpired !== 'true') {
      const now = new Date();
      filteredEvents = events.filter((event: Event) => {
        const eventDate = new Date(event.date);
        return eventDate >= now || event.status === 'active';
      });
    }

    // Ordenar por data (mais próximos primeiro)
    filteredEvents.sort((a: Event, b: Event) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

    console.log(`📅 Listando ${filteredEvents.length} eventos`);

    return c.json({ success: true, events: filteredEvents });
  } catch (error) {
    console.error("Erro ao buscar eventos:", error);
    return c.json({ error: "Erro ao buscar eventos" }, 500);
  }
}

// Buscar evento por ID
export async function getEvent(c: Context) {
  try {
    const id = c.req.param('id');
    const event = await kv.get(`${EVENTS_PREFIX}${id}`);

    if (!event) {
      return c.json({ error: "Evento não encontrado" }, 404);
    }

    return c.json({ success: true, event });
  } catch (error) {
    console.error("Erro ao buscar evento:", error);
    return c.json({ error: "Erro ao buscar evento" }, 500);
  }
}

// Atualizar evento
export async function updateEvent(c: Context) {
  try {
    const id = c.req.param('id');
    const updateData = await c.req.json();

    const event = await kv.get(`${EVENTS_PREFIX}${id}`);

    if (!event) {
      return c.json({ error: "Evento não encontrado" }, 404);
    }

    const updatedEvent: Event = {
      ...event,
      ...updateData,
      id: event.id, // Não permitir mudança de ID
      createdAt: event.createdAt, // Manter data de criação
      updatedAt: new Date().toISOString()
    };

    await kv.set(`${EVENTS_PREFIX}${id}`, updatedEvent);

    console.log('✏️ Evento atualizado:', { id, title: updatedEvent.title });

    return c.json({ success: true, event: updatedEvent });
  } catch (error) {
    console.error("Erro ao atualizar evento:", error);
    return c.json({ error: "Erro ao atualizar evento" }, 500);
  }
}

// Deletar evento
export async function deleteEvent(c: Context) {
  try {
    const id = c.req.param('id');
    const event = await kv.get(`${EVENTS_PREFIX}${id}`);

    if (!event) {
      return c.json({ error: "Evento não encontrado" }, 404);
    }

    await kv.del(`${EVENTS_PREFIX}${id}`);

    console.log('🗑️ Evento deletado:', { id, title: event.title });

    return c.json({ success: true });
  } catch (error) {
    console.error("Erro ao deletar evento:", error);
    return c.json({ error: "Erro ao deletar evento" }, 500);
  }
}

// Endpoint público - apenas eventos ativos e futuros
export async function getPublicEvents(c: Context) {
  try {
    console.log('🌐 [PUBLIC] Buscando eventos públicos...');
    console.log('🔓 [PUBLIC] Rota pública - NÃO REQUER AUTENTICAÇÃO');
    
    const events = await kv.getByPrefix(EVENTS_PREFIX);
    console.log(`📊 Total de eventos no banco: ${events.length}`);
    
    const now = new Date();
    console.log(`🕐 Data atual: ${now.toISOString()}`);

    // Filtrar apenas eventos ativos e futuros
    const publicEvents = events.filter((event: Event) => {
      const eventDate = new Date(event.date);
      const isFuture = eventDate >= now;
      const isActive = event.status === 'active';
      
      console.log(`  - ${event.title}: Date=${event.date}, Future=${isFuture}, Active=${isActive}`);
      
      return isFuture && isActive;
    });

    // Ordenar por data
    publicEvents.sort((a: Event, b: Event) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

    console.log(`✅ Retornando ${publicEvents.length} eventos públicos`);

    return c.json({ success: true, events: publicEvents });
  } catch (error) {
    console.error("❌ Erro ao buscar eventos públicos:", error);
    return c.json({ error: "Erro ao buscar eventos" }, 500);
  }
}