import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import logoCompleto from 'figma:asset/4011750ccf1ba10fe7c8d8bdd0e64652232fa102.png';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-[#e5e5e5] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <a href="#" className="block">
              <img
                src={logoCompleto}
                alt="Grupo Mercatta"
                className="h-12 w-auto"
              />
            </a>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-6">
            <a href="/#mercatta-one" className="text-[#333333] hover:text-[#D72638] transition-colors">
              Mercatta One
            </a>
            <a href="/#eventos" className="text-[#333333] hover:text-[#D72638] transition-colors">
              Eventos
            </a>
            <a href="/#sobre" className="text-[#333333] hover:text-[#D72638] transition-colors">
              Sobre
            </a>
            <a href="/#servicos" className="text-[#333333] hover:text-[#D72638] transition-colors">
              Serviços
            </a>
            <a href="/#academy" className="text-[#333333] hover:text-[#D72638] transition-colors">
              Academy
            </a>
            <a href="/#podcast" className="text-[#333333] hover:text-[#D72638] transition-colors">
              Podcast
            </a>
            <a href="/#clientes" className="text-[#333333] hover:text-[#D72638] transition-colors">
              Clientes
            </a>
            <a href="/blog" className="text-[#333333] hover:text-[#D72638] transition-colors">
              Blog
            </a>
            <a href="/#carreiras" className="text-[#333333] hover:text-[#D72638] transition-colors">
              Carreiras
            </a>
            <a
              href="#contato"
              className="bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors"
            >
              Fale com a gente
            </a>
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-[#333333] hover:text-[#D72638] transition-colors"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden pb-6">
            <div className="flex flex-col space-y-4">
              <a
                href="#mercatta-one"
                className="text-[#333333] hover:text-[#D72638] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Mercatta One
              </a>
              <a
                href="#eventos"
                className="text-[#333333] hover:text-[#D72638] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Eventos
              </a>
              <a
                href="#sobre"
                className="text-[#333333] hover:text-[#D72638] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Sobre
              </a>
              <a
                href="#servicos"
                className="text-[#333333] hover:text-[#D72638] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Serviços
              </a>
              <a
                href="#academy"
                className="text-[#333333] hover:text-[#D72638] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Academy
              </a>
              <a
                href="#podcast"
                className="text-[#333333] hover:text-[#D72638] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Podcast
              </a>
              <a
                href="/#clientes"
                className="text-[#333333] hover:text-[#D72638] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Clientes
              </a>
              <a
                href="/blog"
                className="text-[#333333] hover:text-[#D72638] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Blog
              </a>
              <a
                href="#carreiras"
                className="text-[#333333] hover:text-[#D72638] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Carreiras
              </a>
              <a
                href="#contato"
                className="bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors text-center"
                onClick={() => setIsOpen(false)}
              >
                Fale com a gente
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}