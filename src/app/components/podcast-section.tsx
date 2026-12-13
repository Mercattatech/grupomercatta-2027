import { Mic, Play, Headphones } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { PageHero } from './page-hero';

export function PodcastSection() {
  const episodes = [
    {
      title: 'Como escalar seu negócio com tráfego pago',
      duration: '42 min',
      description: 'Estratégias práticas para aumentar seu faturamento usando Google Ads e Facebook Ads.'
    },
    {
      title: 'Inbound Marketing: Gerando leads qualificados',
      duration: '38 min',
      description: 'Aprenda a criar uma máquina de geração de leads qualificados para seu negócio.'
    },
    {
      title: 'SEO em 2025: O que realmente funciona',
      duration: '45 min',
      description: 'Descubra as táticas de SEO que estão gerando resultados reais no mercado atual.'
    }
  ];

  return (
    <section id="podcast">
      {/* Hero */}
      <PageHero
        badge="PODCAST EXPONENCIAL"
        title="Conhecimento que transforma negócios."
        description="Toda semana, conteúdos exclusivos sobre marketing digital, empreendedorismo e estratégias que realmente funcionam no mercado. Mais de 100 episódios com especialistas e cases de sucesso."
        backgroundImage="https://images.unsplash.com/photo-1668606143662-610cd0ae4345?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb2RjYXN0JTIwc3R1ZGlvJTIwcmVjb3JkaW5nfGVufDF8fHx8MTc2MjQxNTAzOHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
        primaryCta={{ text: 'Ouça agora', href: '#podcast-listen' }}
        secondaryCta={{ text: 'Ver todos os episódios', href: '#podcast-episodes' }}
      />

      {/* Content */}
      <div className="bg-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div>
            <div className="text-[#D72638] mb-4">PODCAST EXPONENCIAL</div>
            <h2 className="text-[#333333] mb-6">
              Conhecimento de marketing que transforma negócios
            </h2>
            <p className="text-[#666666] mb-8">
              Toda semana, conteúdos exclusivos sobre marketing digital, empreendedorismo e 
              estratégias que realmente funcionam no mercado brasileiro.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mb-8 pb-8 border-b border-[#e5e5e5]">
              <div>
                <div className="text-[#D72638] mb-2">
                  <Headphones size={32} />
                </div>
                <div className="text-[#333333]">50k+</div>
                <div className="text-[#999999]">Ouvintes</div>
              </div>
              <div>
                <div className="text-[#D72638] mb-2">
                  <Mic size={32} />
                </div>
                <div className="text-[#333333]">100+</div>
                <div className="text-[#999999]">Episódios</div>
              </div>
              <div>
                <div className="text-[#D72638] mb-2">★★★★★</div>
                <div className="text-[#333333]">4.9/5</div>
                <div className="text-[#999999]">Avaliação</div>
              </div>
            </div>

            {/* Recent Episodes */}
            <div className="space-y-4 mb-8">
              <h3 className="text-[#333333]">Episódios Recentes</h3>
              {episodes.map((episode, index) => (
                <div key={index} className="flex items-start gap-4 p-4 bg-[#F5F5F5] rounded-lg hover:bg-[#D72638]/5 transition-colors cursor-pointer">
                  <div className="w-12 h-12 bg-[#D72638] rounded-full flex items-center justify-center flex-shrink-0">
                    <Play className="text-white" size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[#333333] mb-1">{episode.title}</h4>
                    <p className="text-[#666666] mb-2">{episode.description}</p>
                    <div className="text-[#999999]">{episode.duration}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <a
              href="https://open.spotify.com/show/4UJK4iIppBwKZHrTt9I9kh?si=e3543d1f99694703"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center bg-[#D72638] text-white px-8 py-4 rounded-lg hover:bg-[#B71C1C] transition-colors"
            >
              Ouça todos os episódios
            </a>
          </div>

          {/* Right Image */}
          <div className="relative">
            <div className="aspect-square rounded-2xl overflow-hidden shadow-xl">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1627667050609-d4ba6483a368?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb2RjYXN0JTIwcmVjb3JkaW5nJTIwc3R1ZGlvfGVufDF8fHx8MTc2MjM4NjMxOHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Podcast Exponencial"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Floating Badge */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-white px-6 py-4 rounded-xl shadow-xl border border-[#e5e5e5] hidden lg:block whitespace-nowrap">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-[#D72638] rounded-full animate-pulse"></div>
                <span className="text-[#333333]">Novo episódio toda semana</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}