import { useState, useEffect } from 'react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { LeadsManager } from '../components/LeadsManager';
import { AnalyticsDashboard as AnalyticsManager } from '../components/AnalyticsDashboard';
import BlogAdmin from '../admin/blog';
import { EventsManager as EventsAdmin } from '../components/EventsManager';
import { ServicesManager as ServicesAdmin } from '../components/ServicesManager';
import ClientsAdmin from '../admin/clientes';
import { UsersManager } from '../components/UsersManager';
import { ChatBot } from '../components/ChatBot';
import { ArrowLeft, Calendar, Briefcase, Image, FileText, Users, BarChart3, LogOut, UserCog } from 'lucide-react';
import { useNavigate } from 'react-router';

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  imageUrl: string;
  category: 'workshop' | 'webinar' | 'networking';
  status: 'upcoming' | 'ongoing' | 'completed';
}

interface ExponentialService {
  id: string;
  name: string;
  desc: string;
  imageUrl?: string;
}

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<'leads' | 'analytics' | 'users' | 'events' | 'services' | 'clients' | 'blog'>('leads');
  const [events, setEvents] = useState<Event[]>([]);
  const [services, setServices] = useState<ExponentialService[]>([]);
  const navigate = useNavigate();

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

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_email');
    navigate('/');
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
            <div className="flex items-center gap-4">
              <div className="text-[#999999] text-sm">
                Grupo Mercatta
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-[#666666] hover:text-[#D72638] transition-colors text-sm"
              >
                <LogOut size={16} />
                <span>Sair</span>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mt-4 border-b border-[#e5e5e5] overflow-x-auto">
            <button
              onClick={() => setActiveTab('leads')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'leads'
                  ? 'border-[#D72638] text-[#D72638]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              <Users size={20} />
              Leads
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'analytics'
                  ? 'border-[#D72638] text-[#D72638]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              <BarChart3 size={20} />
              Analytics
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'users'
                  ? 'border-[#D72638] text-[#D72638]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              <UserCog size={20} />
              Usuários
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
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
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'services'
                  ? 'border-[#D72638] text-[#D72638]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              <Briefcase size={20} />
              Serviços
            </button>
            <button
              onClick={() => setActiveTab('clients')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'clients'
                  ? 'border-[#D72638] text-[#D72638]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              <Image size={20} />
              Clientes
            </button>
            <button
              onClick={() => setActiveTab('blog')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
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
        {activeTab === 'leads' && <LeadsManager />}
        {activeTab === 'analytics' && <AnalyticsManager />}
        {activeTab === 'users' && <UsersManager />}
        {activeTab === 'events' && <EventsAdmin />}
        {activeTab === 'services' && <ServicesAdmin />}
        {activeTab === 'clients' && <ClientsAdmin />}
        {activeTab === 'blog' && <BlogAdmin />}
      </div>
      
      {/* ChatBot SDR */}
      <ChatBot />
    </div>
  );
}