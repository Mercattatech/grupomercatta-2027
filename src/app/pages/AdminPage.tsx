import { useState, useEffect } from 'react';
import { Event } from '../components/events-list';
import { EventsCMS } from '../components/events-cms';
import { ServicesCMS, ExponentialService } from '../components/services-cms';
import ClientesAdmin from '../admin/clientes';
import BlogAdmin from '../admin/blog';
import { ChatBot } from '../components/ChatBot';
import { ArrowLeft, Calendar, Briefcase, Image, FileText } from 'lucide-react';

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<'events' | 'services' | 'clients' | 'blog'>('events');
  const [events, setEvents] = useState<Event[]>([]);
  const [services, setServices] = useState<ExponentialService[]>([]);

  // Load events from localStorage on mount
  useEffect(() => {
    const savedEvents = localStorage.getItem('mercatta-events');
    if (savedEvents) {
      setEvents(JSON.parse(savedEvents));
    }

    const savedServices = localStorage.getItem('mercatta-services');
    if (savedServices) {
      setServices(JSON.parse(savedServices));
    }
  }, []);

  // Save events to localStorage
  const handleSaveEvents = (updatedEvents: Event[]) => {
    setEvents(updatedEvents);
    localStorage.setItem('mercatta-events', JSON.stringify(updatedEvents));
  };

  // Save services to localStorage
  const handleSaveServices = (updatedServices: ExponentialService[]) => {
    setServices(updatedServices);
    localStorage.setItem('mercatta-services', JSON.stringify(updatedServices));
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {/* Header */}
      <div className="bg-white border-b border-[#e5e5e5] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <a
                href="/"
                className="flex items-center gap-2 text-[#666666] hover:text-[#D72638] transition-colors"
              >
                <ArrowLeft size={20} />
                <span>Voltar ao site</span>
              </a>
              <div className="h-6 w-px bg-[#e5e5e5]" />
              <h1 className="text-[#333333]">Painel Administrativo</h1>
            </div>
            <div className="text-[#999999] text-sm">
              Grupo Mercatta
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mt-4 border-b border-[#e5e5e5]">
            <button
              onClick={() => setActiveTab('events')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'events'
                  ? 'border-[#D72638] text-[#D72638]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              <Calendar size={20} />
              Eventos 2026
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'services'
                  ? 'border-[#D72638] text-[#D72638]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              <Briefcase size={20} />
              Serviços Exponenciais
            </button>
            <button
              onClick={() => setActiveTab('clients')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'clients'
                  ? 'border-[#D72638] text-[#D72638]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              <Image size={20} />
              Logos de Clientes
            </button>
            <button
              onClick={() => setActiveTab('blog')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'blog'
                  ? 'border-[#D72638] text-[#D72638]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              <FileText size={20} />
              Blog
            </button>
          </div>
        </div>
      </div>

      {/* CMS Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'events' && (
          <EventsCMS events={events} onSave={handleSaveEvents} isAdminPage={true} />
        )}
        {activeTab === 'services' && (
          <ServicesCMS services={services} onSave={handleSaveServices} />
        )}
        {activeTab === 'clients' && (
          <ClientesAdmin />
        )}
        {activeTab === 'blog' && (
          <BlogAdmin />
        )}
      </div>
      
      {/* ChatBot SDR */}
      <ChatBot />
    </div>
  );
}