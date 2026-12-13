import { CheckCircle, ArrowLeft, Home } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

export function ThankYouPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { name?: string; service?: string } | null;

  useEffect(() => {
    // Scroll to top on mount
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a1a] to-[#000000] flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        {/* Success Icon */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-[#D72638] blur-3xl opacity-30 animate-pulse"></div>
            <CheckCircle className="relative text-[#D72638]" size={120} strokeWidth={1.5} />
          </div>
        </div>

        {/* Main Message */}
        <div className="mb-8">
          <h1 className="text-5xl text-white mb-4">
            Obrigado{state?.name ? `, ${state.name}` : ''}! 🎉
          </h1>
          <p className="text-2xl text-[#cccccc] mb-6">
            Sua solicitação foi recebida com sucesso
          </p>
          <div className="w-24 h-1 bg-[#D72638] mx-auto rounded-full"></div>
        </div>

        {/* Details */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 mb-8">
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
              <span className="text-[#D72638]">✓</span>
              Nossa equipe comercial entrará em contato em até 24 horas
            </p>
            <p className="flex items-center justify-center gap-2">
              <span className="text-[#D72638]">✓</span>
              Você receberá uma análise personalizada para o seu negócio
            </p>
            <p className="flex items-center justify-center gap-2">
              <span className="text-[#D72638]">✓</span>
              Prepare-se para acelerar seus resultados com a Mercatta
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center gap-2 bg-[#D72638] text-white px-8 py-4 rounded-lg hover:bg-[#b91e2d] transition-all hover:scale-105"
          >
            <Home size={20} />
            Voltar à Home
          </button>
          
          <button
            onClick={() => navigate('/blog')}
            className="inline-flex items-center justify-center gap-2 bg-white/10 text-white px-8 py-4 rounded-lg hover:bg-white/20 transition-all border border-white/20"
          >
            <ArrowLeft size={20} />
            Ver Blog
          </button>
        </div>

        {/* Social Proof */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <p className="text-[#999999] mb-4">Enquanto isso, conecte-se com a gente:</p>
          <div className="flex justify-center gap-4">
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
          </div>
        </div>
      </div>
    </div>
  );
}
