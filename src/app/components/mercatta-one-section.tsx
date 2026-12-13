import { Zap, BarChart3, Workflow, Shield, Smartphone, Globe } from 'lucide-react';
import { PageHero } from './page-hero';

export function MercattaOneSection() {
  const features = [
    {
      icon: BarChart3,
      title: 'Dashboard Integrado',
      description: 'Visualize todos os seus dados de marketing em um único lugar. Métricas em tempo real de todas as suas campanhas.'
    },
    {
      icon: Workflow,
      title: 'Automação Inteligente',
      description: 'Automatize processos repetitivos e foque no que realmente importa: estratégia e crescimento.'
    },
    {
      icon: Shield,
      title: 'Segurança de Dados',
      description: 'Seus dados protegidos com a mais alta tecnologia de segurança e compliance LGPD.'
    },
    {
      icon: Smartphone,
      title: 'Multiplataforma',
      description: 'Acesse de qualquer lugar, em qualquer dispositivo. App mobile e desktop sincronizados.'
    },
    {
      icon: Globe,
      title: 'Integrações Nativas',
      description: 'Conecte com Google Ads, Facebook, Instagram, Analytics e muito mais com um clique.'
    },
    {
      icon: Zap,
      title: 'Performance Otimizada',
      description: 'Plataforma rápida e eficiente, construída para escalar junto com o seu negócio.'
    }
  ];

  return (
    <section id="mercatta-one">
      {/* Hero */}
      <PageHero
        badge="MERCATTA ONE"
        title="A agência completa de Marketing, automação e vendas por tras das grandes empresas"
        description="Centralize, automatize e otimize todas as suas ações de marketing em uma única plataforma inteligente. Economize tempo, reduza custos e maximize resultados."
        backgroundImage="https://images.unsplash.com/photo-1759752394755-1241472b589d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb2Z0d2FyZSUyMHRlY2hub2xvZ3klMjBkYXNoYm9hcmR8ZW58MXx8fHwxNzYyNDQ1MTAyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
        primaryCta={{ text: 'Solicitar demonstração', href: '#contato' }}
        secondaryCta={{ text: 'Ver planos', href: '#mercatta-one-pricing' }}
      />

      {/* Content */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Introduction */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-[#333333] mb-6">
              Tudo que você precisa em uma única plataforma
            </h2>
            <p className="text-[#666666]">
              O Mercatta One foi desenvolvido para empresas que querem profissionalizar 
              sua gestão de marketing digital sem complicação. Interface intuitiva, recursos 
              poderosos e suporte especializado.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-gradient-to-br from-white to-[#F5F5F5] p-8 rounded-xl border border-[#e5e5e5] hover:border-[#D72638] hover:shadow-xl transition-all group"
              >
                <div className="w-16 h-16 bg-[#D72638]/10 rounded-lg flex items-center justify-center mb-6 group-hover:bg-[#D72638] group-hover:scale-110 transition-all">
                  <feature.icon className="text-[#D72638] group-hover:text-white" size={32} />
                </div>
                <h3 className="text-[#333333] mb-3">
                  {feature.title}
                </h3>
                <p className="text-[#666666]">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* Key Benefits */}
          <div className="bg-gradient-to-br from-[#D72638] to-[#B71C1C] rounded-2xl p-8 lg:p-12 text-white">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-white mb-6">
                  Por que escolher o Mercatta One?
                </h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-white">✓</span>
                    </div>
                    <div>
                      <div className="text-white mb-1">Economia de até 70% do tempo</div>
                      <div className="text-white/80">Automatize tarefas repetitivas e foque em estratégia</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-white">✓</span>
                    </div>
                    <div>
                      <div className="text-white mb-1">ROI médio de 300%</div>
                      <div className="text-white/80">Clientes reportam aumento significativo em conversões</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-white">✓</span>
                    </div>
                    <div>
                      <div className="text-white mb-1">Suporte especializado incluso</div>
                      <div className="text-white/80">Time dedicado para te ajudar a extrair o máximo da plataforma</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20">
                <div className="text-center">
                  <div className="text-white/90 mb-2">A partir de</div>
                  <div className="text-white mb-4">R$ 497/mês</div>
                  <div className="text-white/80 mb-6">
                    Teste grátis por 14 dias. Sem cartão de crédito.
                  </div>
                  <a
                    href="#contato"
                    className="inline-block w-full bg-white text-[#D72638] px-8 py-4 rounded-lg hover:bg-white/90 transition-colors text-center"
                  >
                    Começar teste grátis
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}