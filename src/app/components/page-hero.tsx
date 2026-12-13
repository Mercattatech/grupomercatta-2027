import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  description: string;
  backgroundImage: string;
  primaryCta?: {
    text: string;
    href: string;
  };
  badge?: string;
}

export function PageHero({
  title,
  subtitle,
  description,
  backgroundImage,
  primaryCta,
  badge
}: PageHeroProps) {
  return (
    <section className="relative h-[600px] lg:h-[700px] flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0">
        <ImageWithFallback
          src={backgroundImage}
          alt={title}
          className="w-full h-full object-cover"
        />
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/60"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {badge && (
          <div className="inline-block bg-[#D72638] text-white px-6 py-2 rounded-full mb-6">
            {badge}
          </div>
        )}
        
        {subtitle && (
          <div className="text-white/90 mb-4 tracking-wide">
            {subtitle}
          </div>
        )}
        
        <h1 className="text-white mb-6 text-[36px] font-bold">
          {title}
        </h1>
        
        <p className="text-white/90 max-w-3xl mx-auto mb-8 text-[20px]">
          {description}
        </p>

        {/* CTAs */}
        {primaryCta && (
          <a
            href="https://open.spotify.com/show/4UJK4iIppBwKZHrTt9I9kh?si=e3543d1f99694703"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center bg-[#D72638] text-white px-8 py-4 rounded-lg hover:bg-[#B71C1C] transition-colors shadow-xl hover:shadow-2xl"
          >
            {primaryCta.text}
            <ArrowRight className="ml-2" size={20} />
          </a>
        )}
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
    </section>
  );
}