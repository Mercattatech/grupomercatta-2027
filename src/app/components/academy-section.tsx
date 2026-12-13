import { GraduationCap, Users, Clock, Award } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { PageHero } from './page-hero';

export function AcademySection() {
  return (
    <section id="academy">
      {/* Hero */}
      <PageHero
        badge="MERCATTA ACADEMY"
        title="Aprenda marketing digital com quem realmente faz acontecer."
        description="Mais de 80 aulas práticas, ferramentas exclusivas e suporte especializado. Transforme seu conhecimento em resultados reais para o seu negócio."
        backgroundImage="https://images.unsplash.com/photo-1565688695721-2b6f5a880a15?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvbmxpbmUlMjBlZHVjYXRpb24lMjBsZWFybmluZ3xlbnwxfHx8fDE3NjIzOTkxNDF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
        primaryCta={{ text: 'Comece grátis por 7 dias', href: '#academy-trial' }}
        secondaryCta={{ text: 'Conheça os cursos', href: '#academy-courses' }}
      />

      {/* Content */}
      <div className="bg-[#F5F5F5] py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Image */}
          <div className="relative order-2 lg:order-1">
            <div className="aspect-square lg:aspect-auto lg:h-[500px] rounded-2xl overflow-hidden shadow-xl">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1758874573138-f3dd1ed25c7e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvbmxpbmUlMjBlZHVjYXRpb24lMjBzdHVkZW50fGVufDF8fHx8MTc2MjQ0MzIwOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Mercatta Academy"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Floating Stats */}
            <div className="absolute -top-6 -right-6 bg-white p-6 rounded-xl shadow-xl border border-[#e5e5e5] hidden lg:block">
              <div className="text-[#D72638] mb-2">80+ Aulas</div>
              <div className="text-[#666666]">Conteúdo atualizado</div>
            </div>
          </div>

          {/* Right Content */}
          <div className="order-1 lg:order-2">
            <div className="text-[#D72638] mb-4">MERCATTA ACADEMY</div>
            <h2 className="text-[#333333] mb-6">
              Escola para Empreendedores que querem resultados reais
            </h2>
            <p className="text-[#666666] mb-8">
              Aprenda marketing digital com quem realmente faz acontecer. Mais de 80 aulas práticas, 
              ferramentas exclusivas e suporte especializado para transformar seu negócio.
            </p>

            {/* Features */}
            <div className="space-y-6 mb-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#D72638]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <GraduationCap className="text-[#D72638]" size={24} />
                </div>
                <div>
                  <h4 className="text-[#333333] mb-2">Mais de 80 Aulas Práticas</h4>
                  <p className="text-[#666666]">
                    Conteúdo completo desde o básico até estratégias avançadas de marketing digital.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#D72638]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="text-[#D72638]" size={24} />
                </div>
                <div>
                  <h4 className="text-[#333333] mb-2">7 Dias Grátis</h4>
                  <p className="text-[#666666]">
                    Teste a plataforma sem compromisso e veja na prática a qualidade do conteúdo.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#D72638]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="text-[#D72638]" size={24} />
                </div>
                <div>
                  <h4 className="text-[#333333] mb-2">Suporte Especializado</h4>
                  <p className="text-[#666666]">
                    Tire suas dúvidas diretamente com especialistas que trabalham no mercado.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#D72638]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Award className="text-[#D72638]" size={24} />
                </div>
                <div>
                  <h4 className="text-[#333333] mb-2">Certificado de Conclusão</h4>
                  <p className="text-[#666666]">
                    Reconhecimento oficial ao concluir os módulos e aplicar os conhecimentos.
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="https://mercattaacademy.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center border-2 border-[#D72638] text-[#D72638] px-8 py-4 rounded-lg hover:bg-[#D72638] hover:text-white transition-colors"
              >
                Comece grátis por 7 dias
              </a>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}