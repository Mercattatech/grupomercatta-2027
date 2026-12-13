import { Calendar, Users, Presentation, Lightbulb, Award, Coffee, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { PageHero } from './page-hero';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { EventsList, Event } from './events-list';
import { EventsCMS } from './events-cms';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function EventosSection() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    empresa: '',
    cargo: '',
    siteEmpresa: '',
    dataReuniao: ''
  });

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  // Load events from backend on mount
  useEffect(() => {
    fetchPublicEvents();
  }, []);

  const fetchPublicEvents = async () => {
    try {
      const url = `${API_URL}/events/public`;
      console.log('🔄 Buscando eventos de:', url);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'apikey': publicAnonKey
        }
      });
      
      console.log('📡 Response status:', response.status);
      
      if (!response.ok) {
        console.error('❌ Erro ao carregar eventos:', response.status);
        const errorText = await response.text();
        console.error('❌ Error body:', errorText);
        return;
      }

      const data = await response.json();
      console.log('✅ Eventos carregados:', data);
      
      // Convert backend events to EventsList format
      const formattedEvents: Event[] = (data.events || []).map((event: any) => ({
        id: event.id,
        title: event.title,
        date: event.date,
        time: event.time,
        location: event.location,
        description: event.description,
        imageUrl: event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        checkoutUrl: event.checkoutUrl || '#contato',
        category: 'workshop',
        price: event.price > 0 ? `R$ ${event.price.toFixed(2)}` : 'Gratuito'
      }));

      console.log('✅ Eventos formatados:', formattedEvents.length);
      setEvents(formattedEvents);
    } catch (error) {
      console.error('❌ Erro ao buscar eventos:', error);
    }
  };

  // Save events to localStorage (legacy - manter por compatibilidade)
  const handleSaveEvents = (updatedEvents: Event[]) => {
    setEvents(updatedEvents);
    localStorage.setItem('mercatta-events', JSON.stringify(updatedEvents));
  };

  const eventTypes = [
    {
      icon: Presentation,
      title: 'Workshops & Treinamentos',
      description: 'Capacitação prática em marketing digital, tráfego pago, SEO e automação para sua equipe.'
    },
    {
      icon: Users,
      title: 'Eventos Corporativos',
      description: 'Organização completa de eventos empresariais, lançamentos de produtos e convenções.'
    },
    {
      icon: Lightbulb,
      title: 'Palestras Motivacionais',
      description: 'Conteúdos inspiradores sobre empreendedorismo, inovação e transformação digital.'
    }
  ];

  const consultingServices = [
    {
      title: 'Diagnóstico 360°',
      description: 'Análise completa da sua presença digital, identificando oportunidades e gargalos.'
    },
    {
      title: 'Planejamento Estratégico',
      description: 'Desenvolvimento de estratégias personalizadas alinhadas aos objetivos do negócio.'
    },
    {
      title: 'Implementação e Acompanhamento',
      description: 'Execução das estratégias com monitoramento contínuo e ajustes em tempo real.'
    },
    {
      title: 'Treinamento de Equipes',
      description: 'Capacitação do seu time para autonomia na execução das estratégias.'
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      console.log('Enviando dados para webhook:', formData);
      
      const response = await fetch('https://n8nwebhook.mercattatech.com.br/webhook/33b83177-b68a-471b-a069-0e256c6cb1ba', {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      console.log('Resposta do webhook:', response);
      
      // Com mode: 'no-cors', não conseguimos ler a resposta, então assumimos sucesso se não houver erro
      setSubmitStatus('success');
      console.log('Dados enviados com sucesso!');
      
      // Reset form
      setFormData({
        nome: '',
        email: '',
        empresa: '',
        cargo: '',
        siteEmpresa: '',
        dataReuniao: ''
      });
      
      // Close modal after 2 seconds
      setTimeout(() => {
        setShowModal(false);
        setSubmitStatus('idle');
      }, 2000);
      
    } catch (error) {
      console.error('Erro ao enviar formulário:', error);
      console.error('Detalhes do erro:', {
        message: error instanceof Error ? error.message : 'Erro desconhecido',
        formData
      });
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  return (
    <section id="eventos">
      {/* Hero */}
      <PageHero
        badge="EVENTOS MERCATTA "
        title="Transforme conhecimento em resultados concretos.."
        description="Eventos corporativos, workshops e consultoria estratégica para empresas que querem acelerar seu crescimento digital. Experiências presenciais e online que geram impacto real."
        backgroundImage="https://images.unsplash.com/photo-1571645163064-77faa9676a46?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjBldmVudCUyMGNvbmZlcmVuY2V8ZW58MXx8fHwxNzYyMzk1OTk0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
        primaryCta={{ text: 'Solicitar orçamento', href: '#contato' }}
        secondaryCta={{ text: 'Ver eventos realizados', href: '#eventos-portfolio' }}
      />

      {/* Content */}
      <div className="bg-[#F5F5F5] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Eventos 2026 - Agenda */}
          <div className="mb-20">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <div className="text-[#D72638] mb-4">AGENDA 2026</div>
              <h2 className="text-[#333333] mb-6">
                Próximos Eventos do Grupo Mercatta
              </h2>
              <p className="text-[#666666]">
                Participe dos nossos eventos e workshops presenciais e online. 
                Conteúdo prático, networking de alto nível e certificados de participação.
              </p>
            </div>

            <EventsList events={events} isAdmin={false} />
          </div>

          {/* Eventos Section */}
          <div className="mb-20">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <div className="text-[#D72638] mb-4">MERCATTA EVENTOS</div>
              <h2 className="text-[#333333] mb-6">
                Eventos que educam e conectam
              </h2>
              <p className="text-[#666666]">
                Realizamos eventos presenciais e online que vão além da teoria. 
                Nossos participantes saem com conhecimento aplicável e uma rede de contatos valiosa.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 mb-12">
              {eventTypes.map((event, index) => (
                <div 
                  key={index}
                  className="bg-white p-8 rounded-xl shadow-sm hover:shadow-xl transition-shadow"
                >
                  <div className="w-16 h-16 bg-[#D72638]/10 rounded-lg flex items-center justify-center mb-6">
                    <event.icon className="text-[#D72638]" size={32} />
                  </div>
                  <h3 className="text-[#333333] mb-4">
                    {event.title}
                  </h3>
                  <p className="text-[#666666]">
                    {event.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Event Stats */}
            <div className="bg-white rounded-2xl p-8 lg:p-12 shadow-sm">
              <div className="grid md:grid-cols-4 gap-8 text-center">
                <div>
                  <div className="text-[#D72638] mb-2">
                    <Calendar size={40} className="mx-auto" />
                  </div>
                  <div className="text-[#333333] mb-2">50+</div>
                  <div className="text-[#666666]">Eventos Realizados</div>
                </div>
                <div>
                  <div className="text-[#D72638] mb-2">
                    <Users size={40} className="mx-auto" />
                  </div>
                  <div className="text-[#333333] mb-2">5.000+</div>
                  <div className="text-[#666666]">Participantes</div>
                </div>
                <div>
                  <div className="text-[#D72638] mb-2">
                    <Award size={40} className="mx-auto" />
                  </div>
                  <div className="text-[#333333] mb-2">4.8/5</div>
                  <div className="text-[#666666]">Avaliação Média</div>
                </div>
                <div>
                  <div className="text-[#D72638] mb-2">
                    <Coffee size={40} className="mx-auto" />
                  </div>
                  <div className="text-[#333333] mb-2">100%</div>
                  <div className="text-[#666666]">Conteúdo Prático</div>
                </div>
              </div>
            </div>
          </div>

          {/* Consultoria Section */}
          <div>
            <div className="text-center max-w-3xl mx-auto mb-16">
              <div className="text-[#D72638] mb-4">CONSULTORIA DE MARKETING</div>
              <h2 className="text-[#333333] mb-6">
                Estratégias personalizadas para o seu negócio
              </h2>
              <p className="text-[#666666]">
                Nossa consultoria vai além do diagnóstico. Trabalhamos lado a lado com você 
                para implementar estratégias que geram resultados concretos e sustentáveis.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
              {/* Left - Services List */}
              <div className="space-y-6">
                {consultingServices.map((service, index) => (
                  <div 
                    key={index}
                    className="bg-white p-6 rounded-xl border border-[#e5e5e5] hover:border-[#D72638] transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 bg-[#D72638] rounded-full flex items-center justify-center flex-shrink-0 text-white">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="text-[#333333] mb-2">
                          {service.title}
                        </h4>
                        <p className="text-[#666666]">
                          {service.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right - CTA Box */}
              <div className="bg-gradient-to-br from-[#D72638] to-[#B71C1C] rounded-2xl p-8 lg:p-10 text-white">
                <h3 className="text-white mb-4">
                  Pronto para transformar seu marketing?
                </h3>
                <p className="text-white/90 mb-8">
                  Agende uma reunião estratégica gratuita com nossos especialistas. 
                  Vamos analisar seu negócio e apresentar um plano personalizado.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white">✓</span>
                    </div>
                    <span className="text-white/90">Reunião de 1 hora sem compromisso</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white">✓</span>
                    </div>
                    <span className="text-white/90">Análise inicial do seu mercado</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white">✓</span>
                    </div>
                    <span className="text-white/90">Plano de ação personalizado</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(true)}
                  className="inline-block w-full bg-white text-[#D72638] px-8 py-4 rounded-lg hover:bg-white/90 transition-colors text-center mt-8"
                >
                  Agendar reunião gratuita
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CMS Component */}
      <EventsCMS events={events} onSave={handleSaveEvents} isAdminPage={false} />

      {/* Modal de Agendamento */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[#333333]">Agendar Reunião Gratuita</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-[#666666] hover:text-[#333333] transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="nome" className="block text-[#333333] mb-2">
                    Nome completo *
                  </label>
                  <input
                    type="text"
                    id="nome"
                    name="nome"
                    value={formData.nome}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638] transition-colors"
                    placeholder="Seu nome"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-[#333333] mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638] transition-colors"
                    placeholder="Seu email"
                  />
                </div>

                <div>
                  <label htmlFor="empresa" className="block text-[#333333] mb-2">
                    Empresa *
                  </label>
                  <input
                    type="text"
                    id="empresa"
                    name="empresa"
                    value={formData.empresa}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638] transition-colors"
                    placeholder="Nome da empresa"
                  />
                </div>

                <div>
                  <label htmlFor="cargo" className="block text-[#333333] mb-2">
                    Cargo *
                  </label>
                  <input
                    type="text"
                    id="cargo"
                    name="cargo"
                    value={formData.cargo}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638] transition-colors"
                    placeholder="Seu cargo"
                  />
                </div>

                <div>
                  <label htmlFor="siteEmpresa" className="block text-[#333333] mb-2">
                    Site da empresa
                  </label>
                  <input
                    type="url"
                    id="siteEmpresa"
                    name="siteEmpresa"
                    value={formData.siteEmpresa}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638] transition-colors"
                    placeholder="https://exemplo.com.br"
                  />
                </div>

                <div>
                  <label htmlFor="dataReuniao" className="block text-[#333333] mb-2">
                    Data e hora da reunião *
                  </label>
                  <input
                    type="datetime-local"
                    id="dataReuniao"
                    name="dataReuniao"
                    value={formData.dataReuniao}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border-2 border-[#D72638] bg-[#D72638]/5 rounded-lg focus:outline-none focus:bg-[#D72638]/10 focus:border-[#D72638] transition-colors"
                    style={{
                      colorScheme: 'light'
                    }}
                  />
                  <p className="text-[#999999] mt-1">Horário de Brasília (GMT-3)</p>
                </div>

                {/* Status Messages */}
                {submitStatus === 'success' && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-800">✓ Reunião agendada com sucesso!</p>
                  </div>
                )}

                {submitStatus === 'error' && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800">✗ Erro ao agendar. Tente novamente.</p>
                  </div>
                )}

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-6 py-3 border-2 border-[#e5e5e5] text-[#666666] rounded-lg hover:bg-[#F5F5F5] transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 bg-[#D72638] text-white rounded-lg hover:bg-[#B71C1C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Enviando...' : 'Confirmar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}