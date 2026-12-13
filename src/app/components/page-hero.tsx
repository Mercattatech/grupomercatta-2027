import { CheckCircle, Play, ArrowRight, Sparkles } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import '../../styles/phone-input.css';
import { X } from 'lucide-react';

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
  showContactForm?: boolean;
}

export function PageHero({
  title,
  subtitle,
  description,
  backgroundImage,
  primaryCta,
  badge,
  showContactForm = false
}: PageHeroProps) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    empresa: '',
    cargo: '',
    site: '',
    cnpj: '',
    expectativa: '',
    telefone: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch('https://n8nwebhook.mercattatech.com.br/webhook/Site-Mercatta', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          tipo: 'Contato Hero',
          data: new Date().toISOString()
        })
      });

      if (response.ok) {
        setSuccess(true);
        
        // Redirecionar para página de obrigado após 1.5 segundos
        setTimeout(() => {
          navigate('/obrigado');
        }, 1500);
      } else {
        throw new Error('Erro ao enviar formulário');
      }
    } catch (err) {
      console.error('Erro ao enviar formulário:', err);
      setError('Erro ao enviar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const formatCNPJ = (value: string) => {
    // Remove tudo que não é dígito
    const cleaned = value.replace(/\D/g, '');
    
    // Aplica a máscara 00.000.000/0000-00
    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 5) return `${cleaned.slice(0, 2)}.${cleaned.slice(2)}`;
    if (cleaned.length <= 8) return `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5)}`;
    if (cleaned.length <= 12) return `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5, 8)}/${cleaned.slice(8)}`;
    return `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5, 8)}/${cleaned.slice(8, 12)}-${cleaned.slice(12, 14)}`;
  };

  const handleCNPJChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCNPJ(e.target.value);
    setFormData({ ...formData, cnpj: formatted });
  };

  if (showContactForm) {
    return (
      <section className="relative min-h-[700px] lg:min-h-[800px] flex items-center justify-center overflow-hidden py-20">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0">
          <ImageWithFallback
            src={backgroundImage}
            alt={title}
            className="w-full h-full object-cover"
          />
          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Text */}
            <div className="text-white">
              {badge && (
                <div className="inline-block bg-[#D72638] text-white px-6 py-2 rounded-full mb-6">
                  {badge}
                </div>
              )}
              
              {subtitle && (
                <div className="text-white/90 mb-4 tracking-wide text-sm uppercase">
                  {subtitle}
                </div>
              )}
              
              <h1 className="text-white mb-6 text-[42px] lg:text-[52px] font-bold leading-tight">
                Transformamos seu marketing em um sistema previsível de geração de clientes.
              </h1>
              
              <p className="text-white/90 mb-8 text-[18px] lg:text-[20px] leading-relaxed">
                {description}
              </p>

              {primaryCta && (
                null
              )}
            </div>

            {/* Right Side - Contact Form */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 lg:p-10">
              <div className="mb-6">
                <h3 className="text-[#333333] text-2xl mb-2">Fale com nossos especialistas</h3>
                <p className="text-[#666666] text-sm">Preencha o formulário e entraremos em contato</p>
              </div>

              {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-600 text-sm">✓ Mensagem enviada com sucesso! Entraremos em contato em breve.</p>
                </div>
              )}

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="nome" className="block text-[#333333] text-sm mb-2">
                    Nome completo *
                  </label>
                  <input
                    id="nome"
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    placeholder="Digite seu nome"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-[#333333] text-sm mb-2">
                    Email *
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    placeholder="Digite seu email"
                  />
                </div>

                <div>
                  <label htmlFor="empresa" className="block text-[#333333] text-sm mb-2">
                    Empresa *
                  </label>
                  <input
                    id="empresa"
                    type="text"
                    required
                    value={formData.empresa}
                    onChange={(e) => setFormData({ ...formData, empresa: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    placeholder="Nome da empresa"
                  />
                </div>

                <div>
                  <label htmlFor="cargo" className="block text-[#333333] text-sm mb-2">
                    Cargo *
                  </label>
                  <input
                    id="cargo"
                    type="text"
                    required
                    value={formData.cargo}
                    onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    placeholder="Seu cargo na empresa"
                  />
                </div>

                <div>
                  <label htmlFor="telefone" className="block text-[#333333] text-sm mb-2">
                    WhatsApp *
                  </label>
                  <PhoneInput
                    international
                    defaultCountry="BR"
                    value={formData.telefone}
                    onChange={(value) => setFormData({ ...formData, telefone: value || '' })}
                    placeholder="(11) 99999-9999"
                    className="phone-input-wrapper"
                  />
                </div>

                <div>
                  <label htmlFor="site" className="block text-[#333333] text-sm mb-2">
                    Site da empresa
                  </label>
                  <input
                    id="site"
                    type="text"
                    value={formData.site}
                    onChange={(e) => setFormData({ ...formData, site: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    placeholder="www.suaempresa.com.br"
                  />
                </div>

                <div>
                  <label htmlFor="cnpj" className="block text-[#333333] text-sm mb-2">
                    CNPJ *
                  </label>
                  <input
                    id="cnpj"
                    type="text"
                    required
                    value={formData.cnpj}
                    onChange={handleCNPJChange}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    placeholder="00.000.000/0000-00"
                  />
                </div>

                <div>
                  <label htmlFor="expectativa" className="block text-[#333333] text-sm mb-2">
                    Qual a sua expectativa com uma agência?
                  </label>
                  <textarea
                    id="expectativa"
                    value={formData.expectativa}
                    onChange={(e) => setFormData({ ...formData, expectativa: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333] resize-none"
                    placeholder="Conte-nos suas expectativas..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#D72638] text-white py-4 rounded-lg hover:bg-[#B71C1C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg"
                >
                  {loading ? 'Enviando...' : 'Enviar mensagem'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
      </section>
    );
  }

  // Default hero without form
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
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center bg-[#D72638] text-white px-8 py-4 rounded-lg hover:bg-[#B71C1C] transition-colors shadow-xl hover:shadow-2xl"
          >
            {primaryCta.text}
            <ArrowRight className="ml-2" size={20} />
          </button>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="relative w-full max-w-6xl h-[85vh] bg-white rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 z-10 bg-white/90 hover:bg-white text-[#333333] rounded-full p-2 shadow-lg transition-all hover:scale-110"
              aria-label="Fechar modal"
            >
              <X size={24} />
            </button>

            {/* Iframe */}
            <iframe
              src="https://gmlink.mercatta.com.br/mercatta"
              className="w-full h-full border-0"
              title="Mercatta"
            />
          </div>
        </div>
      )}

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
    </section>
  );
}