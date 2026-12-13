import { Briefcase, Users, TrendingUp, Heart, MapPin, Clock } from 'lucide-react';
import { PageHero } from './page-hero';

export function CareersSection() {
  const benefits = [
    {
      icon: TrendingUp,
      title: 'Crescimento Profissional',
      description: 'Ambiente que valoriza o desenvolvimento contínuo e oferece oportunidades reais de crescimento.'
    },
    {
      icon: Users,
      title: 'Time Colaborativo',
      description: 'Trabalhe com profissionais apaixonados e experientes em marketing digital e tecnologia.'
    },
    {
      icon: Heart,
      title: 'Ambiente Flexível',
      description: 'Horários flexíveis e modelo híbrido de trabalho para equilibrar vida pessoal e profissional.'
    },
    {
      icon: Briefcase,
      title: 'Projetos Desafiadores',
      description: 'Trabalhe em projetos inovadores com clientes de diversos segmentos e portes.'
    }
  ];

  const openPositions = [
    {
      title: 'Especialista em Google Ads',
      department: 'Tráfego Pago',
      location: 'Bauru - SP',
      type: 'Tempo Integral'
    },
    {
      title: 'Analista de SEO',
      department: 'Inbound Marketing',
      location: 'Remoto',
      type: 'Tempo Integral'
    },
    {
      title: 'Designer Gráfico',
      department: 'Criação',
      location: 'Híbrido',
      type: 'Tempo Integral'
    }
  ];

  return (
    <section id="carreiras">
      {/* Hero */}
      <PageHero
        badge="TRABALHE CONOSCO"
        title="Faça parte do time que transforma negócios."
        description="Junte-se a uma equipe apaixonada por marketing digital, inovação e resultados. Estamos sempre em busca de talentos que querem fazer a diferença."
        backgroundImage="https://images.unsplash.com/photo-1758520144417-e1c432042dec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXJlZXIlMjBvcHBvcnR1bml0eSUyMG9mZmljZXxlbnwxfHx8fDE3NjI0NDQ0MTl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
        primaryCta={{ text: 'Ver vagas abertas', href: '#vagas' }}
        secondaryCta={{ text: 'Envie seu currículo', href: '#contato' }}
      />

      {/* Content */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Benefits */}
          <div className="mb-20">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-[#333333] mb-6">
                Por que trabalhar na Mercatta?
              </h2>
              <p className="text-[#666666]">
                Oferecemos um ambiente dinâmico, desafiador e repleto de oportunidades para quem quer crescer.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {benefits.map((benefit, index) => (
                <div 
                  key={index}
                  className="bg-[#F5F5F5] p-6 rounded-xl hover:shadow-lg transition-shadow"
                >
                  <div className="w-14 h-14 bg-[#D72638]/10 rounded-lg flex items-center justify-center mb-4">
                    <benefit.icon className="text-[#D72638]" size={28} />
                  </div>
                  <h3 className="text-[#333333] mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-[#666666]">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Open Positions */}
          <div>
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-[#333333] mb-6">
                Vagas abertas
              </h2>
              <p className="text-[#666666]">
                Confira nossas oportunidades disponíveis e candidate-se agora.
              </p>
            </div>

            <div className="space-y-4 max-w-4xl mx-auto">
              {openPositions.map((position, index) => (
                <div 
                  key={index}
                  className="bg-white border border-[#e5e5e5] p-6 rounded-xl hover:border-[#D72638] hover:shadow-lg transition-all group cursor-pointer"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <h3 className="text-[#333333] group-hover:text-[#D72638] transition-colors mb-2">
                        {position.title}
                      </h3>
                      <div className="flex flex-wrap gap-4 text-[#666666]">
                        <div className="flex items-center gap-2">
                          <Briefcase size={16} />
                          {position.department}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={16} />
                          {position.location}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock size={16} />
                          {position.type}
                        </div>
                      </div>
                    </div>
                    <button className="bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors whitespace-nowrap">
                      Candidatar-se
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* No position match */}
            <div className="mt-12 text-center bg-[#F5F5F5] p-8 rounded-xl max-w-2xl mx-auto">
              <h3 className="text-[#333333] mb-4">
                Não encontrou a vaga ideal?
              </h3>
              <p className="text-[#666666] mb-6">
                Envie seu currículo para nosso banco de talentos. Assim que surgir uma oportunidade que combine com seu perfil, entraremos em contato.
              </p>
              <a
                href="#contato"
                className="inline-flex items-center justify-center border-2 border-[#D72638] text-[#D72638] px-8 py-3 rounded-lg hover:bg-[#D72638] hover:text-white transition-colors"
              >
                Enviar currículo
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
