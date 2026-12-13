import { useState, useEffect } from 'react';
import { ArrowRight, Check, X, Sparkles, Target, Share2, Search, Globe, Bot, Palette, TrendingUp, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { PageHero } from './page-hero';
import { trackEvent } from './AnalyticsTracker';

export interface ExponentialService {
  id?: string;
  name: string;
  desc: string;
  imageUrl?: string;
}

export function ServicesSection() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [exponentialServices, setExponentialServices] = useState<ExponentialService[]>([]);

  // Default services
  const defaultServices: ExponentialService[] = [
    {
      id: '1',
      name: "Mercatta One",
      desc: "Marketing completo, campanhas, CRM, multicanal, acompanhamento de leads, LPs estratégicas e cadência de vendas."
    },
    {
      id: '2',
      name: "GM Extractor",
      desc: "Sistema completo para extração de leads com CRM: CNAE, CNPJ e extração de perfis no Instagram para gerar mais vendas."
    },
    {
      id: '3',
      name: "Lead Brokers",
      desc: "Alavancagem para franqueadoras: centralização de leads, padronização de criativos, escala e cash back que o franqueador perde."
    },
    {
      id: '4',
      name: "Mercatta Ticket",
      desc: "Plataforma para eventos com calculadora de viabilidade, IA para criar eventos em minutos, split de pagamento e baixa taxa."
    },
    {
      id: '5',
      name: "CRM (PME) + WhatsApp",
      desc: "CRM para pequenas e médias empresas conectado ao WhatsApp para acelerar atendimento e vendas."
    },
    {
      id: '6',
      name: "GM DRIVE",
      desc: "Sistema de locação para locadoras: conecta pessoas que desejam locar com locadoras (ou somente com a sua locadora)."
    },
    {
      id: '7',
      name: "Criação de vídeos com IA",
      desc: "Vídeos com IA para sua empresa: personagens e influencers + estratégia para tráfego viral."
    }
  ];

  // Load services from localStorage on mount
  useEffect(() => {
    fetchPublicServices();
  }, []);

  const fetchPublicServices = async () => {
    try {
      const url = `${API_URL}/services/public`;
      console.log('🔄 Buscando serviços de:', url);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'apikey': publicAnonKey
        }
      });
      
      console.log('📡 Response status:', response.status);
      
      if (!response.ok) {
        console.error('❌ Erro ao carregar serviços:', response.status);
        const errorText = await response.text();
        console.error('❌ Error body:', errorText);
        // Em caso de erro, usar serviços padrão
        setExponentialServices(defaultServices);
        return;
      }

      const data = await response.json();
      console.log('✅ Serviços carregados:', data);
      
      // Se não houver serviços no backend, usar os padrão
      if (!data.services || data.services.length === 0) {
        console.log('ℹ️ Nenhum serviço no backend, usando padrão');
        setExponentialServices(defaultServices);
        return;
      }

      setExponentialServices(data.services);
    } catch (error) {
      console.error('❌ Erro ao buscar serviços:', error);
      // Em caso de erro, usar serviços padrão
      setExponentialServices(defaultServices);
    }
  };

  // Helper function to get fallback image URL based on service name
  const getFallbackImageUrl = (serviceName: string): string => {
    const imageQueries: Record<string, string> = {
      'mercatta one': 'digital marketing workspace',
      'gm extractor': 'data analytics crm',
      'lead brokers': 'franchise business network',
      'mercatta ticket': 'event management tickets',
      'crm': 'customer relationship management',
      'gm drive': 'car rental service',
      'vídeos com ia': 'ai video production',
      'default': 'digital technology business'
    };

    const lowerName = serviceName.toLowerCase();
    let query = imageQueries['default'];

    for (const [key, value] of Object.entries(imageQueries)) {
      if (lowerName.includes(key)) {
        query = value;
        break;
      }
    }

    return `https://source.unsplash.com/1200x720/?${encodeURIComponent(query)}`;
  };

  const navigate = useNavigate();
  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  const handleContractClick = (serviceName: string) => {
    // Track service click
    trackEvent('service_click', { 
      service: serviceName,
      page: '/servicos'
    });
    
    setSelectedService(serviceName);
    setIsModalOpen(true);
    setStatusMessage('');
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedService('');
    setStatusMessage('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage('Enviando...');

    const formData = new FormData(e.currentTarget);
    const name = formData.get('nome') as string;
    
    const payload = {
      name: formData.get('nome'),
      email: formData.get('email'),
      whatsapp: formData.get('whatsapp'),
      message: `Empresa: ${formData.get('empresa')}`,
      service: selectedService,
      source: 'form_service'
    };

    try {
      // Enviar para a API de leads
      const response = await fetch(`${API_URL}/leads`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Erro ao enviar');

      // Enviar também para o webhook N8N
      await fetch('https://n8nwebhook.mercattatech.com.br/webhook/33b83177-b68a-471b-a069-0e256c6cb1ba', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          origem: 'site_mercatta_servicos',
          createdAt: new Date().toISOString()
        })
      });

      // Redirecionar para página de obrigado
      navigate('/obrigado', { state: { name, service: selectedService } });
    } catch (error) {
      console.error(error);
      setStatusMessage('Falha no envio. Tente novamente ou chame no WhatsApp.');
      setIsSubmitting(false);
    }
  };

  const featuredServices = [
    {
      icon: Target,
      title: 'Google Ads & Tráfego Inteligente',
      description: 'Campanhas otimizadas para máximo ROI. Gestão completa de Google Ads, Shopping e Display com estratégias data-driven.',
      highlight: 'Google Partner Oficial',
      gradient: 'from-[#D72638] to-[#B71C1C]'
    },
    {
      icon: Share2,
      title: 'Facebook & Instagram Ads',
      description: 'Anúncios estratégicos nas principais redes sociais. Segmentação avançada e creative testing para melhor performance.',
      highlight: 'ROI 3x maior',
      gradient: 'from-[#FF6B00] to-[#D72638]'
    },
    {
      icon: Search,
      title: 'SEO & Inbound Marketing',
      description: 'Aumente sua visibilidade orgânica. Estratégias de conteúdo, otimização on-page e link building para resultados de longo prazo.',
      highlight: 'Top 3 no Google',
      gradient: 'from-[#00A6A6] to-[#008B8B]'
    }
  ];

  const additionalServices = [
    {
      icon: Globe,
      title: 'Criação de Sites & Landing Pages',
      description: 'Sites profissionais e landing pages de alta conversão. Design moderno, responsivo e focado em resultados.'
    },
    {
      icon: Bot,
      title: 'Automações & Chatbot com IA',
      description: 'Automatize processos e melhore o atendimento. Chatbots inteligentes, automação de marketing e integração de sistemas.'
    },
    {
      icon: Palette,
      title: 'Identidade Visual & Branding',
      description: 'Crie uma marca memorável. Desenvolvimento de logotipo, manual de marca e materiais de comunicação consistentes.'
    },
    {
      icon: TrendingUp,
      title: 'Consultoria Estratégica',
      description: 'Diagnóstico completo do seu negócio digital. Planejamento estratégico e roadmap para crescimento acelerado.'
    },
    {
      icon: Mail,
      title: 'E-mail Marketing',
      description: 'Campanhas de e-mail que convertem. Automação de fluxos, segmentação inteligente e análise de performance.'
    }
  ];

  return (
    <section id="servicos">
      {/* Hero */}
      <PageHero
        badge="NOSSOS SERVIÇOS"
        title="Tráfego Pago, Aplicativos SAAS para sua empresa, Consultoria de Vendas, Carreiras, e estratégia de escala."
        description="Do planejamento estratégico à execução técnica, oferecemos todos os serviços necessários para transformar sua presença digital e gerar resultados reais e mensuráveis."
        backgroundImage="https://images.unsplash.com/photo-1542744094-f77e9f7a10b8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwbWFya2V0aW5nJTIwd29ya3NwYWNlfGVufDF8fHx8MTc2MjQwNDM2M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
        primaryCta={{ text: 'Solicitar diagnóstico gratuito', href: '#contato' }}
        secondaryCta={{ text: 'Ver todos os serviços', href: '#servicos-detalhes' }}
      />

      {/* Content */}
      <div className="relative bg-white py-20 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-[#D72638]/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-[#00A6A6]/5 rounded-full blur-3xl"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-[#D72638]/10 text-[#D72638] px-4 py-2 rounded-full mb-6">
            <Sparkles size={20} />
            <span>NOSSOS SERVIÇOS</span>
          </div>
          <h2 className="text-[#333333] mb-6">
            Soluções completas para o seu negócio digital
          </h2>
          <p className="text-[#666666]">
            Do planejamento à execução, oferecemos todos os serviços necessários para 
            transformar sua presença digital e gerar resultados reais.
          </p>
        </div>

        {/* Featured Services - Larger Cards */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {featuredServices.map((service, index) => (
            <div 
              key={index}
              className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-[#e5e5e5] hover:border-transparent"
            >
              {/* Gradient Background on Hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
              
              {/* Content */}
              <div className="relative p-8">
                {/* Icon */}
                <div className="w-16 h-16 bg-[#D72638]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-white/20 transition-colors">
                  <service.icon 
                    className="text-[#D72638] group-hover:text-white transition-colors" 
                    size={32} 
                  />
                </div>
                
                {/* Badge */}
                <div className="inline-block bg-[#D72638]/10 group-hover:bg-white/20 text-[#D72638] group-hover:text-white px-3 py-1 rounded-full mb-4 transition-colors">
                  {service.highlight}
                </div>
                
                {/* Title */}
                <h3 className="text-[#333333] group-hover:text-white mb-4 transition-colors">
                  {service.title}
                </h3>
                
                {/* Description */}
                <p className="text-[#666666] group-hover:text-white/90 mb-6 transition-colors">
                  {service.description}
                </p>
                
                {/* CTA */}
                <button className="inline-flex items-center gap-2 text-[#D72638] group-hover:text-white transition-colors">
                  Saiba mais
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Decorative Corner */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#D72638]/5 group-hover:bg-white/10 rounded-bl-full transition-colors"></div>
            </div>
          ))}
        </div>

        {/* Additional Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
          {additionalServices.map((service, index) => (
            <div 
              key={index}
              className="group bg-gradient-to-br from-white to-[#F5F5F5] p-6 rounded-xl border border-[#e5e5e5] hover:border-[#D72638] hover:shadow-lg transition-all duration-300"
            >
              <div className="w-12 h-12 bg-[#D72638]/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-[#D72638] group-hover:scale-110 transition-all">
                <service.icon 
                  className="text-[#D72638] group-hover:text-white transition-colors" 
                  size={24} 
                />
              </div>
              <h4 className="text-[#333333] mb-3">
                {service.title}
              </h4>
              <p className="text-[#666666]">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom CTA with Glass Effect */}
        <div className="mt-16 text-center">
          <div className="inline-block backdrop-blur-md bg-gradient-to-r from-[#D72638]/10 to-[#00A6A6]/10 border border-white/40 rounded-2xl p-8">
            <h3 className="text-[#333333] mb-4">
              Não sabe por onde começar?
            </h3>
            <p className="text-[#666666] mb-6 max-w-2xl">
              Agende uma consulta gratuita e descubra quais serviços são ideais para o seu negócio.
            </p>
            <a
              href="#contato"
              className="inline-flex items-center justify-center bg-[#D72638] text-white px-8 py-4 rounded-lg hover:bg-[#B71C1C] transition-colors shadow-lg hover:shadow-xl"
            >
              Fale com um especialista
              <ArrowRight className="ml-2" size={20} />
            </a>
          </div>
        </div>

        {/* Exponential Services Section */}
        <div className="mt-24 pt-20 border-t border-[#e5e5e5]">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-[#333333] mb-6">
              Porque geramos resultado para as maiores empresas do mercado
            </h2>
            <p className="text-[#666666]">
              Escolha o serviço ideal e clique em "Contratar agora" para falar com nosso time.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exponentialServices.map((service, index) => (
              <div 
                key={service.id || index}
                className="bg-white border border-[#e5e5e5] rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:border-[#D72638] flex flex-col"
              >
                {/* Image - Proporção 5:3 (1200x720) */}
                <div className="w-full aspect-[5/3] overflow-hidden bg-gray-100">
                  <img 
                    src={service.imageUrl || getFallbackImageUrl(service.name)} 
                    alt={service.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      // Se a imagem falhar ao carregar, mostra um placeholder
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      if (target.parentElement) {
                        target.parentElement.innerHTML = `
                          <div class="w-full h-full bg-gradient-to-br from-red-500/10 to-red-500/5 flex items-center justify-center">
                            <svg class="w-16 h-16 text-red-500/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        `;
                      }
                    }}
                  />
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-grow">
                  <h4 className="text-[#333333] mb-3">
                    {service.name}
                  </h4>
                  <p className="text-[#666666] mb-6 text-sm leading-relaxed line-clamp-8 flex-grow">
                    {service.desc}
                  </p>
                  <button 
                    onClick={() => handleContractClick(service.name)}
                    className="w-full bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors mt-auto"
                  >
                    Contratar agora
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Header com Gradiente */}
            <div className="bg-gradient-to-r from-[#D72638] to-[#B71C1C] p-6 rounded-t-2xl">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 text-white/90 text-sm mb-2">
                    <Sparkles size={16} />
                    <span>FORMULÁRIO DE CONTATO</span>
                  </div>
                  <h3 className="text-2xl text-white mb-2">
                    🚀 Pronto para Acelerar Seus Resultados?
                  </h3>
                  <p className="text-white/90 text-sm">
                    Preencha os dados abaixo e nossa equipe entrará em contato em até 24h para apresentar a melhor solução para seu negócio!
                  </p>
                </div>
                <button 
                  onClick={handleCloseModal}
                  className="text-white/80 hover:text-white transition-colors ml-4"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6">
              {/* Serviço Selecionado - Destaque */}
              <div className="mb-6 p-4 bg-[#D72638]/5 border-l-4 border-[#D72638] rounded-lg">
                <label className="block text-xs text-[#666666] mb-1">Serviço de Interesse</label>
                <p className="text-[#D72638]">{selectedService}</p>
                <input
                  type="hidden"
                  name="interesse"
                  value={selectedService}
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="nome" className="block text-sm text-[#333333] mb-2">
                    Nome Completo *
                  </label>
                  <input
                    id="nome"
                    type="text"
                    name="nome"
                    placeholder="Como podemos te chamar?"
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent text-[#333333] transition-all"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm text-[#333333] mb-2">
                    E-mail Profissional *
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="seu@email.com"
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent text-[#333333] transition-all"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="whatsapp" className="block text-sm text-[#333333] mb-2">
                    WhatsApp *
                  </label>
                  <input
                    id="whatsapp"
                    type="tel"
                    name="whatsapp"
                    placeholder="(11) 99999-9999"
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent text-[#333333] transition-all"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="empresa" className="block text-sm text-[#333333] mb-2">
                    Nome da Empresa *
                  </label>
                  <input
                    id="empresa"
                    type="text"
                    name="empresa"
                    placeholder="Sua empresa"
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent text-[#333333] transition-all"
                    required
                  />
                </div>
              </div>

              {/* Benefits */}
              <div className="mt-6 p-4 bg-gradient-to-r from-[#D72638]/5 to-transparent rounded-lg">
                <p className="text-sm text-[#666666] mb-3">Ao enviar, você receberá:</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-[#333333]">
                    <Check size={16} className="text-[#D72638]" />
                    <span>Análise gratuita do seu negócio</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#333333]">
                    <Check size={16} className="text-[#D72638]" />
                    <span>Proposta personalizada em 24h</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#333333]">
                    <Check size={16} className="text-[#D72638]" />
                    <span>Consultoria com especialistas</span>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-6 bg-gradient-to-r from-[#D72638] to-[#B71C1C] text-white py-4 rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Enviando...</span>
                  </>
                ) : (
                  <>
                    <span>Quero Acelerar Meus Resultados</span>
                    <ArrowRight size={20} />
                  </>
                )}
              </button>

              {/* Status Message */}
              {statusMessage && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{statusMessage}</p>
                </div>
              )}

              {/* Privacy Note */}
              <p className="mt-4 text-xs text-[#999999] text-center">
                Seus dados estão seguros. Não compartilhamos com terceiros.
              </p>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}