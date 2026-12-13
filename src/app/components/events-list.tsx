import { Calendar, MapPin, ExternalLink, Clock } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  imageUrl: string;
  checkoutUrl: string;
  category: 'workshop' | 'palestra' | 'treinamento' | 'corporativo';
  price: string;
}

interface EventsListProps {
  events: Event[];
  onEdit?: (event: Event) => void;
  isAdmin?: boolean;
}

export function EventsList({ events, onEdit, isAdmin = false }: EventsListProps) {
  const categoryColors = {
    workshop: 'bg-blue-100 text-blue-700',
    palestra: 'bg-purple-100 text-purple-700',
    treinamento: 'bg-green-100 text-green-700',
    corporativo: 'bg-orange-100 text-orange-700'
  };

  const categoryLabels = {
    workshop: 'Workshop',
    palestra: 'Palestra',
    treinamento: 'Treinamento',
    corporativo: 'Corporativo'
  };

  const sortedEvents = [...events].sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  const upcomingEvents = sortedEvents.filter(event => new Date(event.date) >= new Date());
  const pastEvents = sortedEvents.filter(event => new Date(event.date) < new Date());

  if (events.length === 0) {
    return (
      <div className="text-center py-16">
        <Calendar className="mx-auto text-[#999999] mb-4" size={64} />
        <h3 className="text-[#333333] mb-2">Nenhum evento cadastrado</h3>
        <p className="text-[#666666]">
          {isAdmin ? 'Use o painel administrativo para adicionar novos eventos.' : 'Em breve teremos novos eventos!'}
        </p>
      </div>
    );
  }

  const renderEventCard = (event: Event, isPast: boolean = false) => (
    <div 
      key={event.id}
      className={`bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all group ${isPast ? 'opacity-60' : ''}`}
    >
      <div className="relative h-48 overflow-hidden">
        <ImageWithFallback
          src={event.imageUrl}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 right-4">
          <span className={`px-3 py-1 rounded-full text-sm ${categoryColors[event.category]}`}>
            {categoryLabels[event.category]}
          </span>
        </div>
        {isPast && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-white px-4 py-2 rounded-lg">Evento Realizado</span>
          </div>
        )}
      </div>
      
      <div className="p-6">
        <h3 className="text-[#333333] mb-3 group-hover:text-[#D72638] transition-colors">
          {event.title}
        </h3>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-[#666666]">
            <Calendar size={16} className="text-[#D72638]" />
            <span className="text-sm">
              {new Date(event.date).toLocaleDateString('pt-BR', { 
                day: '2-digit', 
                month: 'long', 
                year: 'numeric' 
              })}
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-[#666666]">
            <Clock size={16} className="text-[#D72638]" />
            <span className="text-sm">{event.time}</span>
          </div>
          
          <div className="flex items-center gap-2 text-[#666666]">
            <MapPin size={16} className="text-[#D72638]" />
            <span className="text-sm">{event.location}</span>
          </div>
        </div>
        
        <p className="text-[#666666] mb-4 line-clamp-3">
          {event.description}
        </p>
        
        <div className="flex items-center justify-between pt-4 border-t border-[#e5e5e5]">
          <div>
            <div className="text-[#D72638]">{event.price}</div>
          </div>
          
          <div className="flex gap-2">
            {isAdmin && onEdit && (
              <button
                onClick={() => onEdit(event)}
                className="px-4 py-2 bg-[#F5F5F5] text-[#333333] rounded-lg hover:bg-[#e5e5e5] transition-colors text-sm"
              >
                Editar
              </button>
            )}
            {!isPast && event.checkoutUrl && (
              <a
                href={event.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-[#D72638] text-white rounded-lg hover:bg-[#B71C1C] transition-colors flex items-center gap-2 text-sm"
              >
                Inscrever-se
                <ExternalLink size={16} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-12">
      {/* Upcoming Events */}
      {upcomingEvents.length > 0 && (
        <div>
          <h3 className="text-[#333333] mb-6">Próximos Eventos</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {upcomingEvents.map(event => renderEventCard(event, false))}
          </div>
        </div>
      )}
      
      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div>
          <h3 className="text-[#333333] mb-6">Eventos Realizados</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pastEvents.map(event => renderEventCard(event, true))}
          </div>
        </div>
      )}
    </div>
  );
}
