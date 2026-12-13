import { CheckCircle, Home, Calendar, Play, Award, ArrowRight, Users, Sparkles, BookOpen, Mic, Zap, Target } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

export function ThankYouPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { name?: string; service?: string } | null;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Produtos/Serviços
  const produtos = [
    {
      icon: Target,
      title: 'Tráfego Pago',
      description: 'Google Ads, Meta Ads e LinkedIn Ads com ROI garantido',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: Sparkles,
      title: 'Inbound Marketing',
      description: 'Estratégias completas para atrair e converter leads',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: BookOpen,
      title: 'Mercatta Academy',
      description: '80+ aulas de Marketing Digital e IA',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: Mic,
      title: 'Podcast Exponencial',
      description: 'Conteúdo exclusivo sobre marketing e negócios',
      color: 'from-orange-500 to-orange-600'
    },
    {
      icon: Zap,
      title: 'Automação com IA',
      description: 'Soluções de inteligência artificial para seu negócio',
      color: 'from-red-500 to-red-600'
    },
    {
      icon: Users,
      title: 'Consultoria Estratégica',
      description: 'Planejamento e execução de estratégias digitais',
      color: 'from-indigo-500 to-indigo-600'
    },
    {
      icon: Award,
      title: 'SEO & Conteúdo',
      description: 'Posicionamento orgânico e produção de conteúdo estratégico',
      color: 'from-cyan-500 to-cyan-600'
    },
    {
      icon: Calendar,
      title: 'Eventos e Workshops',
      description: 'Treinamentos corporativos e eventos online gratuitos',
      color: 'from-pink-500 to-pink-600'
    },
    {
      icon: Play,
      title: 'Social Media',
      description: 'Gestão completa de redes sociais e criação de conteúdo',
      color: 'from-yellow-500 to-yellow-600'
    }
  ];

  // Próximos Eventos
  const eventos = [
    {
      title: 'Workshop de Google Ads Avançado',
      date: '15 de Janeiro, 2026',
      time: '19h00',
      format: 'Online - Gratuito',
      spots: '20 vagas restantes'
    },
    {
      title: 'Masterclass: IA no Marketing Digital',
      date: '22 de Janeiro, 2026',
      time: '20h00',
      format: 'Online - Gratuito',
      spots: '15 vagas restantes'
    },
    {
      title: 'Imersão em Inbound Marketing',
      date: '05 de Fevereiro, 2026',
      time: '19h00',
      format: 'Online - Gratuito',
      spots: '30 vagas restantes'
    }
  ];

  // Clientes que confiam
  const clientes = [
    'Ambev', 'Magazine Luiza', 'Natura', 'Bradesco', 'Nubank',
    'iFood', 'Localiza', 'Renner', 'Arezzo', 'Havaianas',
    'Grupo Boticário', 'C&A', 'Carrefour', 'Santander', 'Itaú'
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - Obrigado */}
      <section className="relative bg-gradient-to-br from-[#1a1a1a] to-[#000000] py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Success Icon */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-[#D72638] blur-3xl opacity-30 animate-pulse"></div>
              <CheckCircle className="relative text-[#D72638]" size={100} strokeWidth={1.5} />
            </div>
          </div>

          {/* Main Message */}
          <h1 className="text-5xl md:text-6xl text-white mb-6 font-bold">
            Obrigado{state?.name ? `, ${state.name}` : ''}! 🎉
          </h1>
          <p className="text-2xl text-[#cccccc] mb-6">
            Sua solicitação foi recebida com sucesso
          </p>
          <div className="w-24 h-1 bg-[#D72638] mx-auto rounded-full mb-8"></div>

          {/* Details Box */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 max-w-2xl mx-auto">
            <p className="text-[#cccccc] text-lg mb-6">
              {state?.service ? (
                <>
                  Recebemos seu interesse em <span className="text-[#D72638] font-semibold">{state.service}</span>
                </>
              ) : (
                'Recebemos sua mensagem'
              )}
            </p>
            
            <div className="space-y-4 text-[#999999]">
              <p className="flex items-center justify-center gap-2">
                <span className="text-[#D72638] text-xl">✓</span>
                Nossa equipe comercial entrará em contato em até 24 horas
              </p>
              <p className="flex items-center justify-center gap-2">
                <span className="text-[#D72638] text-xl">✓</span>
                Você receberá uma análise personalizada para o seu negócio
              </p>
              <p className="flex items-center justify-center gap-2">
                <span className="text-[#D72638] text-xl">✓</span>
                Prepare-se para acelerar seus resultados com a Mercatta
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Nossos Produtos */}
      <section className="py-20 px-4 bg-[#F5F5F5]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl text-[#333333] mb-4 font-bold">
              Conheça Todos os Nossos Produtos
            </h2>
            <p className="text-xl text-[#666666]">
              Soluções completas de marketing digital e tecnologia para o seu negócio
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {produtos.map((produto, index) => {
              const Icon = produto.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-2xl p-8 hover:shadow-2xl transition-all duration-300 border border-[#e5e5e5] hover:scale-105 group"
                >
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${produto.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <Icon className="text-white" size={32} />
                  </div>
                  <h3 className="text-2xl text-[#333333] mb-3 font-bold">{produto.title}</h3>
                  <p className="text-[#666666] mb-4">{produto.description}</p>
                  <button
                    onClick={() => navigate('/#servicos')}
                    className="flex items-center gap-2 text-[#D72638] font-semibold hover:gap-3 transition-all"
                  >
                    Saiba Mais <ArrowRight size={20} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* CTA Banner Produtos */}
          <div className="mt-12 bg-gradient-to-r from-[#D72638] to-[#b91e2d] rounded-2xl p-12 text-center">
            <h3 className="text-3xl text-white mb-4 font-bold">
              Quer acelerar seus resultados?
            </h3>
            <p className="text-xl text-white/90 mb-6">
              Agende uma consultoria gratuita com nossos especialistas
            </p>
            <button
              onClick={() => navigate('/#contato')}
              className="bg-white text-[#D72638] px-8 py-4 rounded-lg font-bold text-lg hover:scale-105 transition-transform inline-flex items-center gap-2"
            >
              Agendar Consultoria Gratuita
              <ArrowRight size={24} />
            </button>
          </div>
        </div>
      </section>

      {/* Próximos Eventos */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-[#D72638]/10 text-[#D72638] px-6 py-2 rounded-full mb-4">
              <Calendar size={20} />
              <span className="font-semibold">VAGAS LIMITADAS</span>
            </div>
            <h2 className="text-4xl text-[#333333] mb-4 font-bold">
              Participe dos Nossos Próximos Eventos
            </h2>
            <p className="text-xl text-[#666666]">
              Workshops e masterclasses 100% gratuitos sobre marketing digital
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {eventos.map((evento, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-[#F5F5F5] to-white rounded-2xl p-8 border-2 border-[#e5e5e5] hover:border-[#D72638] transition-all hover:shadow-xl"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#D72638]/10 flex items-center justify-center">
                    <Calendar className="text-[#D72638]" size={24} />
                  </div>
                  <span className="text-sm text-[#D72638] font-semibold bg-[#D72638]/10 px-3 py-1 rounded-full">
                    {evento.spots}
                  </span>
                </div>
                <h3 className="text-xl text-[#333333] mb-3 font-bold">{evento.title}</h3>
                <div className="space-y-2 text-[#666666] mb-6">
                  <p className="flex items-center gap-2">
                    <span>📅</span> {evento.date}
                  </p>
                  <p className="flex items-center gap-2">
                    <span>⏰</span> {evento.time}
                  </p>
                  <p className="flex items-center gap-2">
                    <span>🎥</span> {evento.format}
                  </p>
                </div>
                <button
                  onClick={() => navigate('/#contato')}
                  className="w-full bg-[#D72638] text-white py-3 rounded-lg font-semibold hover:bg-[#b91e2d] transition-colors"
                >
                  Garantir Minha Vaga
                </button>
              </div>
            ))}
          </div>

          {/* Academy Banner */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-12 text-center text-white">
            <BookOpen className="mx-auto mb-6" size={64} />
            <h3 className="text-3xl mb-4 font-bold">Mercatta Academy</h3>
            <p className="text-xl mb-6 opacity-90">
              Acesso a mais de 80 aulas de Marketing Digital, Tráfego Pago e Inteligência Artificial
            </p>
            <button
              onClick={() => navigate('/#academy')}
              className="bg-white text-green-600 px-8 py-4 rounded-lg font-bold text-lg hover:scale-105 transition-transform inline-flex items-center gap-2"
            >
              Conhecer a Academy
              <Play size={24} />
            </button>
          </div>
        </div>
      </section>

      {/* Clientes que Confiam */}
      <section className="py-20 px-4 bg-[#F5F5F5]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-[#D72638]/10 text-[#D72638] px-6 py-2 rounded-full mb-4">
              <Award size={20} />
              <span className="font-semibold">16+ ANOS DE MERCADO</span>
            </div>
            <h2 className="text-4xl text-[#333333] mb-4 font-bold">
              Empresas que Confiam na Mercatta
            </h2>
            <p className="text-xl text-[#666666]">
              Mais de 500+ empresas já transformaram seus resultados com nossas soluções
            </p>
          </div>

          {/* Grid de Logos */}
          <div className="grid grid-cols-3 md:grid-cols-5 gap-8 mb-12">
            {clientes.map((cliente, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 flex items-center justify-center border border-[#e5e5e5] hover:shadow-lg transition-shadow h-24"
              >
                <p className="text-[#333333] font-bold text-center text-sm md:text-base">
                  {cliente}
                </p>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <div className="bg-white rounded-xl p-6 text-center border border-[#e5e5e5]">
              <p className="text-4xl text-[#D72638] mb-2 font-bold">500+</p>
              <p className="text-[#666666]">Clientes Atendidos</p>
            </div>
            <div className="bg-white rounded-xl p-6 text-center border border-[#e5e5e5]">
              <p className="text-4xl text-[#D72638] mb-2 font-bold">16+</p>
              <p className="text-[#666666]">Anos de Experiência</p>
            </div>
            <div className="bg-white rounded-xl p-6 text-center border border-[#e5e5e5]">
              <p className="text-4xl text-[#D72638] mb-2 font-bold">80+</p>
              <p className="text-[#666666]">Aulas na Academy</p>
            </div>
            <div className="bg-white rounded-xl p-6 text-center border border-[#e5e5e5]">
              <p className="text-4xl text-[#D72638] mb-2 font-bold">Google</p>
              <p className="text-[#666666]">Partner Certificado</p>
            </div>
          </div>

          {/* Podcast Banner */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-12 text-center text-white">
            <Mic className="mx-auto mb-6" size={64} />
            <h3 className="text-3xl mb-4 font-bold">Podcast Exponencial</h3>
            <p className="text-xl mb-6 opacity-90">
              Ouça nossos episódios sobre marketing, empreendedorismo e inovação
            </p>
            <button
              onClick={() => navigate('/blog?category=podcast')}
              className="bg-white text-orange-600 px-8 py-4 rounded-lg font-bold text-lg hover:scale-105 transition-transform inline-flex items-center gap-2"
            >
              Ouvir Podcast
              <Play size={24} />
            </button>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#1a1a1a] to-[#000000] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl mb-6 font-bold">
            Vamos Acelerar Seus Resultados?
          </h2>
          <p className="text-xl text-[#cccccc] mb-8">
            Enquanto aguarda nosso contato, explore nossos conteúdos, participe dos eventos e conheça todos os nossos produtos. Estamos prontos para transformar seu negócio!
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center justify-center gap-2 bg-[#D72638] text-white px-8 py-4 rounded-lg hover:bg-[#b91e2d] transition-all hover:scale-105 font-bold"
            >
              <Home size={20} />
              Voltar à Home
            </button>
            
            <button
              onClick={() => navigate('/blog')}
              className="inline-flex items-center justify-center gap-2 bg-white/10 text-white px-8 py-4 rounded-lg hover:bg-white/20 transition-all border border-white/20 font-bold"
            >
              <BookOpen size={20} />
              Explorar Blog
            </button>
          </div>

          {/* Social Links */}
          <div className="pt-8 border-t border-white/10">
            <p className="text-[#999999] mb-4">Conecte-se com a gente:</p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="https://www.instagram.com/mercattatech"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#cccccc] hover:text-[#D72638] transition-colors"
              >
                Instagram
              </a>
              <span className="text-[#666666]">•</span>
              <a
                href="https://www.linkedin.com/company/mercatta"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#cccccc] hover:text-[#D72638] transition-colors"
              >
                LinkedIn
              </a>
              <span className="text-[#666666]">•</span>
              <a
                href="https://wa.me/5511999999999"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#cccccc] hover:text-[#D72638] transition-colors"
              >
                WhatsApp
              </a>
              <span className="text-[#666666]">•</span>
              <a
                href="mailto:contato@grupomercatta.com.br"
                className="text-[#cccccc] hover:text-[#D72638] transition-colors"
              >
                Email
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}