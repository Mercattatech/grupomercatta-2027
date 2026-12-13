import { MapPin, Phone, Mail, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import logoCompleto from 'figma:asset/4011750ccf1ba10fe7c8d8bdd0e64652232fa102.png';

export function Footer() {
  return (
    <footer id="contato" className="bg-[#333333] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-16 grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div>
            <div className="mb-6 bg-white rounded-lg p-3 inline-block">
              <img
                src={logoCompleto}
                alt="Grupo Mercatta"
                className="h-10 w-auto"
              />
            </div>
            <p className="text-white/80 mb-6">
              Transformando negócios através do marketing digital há mais de 17 anos.
            </p>
            <div className="flex gap-4">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#D72638] transition-colors"
              >
                <Facebook size={20} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#D72638] transition-colors"
              >
                <Instagram size={20} />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#D72638] transition-colors"
              >
                <Linkedin size={20} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#D72638] transition-colors"
              >
                <Youtube size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white mb-6">Links Rápidos</h4>
            <ul className="space-y-3">
              <li>
                <a href="#sobre" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Sobre nós
                </a>
              </li>
              <li>
                <a href="#servicos" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Nossos Serviços
                </a>
              </li>
              <li>
                <a href="#academy" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Mercatta Academy
                </a>
              </li>
              <li>
                <a href="#podcast" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Podcast
                </a>
              </li>
              <li>
                <a href="#carreiras" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Trabalhe Conosco
                </a>
              </li>
              <li>
                <a href="#blog" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Blog
                </a>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white mb-6">Serviços</h4>
            <ul className="space-y-3">
              <li>
                <a href="#servicos" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Google Ads
                </a>
              </li>
              <li>
                <a href="#servicos" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Facebook & Instagram Ads
                </a>
              </li>
              <li>
                <a href="#servicos" className="text-white/80 hover:text-[#D72638] transition-colors">
                  SEO
                </a>
              </li>
              <li>
                <a href="#servicos" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Criação de Sites
                </a>
              </li>
              <li>
                <a href="#servicos" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Automação & IA
                </a>
              </li>
              <li>
                <a href="#servicos" className="text-white/80 hover:text-[#D72638] transition-colors">
                  Branding
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white mb-6">Contato</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="text-[#D72638] flex-shrink-0 mt-1" size={20} />
                <span className="text-white/80">
                  Rua Henrique Arouche de Toledo, 1-23<br />
                  Jardim América<br />
                  Bauru - SP
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="text-[#D72638] flex-shrink-0 mt-1" size={20} />
                <a href="tel:+551433333333" className="text-white/80 hover:text-[#D72638] transition-colors">
                  (14) 3333-3333
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="text-[#D72638] flex-shrink-0 mt-1" size={20} />
                <a href="mailto:contato@grupomercatta.com.br" className="text-white/80 hover:text-[#D72638] transition-colors">
                  contato@grupomercatta.com.br
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="py-12 border-t border-white/10">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-white mb-4">Receba conteúdos exclusivos</h3>
            <p className="text-white/80 mb-6">
              Inscreva-se na nossa newsletter e receba dicas, estratégias e novidades sobre marketing digital.
            </p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Seu melhor e-mail"
                className="flex-1 px-6 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
              />
              <button
                type="submit"
                className="px-8 py-3 bg-[#D72638] text-white rounded-lg hover:bg-[#B71C1C] transition-colors whitespace-nowrap"
              >
                Inscrever-se
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="py-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/60">
              © 2025 Grupo Mercatta. Todos os direitos reservados.
            </p>
            <div className="flex gap-6">
              <a href="#privacidade" className="text-white/60 hover:text-[#D72638] transition-colors">
                Política de Privacidade
              </a>
              <a href="#termos" className="text-white/60 hover:text-[#D72638] transition-colors">
                Termos de Uso
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
