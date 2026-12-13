import { TrendingUp, Users, Target, Award } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useState, useEffect } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Client {
  id: string;
  name: string;
  logoUrl: string;
  fileName: string;
  createdAt: string;
}

export function StatsSection() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoadingClients(true);
      const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;
      const response = await fetch(`${API_URL}/clients`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setClients(data.clients || []);
      }
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setLoadingClients(false);
    }
  };

  const stats = [
    {
      icon: TrendingUp,
      number: '1000+',
      label: 'Clientes Atendidos',
      description: 'Empresas de diversos segmentos'
    },
    {
      icon: Target,
      number: '50M+',
      label: 'Leads Gerados',
      description: 'Para nossos clientes'
    },
    {
      icon: Award,
      number: '17+',
      label: 'Anos de Mercado',
      description: 'Experiência consolidada'
    },
    {
      icon: Users,
      number: '5000+',
      label: 'Alunos Formados',
      description: 'Na Mercatta Academy'
    }
  ];

  const testimonials = [
    {
      name: 'João Silva',
      role: 'CEO, TechStart',
      text: 'O Grupo Mercatta transformou completamente nossa estratégia digital. Em 6 meses, triplicamos nosso faturamento com tráfego pago.',
      rating: 5
    },
    {
      name: 'Maria Santos',
      role: 'Diretora de Marketing, VendaMais',
      text: 'Profissionais extremamente qualificados e estratégias que realmente funcionam. Melhor decisão que tomamos foi contratar a Mercatta.',
      rating: 5
    },
    {
      name: 'Pedro Costa',
      role: 'Empreendedor',
      text: 'A Mercatta Academy mudou minha vida. Aprendi a gerenciar minhas próprias campanhas e aumentei em 400% meus resultados.',
      rating: 5
    }
  ];

  return (
    <section id="clientes" className="bg-[#F5F5F5] py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-[#D72638] mb-4">RESULTADOS QUE FALAM POR SI</div>
          <h2 className="text-[#333333] mb-6">
            Números que comprovam nossa expertise
          </h2>
          <p className="text-[#666666]">
            Mais de uma década ajudando empresas a crescer e profissionais a se destacar no mercado digital.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white p-8 rounded-xl shadow-sm text-center">
              <div className="w-16 h-16 bg-[#D72638]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <stat.icon className="text-[#D72638]" size={32} />
              </div>
              <div className="text-[#D72638] mb-2">{stat.number}</div>
              <h3 className="text-[#333333] mb-2">{stat.label}</h3>
              <p className="text-[#666666]">{stat.description}</p>
            </div>
          ))}
        </div>

        {/* Testimonials */}
        <div className="mb-20">
          <h3 className="text-[#333333] text-center mb-12">O que nossos clientes dizem</h3>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white p-8 rounded-xl shadow-sm">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-[#D72638]">★</span>
                  ))}
                </div>
                <p className="text-[#666666] mb-6 italic">"{testimonial.text}"</p>
                <div>
                  <div className="text-[#333333]">{testimonial.name}</div>
                  <div className="text-[#999999]">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Client Logos */}
        <div className="bg-white p-12 rounded-xl shadow-sm">
          <h3 className="text-[#333333] text-center mb-8 text-[32px] font-bold">Empresas que confiam em nosso trabalho</h3>
          
          {loadingClients ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638]"></div>
            </div>
          ) : clients.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-[#999999]">
                Nenhum cliente cadastrado ainda.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-center">
              {clients.map((client) => (
                <div 
                  key={client.id} 
                  className="flex items-center justify-center h-40 border border-[#e5e5e5] rounded-lg hover:border-[#D72638] transition-colors overflow-hidden bg-white p-4"
                  title={client.name}
                >
                  <img 
                    src={client.logoUrl} 
                    alt={client.name}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Case Study Preview */}
        <div className="mt-20 bg-gradient-to-r from-[#D72638] to-[#B71C1C] rounded-2xl overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="p-12">
              <h3 className="text-white mb-6">Case de Sucesso: E-commerce aumenta em 300% o ROI</h3>
              <p className="text-white/90 mb-8">
                Descubra como ajudamos uma loja virtual a triplicar seu retorno sobre investimento 
                em apenas 4 meses usando estratégias de tráfego pago e otimização de conversão.
              </p>
              <a
                href="#cases"
                className="inline-flex items-center justify-center bg-white text-[#D72638] px-8 py-4 rounded-lg hover:bg-white/90 transition-colors"
              >
                Ver case completo
              </a>
            </div>
            <div className="h-full min-h-[300px] lg:min-h-[400px]">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1707301280380-56f7e7a00aef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMG1lZXRpbmclMjBzdHJhdGVneXxlbnwxfHx8fDE3NjIzODM3NDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Case de sucesso"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}