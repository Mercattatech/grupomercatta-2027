import { CheckCircle, ArrowRight } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function CtaSection() {
  const benefits = [
    'Análise completa da sua presença digital',
    'Identificação de oportunidades de crescimento',
    'Recomendações estratégicas personalizadas',
    'Estimativa de ROI para suas campanhas',
    'Benchmarking com seu mercado',
    'Relatório detalhado por e-mail'
  ];

  return (
    <section id="diagnostico" className="bg-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#F5F5F5] to-white rounded-2xl overflow-hidden border border-[#e5e5e5]">
          <div className="grid lg:grid-cols-2 gap-0">
            {/* Left Content */}
            <div className="p-12 lg:p-16">
              <div className="text-[#D72638] mb-4">DIAGNÓSTICO GRATUITO</div>
              <h2 className="text-[#333333] mb-6">
                Descubra o potencial do seu negócio digital
              </h2>
              <p className="text-[#666666] mb-8">
                Receba uma análise gratuita e completa da sua presença digital. Nossa equipe de 
                especialistas vai identificar oportunidades de crescimento e criar um plano estratégico 
                personalizado para o seu negócio.
              </p>

              {/* Benefits */}
              <div className="space-y-4 mb-10">
                <h3 className="text-[#333333]">O que você vai receber:</h3>
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle className="text-[#D72638] flex-shrink-0 mt-1" size={20} />
                    <span className="text-[#666666]">{benefit}</span>
                  </div>
                ))}
              </div>

              {/* Form */}
              <div className="bg-white p-8 rounded-xl shadow-sm border border-[#e5e5e5]">
                <form className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-[#333333] mb-2">
                      Nome completo
                    </label>
                    <input
                      type="text"
                      id="name"
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
                      placeholder="Seu nome"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-[#333333] mb-2">
                      E-mail corporativo
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
                      placeholder="seu@email.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-[#333333] mb-2">
                      Telefone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
                      placeholder="(00) 00000-0000"
                    />
                  </div>
                  <div>
                    <label htmlFor="website" className="block text-[#333333] mb-2">
                      Site ou Instagram (opcional)
                    </label>
                    <input
                      type="text"
                      id="website"
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
                      placeholder="www.seusite.com.br"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#D72638] text-white px-8 py-4 rounded-lg hover:bg-[#B71C1C] transition-colors flex items-center justify-center gap-2"
                  >
                    Receber diagnóstico gratuito
                    <ArrowRight size={20} />
                  </button>
                  <p className="text-[#999999] text-center">
                    Resposta em até 24 horas úteis
                  </p>
                </form>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative h-full min-h-[400px] lg:min-h-full">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1542744094-f77e9f7a10b8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwbWFya2V0aW5nJTIwd29ya3NwYWNlfGVufDF8fHx8MTc2MjQwNDM2M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Análise de marketing digital"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#D72638]/20 to-transparent"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
