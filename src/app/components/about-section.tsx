import { Target, Eye, Heart } from 'lucide-react';
import { PageHero } from './page-hero';

export function AboutSection() {
  return (
    <section id="sobre">
      {/* Hero */}
      <PageHero
        badge="GRUPO MERCATTA"
        subtitle="SOBRE NÓS"
        title="A agência completa de Marketing, automação e vendas por tras das grandes empresas"
        description="Somos mais que uma agência. Somos um ecossistema completo de marketing digital, tecnologia e educação comprometido com o crescimento sustentável dos nossos clientes."
        backgroundImage="https://images.unsplash.com/photo-1758518731706-be5d5230e5a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjB0ZWFtJTIwbWVldGluZ3xlbnwxfHx8fDE3NjIzNzM3ODZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
        primaryCta={{ text: 'Conheça nossa história', href: '#historia' }}
        secondaryCta={{ text: 'Fale com a gente', href: '#contato' }}
      />

      {/* Content */}
      <div className="bg-[#F5F5F5] py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-[#D72638] mb-4">SOBRE O GRUPO MERCATTA</div>
          <h2 className="text-[#333333] mb-6">
            Mais de 17 anos ajudando empresas a crescer
          </h2>
          <p className="text-[#666666]">
            Somos um ecossistema completo de marketing digital, tráfego pago, inbound marketing e educação. 
            Nossa missão é transformar negócios através de estratégias data-driven e educação de alta qualidade.
          </p>
        </div>

        {/* Values Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-8 rounded-xl shadow-sm">
            <div className="w-16 h-16 bg-[#D72638]/10 rounded-lg flex items-center justify-center mb-6">
              <Target className="text-[#D72638]" size={32} />
            </div>
            <h3 className="text-[#333333] mb-4">Missão</h3>
            <p className="text-[#666666]">
              Impulsionar o crescimento de empresas através de estratégias de marketing digital 
              orientadas por dados e resultados mensuráveis.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm">
            <div className="w-16 h-16 bg-[#D72638]/10 rounded-lg flex items-center justify-center mb-6">
              <Eye className="text-[#D72638]" size={32} />
            </div>
            <h3 className="text-[#333333] mb-4">Visão</h3>
            <p className="text-[#666666]">
              Ser referência nacional em marketing digital e educação, reconhecidos pela 
              excelência em resultados e pela formação de profissionais qualificados.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm">
            <div className="w-16 h-16 bg-[#D72638]/10 rounded-lg flex items-center justify-center mb-6">
              <Heart className="text-[#D72638]" size={32} />
            </div>
            <h3 className="text-[#333333] mb-4">Valores</h3>
            <p className="text-[#666666]">
              Transparência, inovação, foco em resultados, educação contínua e 
              comprometimento com o sucesso dos nossos clientes.
            </p>
          </div>
        </div>

        {/* Differentials */}
        <div className="bg-white p-8 lg:p-12 rounded-xl shadow-sm">
          <h3 className="text-[#333333] mb-8 text-center">Nossos Diferenciais</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-[#D72638] mb-2">✓</div>
              <div className="text-[#333333]">Google Partner</div>
              <div className="text-[#999999]">Única agência certificada em Bauru</div>
            </div>
            <div className="text-center">
              <div className="text-[#D72638] mb-2">✓</div>
              <div className="text-[#333333]">17+ Anos de Experiência</div>
              <div className="text-[#999999]">Expertise consolidada no mercado</div>
            </div>
            <div className="text-center">
              <div className="text-[#D72638] mb-2">✓</div>
              <div className="text-[#333333]">Metodologia Data-Driven</div>
              <div className="text-[#999999]">Decisões baseadas em dados</div>
            </div>
            <div className="text-center">
              <div className="text-[#D72638] mb-2">✓</div>
              <div className="text-[#333333]">Ecossistema Completo</div>
              <div className="text-[#999999]">Marketing, Automação, Tráfego, Aplicativos SAAS + Educação em um só lugar</div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}