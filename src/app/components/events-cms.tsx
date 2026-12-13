import { useState, useEffect } from 'react';
import { X, Plus, Save, Trash2, Eye, EyeOff, Wand2, Loader2, Settings } from 'lucide-react';
import { Event } from './events-list';
import { SettingsPanel } from './settings-panel';

interface EventsCMSProps {
  events: Event[];
  onSave: (events: Event[]) => void;
  isAdminPage?: boolean;
}

export function EventsCMS({ events, onSave, isAdminPage }: EventsCMSProps) {
  const [isOpen, setIsOpen] = useState(isAdminPage || false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [formData, setFormData] = useState<Partial<Event>>({
    title: '',
    date: '',
    time: '',
    location: '',
    description: '',
    imageUrl: '',
    checkoutUrl: '',
    category: 'workshop',
    price: ''
  });

  // Senha padrão (em produção, use autenticação real)
  const ADMIN_PASSWORD = 'mercatta2026';

  // Função de IA para gerar descrição do evento
  const generateEventDescription = async (title: string, category: string) => {
    if (!title.trim()) {
      alert('Por favor, digite um título para o evento primeiro.');
      return;
    }

    setIsGenerating(true);

    try {
      // Sistema inteligente de geração local (não precisa de API)
      const keywords = title.toLowerCase();
      let description = '';

      // Geração baseada em palavras-chave e contexto
      if (keywords.includes('google ads') || keywords.includes('tráfego pago')) {
        description = `Domine as estratégias avançadas de ${title} e transforme seus investimentos em resultados mensuráveis. Aprenda a criar campanhas de alta performance, otimizar lances, segmentação precisa e maximizar o ROI. Conteúdo 100% prático com cases reais e aplicação imediata para impulsionar suas vendas.`;
      } else if (keywords.includes('facebook') || keywords.includes('instagram') || keywords.includes('meta')) {
        description = `Transforme suas campanhas de ${title} em máquinas de conversão. Descubra as melhores práticas para segmentação avançada, criativos que convertem e otimização de budget. Ideal para profissionais que desejam resultados concretos e escaláveis em mídia social paga.`;
      } else if (keywords.includes('seo') || keywords.includes('orgânico') || keywords.includes('busca')) {
        description = `Acelere seu crescimento orgânico com técnicas atualizadas de ${title}. Aprenda otimização on-page e off-page, estratégias de conteúdo e como dominar os rankings do Google. Para quem busca resultados sustentáveis e tráfego qualificado sem depender exclusivamente de anúncios.`;
      } else if (keywords.includes('automação') || keywords.includes('ia') || keywords.includes('inteligência artificial')) {
        description = `Revolucione seus processos com ${title} e ganhe produtividade exponencial. Descubra como implementar automações inteligentes que economizam tempo, reduzem custos operacionais e aumentam resultados. Casos práticos de aplicação de IA em marketing, vendas e atendimento ao cliente.`;
      } else if (keywords.includes('vendas') || keywords.includes('crm') || keywords.includes('comercial')) {
        description = `Potencialize seus resultados comerciais com ${title} e metodologias comprovadas. Técnicas de prospecção, qualificação de leads, negociação e fechamento que realmente funcionam. Ferramentas essenciais e estratégias para equipes que querem vender mais e melhor.`;
      } else if (keywords.includes('email') || keywords.includes('newsletter')) {
        description = `Domine as estratégias de ${title} que geram engajamento e conversões. Aprenda a criar campanhas irresistíveis, segmentação eficiente, automações inteligentes e otimização de taxas de abertura. Conteúdo atualizado com as melhores práticas do mercado.`;
      } else if (keywords.includes('linkedin') || keywords.includes('b2b')) {
        description = `Estratégias avançadas de ${title} para gerar leads qualificados B2B e fechar negócios de alto valor. Aprenda a posicionar sua marca, criar conteúdo relevante que atrai decisores e construir relacionamentos corporativos que convertem. Essencial para profissionais e empresas B2B.`;
      } else if (keywords.includes('análise') || keywords.includes('dados') || keywords.includes('analytics') || keywords.includes('métricas')) {
        description = `Transforme dados em decisões estratégicas com ${title}. Aprenda a analisar métricas que importam, criar dashboards eficientes, identificar oportunidades e tomar decisões baseadas em dados reais. Para profissionais que querem resultados mensuráveis e previsíveis.`;
      } else if (keywords.includes('inbound') || keywords.includes('conteúdo')) {
        description = `Construa uma máquina de atração e conversão com ${title} e metodologia inbound. Estratégias comprovadas para gerar leads qualificados, nutrir relacionamentos e converter oportunidades em clientes fiéis. Do planejamento estratégico à execução prática.`;
      } else if (keywords.includes('e-commerce') || keywords.includes('loja virtual') || keywords.includes('vendas online')) {
        description = `Escale suas vendas online com ${title} e estratégias práticas de alto impacto. Aprenda a otimizar conversão, reduzir CAC, aumentar o ticket médio e melhorar a experiência do cliente. Conteúdo direto ao ponto com quem já fez e sabe o que realmente funciona no e-commerce.`;
      } else if (keywords.includes('copywriting') || keywords.includes('texto') || keywords.includes('persuasão')) {
        description = `Aprenda a escrever textos que vendem com ${title}. Técnicas de persuasão, gatilhos mentais, storytelling e estruturas de copy que convertem. Do anúncio à página de vendas, domine a arte de comunicar valor e gerar ação.`;
      } else if (keywords.includes('tiktok') || keywords.includes('reels') || keywords.includes('vídeo')) {
        description = `Domine o marketing em vídeo com ${title} e alcance milhões de pessoas. Estratégias de criação de conteúdo viral, edição eficiente, algoritmo e monetização. Para criadores de conteúdo e marcas que querem se destacar nas plataformas de vídeo.`;
      } else if (keywords.includes('youtube') || keywords.includes('canal')) {
        description = `Crie e escale seu canal com ${title}. Aprenda produção de conteúdo, otimização para busca, monetização e estratégias de crescimento. Do primeiro vídeo ao canal profissional, tudo que você precisa para ter sucesso no YouTube.`;
      } else if (keywords.includes('whatsapp') || keywords.includes('telegram') || keywords.includes('mensageria')) {
        description = `Potencialize suas vendas e relacionamento com ${title}. Estratégias de conversação, automação de mensagens, funis de vendas e atendimento que encantam. Aprenda a usar apps de mensageria como canal de vendas e fidelização.`;
      } else if (keywords.includes('branding') || keywords.includes('marca') || keywords.includes('identidade')) {
        description = `Construa uma marca memorável com ${title}. Aprenda posicionamento estratégico, identidade visual, tom de voz e como criar conexões emocionais com seu público. Para empresas que querem se diferenciar e serem lembradas.`;
      } else if (keywords.includes('growth') || keywords.includes('crescimento') || keywords.includes('hacking')) {
        description = `Acelere seu crescimento exponencial com ${title}. Táticas de growth hacking, experimentos validados, métricas de tração e estratégias de escala rápida. Para startups e empresas que querem crescer de forma ágil e sustentável.`;
      } else if (keywords.includes('marketplace') || keywords.includes('mercado livre') || keywords.includes('amazon')) {
        description = `Venda mais nos principais marketplaces com ${title}. Estratégias de precificação, rankeamento, anúncios patrocinados e otimização de conversão. Aprenda com especialistas que já escalaram operações de alto volume.`;
      } else if (keywords.includes('tráfego') || keywords.includes('anúncios') || keywords.includes('ads')) {
        description = `Domine tráfego pago de alto desempenho com ${title}. Estratégias multi-plataforma, otimização de campanhas, segmentação avançada e maximização de ROI. Para profissionais que querem resultados previsíveis e escaláveis em mídia paga.`;
      } else if (keywords.includes('funil') || keywords.includes('conversão') || keywords.includes('landing page')) {
        description = `Construa funis de vendas que convertem com ${title}. Aprenda estrutura de páginas, copywriting persuasivo, testes A/B e otimização de taxa de conversão. Do primeiro clique ao cliente final, domine cada etapa da jornada.`;
      } else if (keywords.includes('startup') || keywords.includes('empreendedorismo') || keywords.includes('negócios')) {
        description = `Acelere seu negócio digital com ${title}. Estratégias de validação, produto, go-to-market e escala. Aprenda com casos reais de sucesso e evite os erros mais comuns de quem está começando ou escalando.`;
      } else {
        // Descrição genérica mas profissional
        const categoryText = category === 'workshop' ? 'workshop intensivo e prático' : 
                            category === 'palestra' ? 'palestra exclusiva e inspiradora' : 
                            category === 'treinamento' ? 'treinamento completo e aprofundado' : 
                            'evento corporativo de alto nível';
        
        description = `Participe deste ${categoryText} sobre ${title} e transforme conhecimento em resultados tangíveis. Aprenda com especialistas do Grupo Mercatta as estratégias, ferramentas e metodologias que estão gerando resultados reais no mercado atual. Conteúdo atualizado, aplicável e focado em performance e ROI.`;
      }

      // CTAs variados e profissionais
      const ctas = [
        ' Vagas limitadas - garanta sua inscrição agora!',
        ' Certificado de participação e materiais exclusivos inclusos.',
        ' Networking com profissionais de alto nível do mercado.',
        ' Material de apoio completo e certificado digital incluídos.',
        ' Acesso vitalício aos materiais e comunidade exclusiva.',
        ' Cases reais e aplicação prática garantida.'
      ];
      
      description += ctas[Math.floor(Math.random() * ctas.length)];
      
      // Simular um pequeno delay para dar sensação de processamento
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setFormData({ ...formData, description });
      
    } catch (error) {
      console.error('Erro ao gerar descrição:', error);
      alert('Erro ao gerar descrição. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setPassword('');
    } else {
      alert('Senha incorreta!');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.date || !formData.time || !formData.location) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const newEvent: Event = {
      id: editingEvent?.id || Date.now().toString(),
      title: formData.title,
      date: formData.date,
      time: formData.time,
      location: formData.location,
      description: formData.description || '',
      imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
      checkoutUrl: formData.checkoutUrl || '',
      category: formData.category as Event['category'],
      price: formData.price || 'Gratuito'
    };

    let updatedEvents: Event[];
    if (editingEvent) {
      updatedEvents = events.map(e => e.id === editingEvent.id ? newEvent : e);
    } else {
      updatedEvents = [...events, newEvent];
    }

    onSave(updatedEvents);
    resetForm();
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setFormData(event);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este evento?')) {
      const updatedEvents = events.filter(e => e.id !== id);
      onSave(updatedEvents);
    }
  };

  const resetForm = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      date: '',
      time: '',
      location: '',
      description: '',
      imageUrl: '',
      checkoutUrl: '',
      category: 'workshop',
      price: ''
    });
  };

  if (!isOpen) {
    // Só mostra o botão se não estiver na página admin
    if (isAdminPage) return null;
    
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="hidden"
        title="Abrir Painel Administrativo"
      >
        <Plus size={24} />
      </button>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl p-8 max-w-md w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[#333333]">Acesso Administrativo</h2>
            <button
              onClick={() => {
                setIsOpen(false);
                setPassword('');
              }}
              className="text-[#999999] hover:text-[#333333]"
            >
              <X size={24} />
            </button>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[#666666] mb-2 text-sm">Senha de Administrador</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638] pr-12"
                  placeholder="Digite a senha"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#333333]"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            
            <button
              type="submit"
              className="w-full bg-[#D72638] text-white py-3 rounded-lg hover:bg-[#B71C1C] transition-colors"
            >
              Entrar
            </button>
            
            <p className="text-xs text-[#999999] text-center">
              Senha padrão: mercatta2026
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 overflow-y-auto z-50">
      <div className="min-h-screen p-4 flex items-start justify-center py-8">
        <div className="bg-white rounded-xl w-full max-w-6xl">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-[#e5e5e5]">
            <h2 className="text-[#333333]">Gerenciar Eventos - 2026</h2>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSettings(true)}
                className="text-[#666666] hover:text-[#D72638] transition-colors flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-[#F5F5F5]"
                title="Configurar API do Gemini"
              >
                <Settings size={20} />
                <span className="text-sm">Configurar API</span>
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setIsAuthenticated(false);
                  resetForm();
                }}
                className="text-[#999999] hover:text-[#333333]"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Form */}
              <div>
                <h3 className="text-[#333333] mb-6">
                  {editingEvent ? 'Editar Evento' : 'Novo Evento'}
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[#666666] mb-2 text-sm">Título *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                      placeholder="Ex: Workshop de Google Ads Avançado"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#666666] mb-2 text-sm">Data *</label>
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[#666666] mb-2 text-sm">Horário *</label>
                      <input
                        type="time"
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#666666] mb-2 text-sm">Local *</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                      placeholder="Ex: Online via Zoom ou Av. Paulista, 1000 - São Paulo"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[#666666] mb-2 text-sm">Categoria *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value as Event['category'] })}
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                      required
                    >
                      <option value="workshop">Workshop</option>
                      <option value="palestra">Palestra</option>
                      <option value="treinamento">Treinamento</option>
                      <option value="corporativo">Corporativo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#666666] mb-2 text-sm">Preço</label>
                    <input
                      type="text"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                      placeholder="Ex: R$ 297,00 ou Gratuito"
                    />
                  </div>

                  <div>
                    <label className="block text-[#666666] mb-2 text-sm">Descrição</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638] min-h-[100px]"
                      placeholder="Descreva o evento..."
                      rows={4}
                    />
                    <button
                      type="button"
                      onClick={() => generateEventDescription(formData.title || '', formData.category || 'workshop')}
                      className="mt-2 flex items-center text-[#D72638] hover:text-[#B71C1C] transition-colors"
                    >
                      {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                      Gerar Descrição
                    </button>
                  </div>

                  <div>
                    <label className="block text-[#666666] mb-2 text-sm">URL da Imagem</label>
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                      placeholder="https://exemplo.com/imagem.jpg"
                    />
                  </div>

                  <div>
                    <label className="block text-[#666666] mb-2 text-sm">Link de Checkout</label>
                    <input
                      type="url"
                      value={formData.checkoutUrl}
                      onChange={(e) => setFormData({ ...formData, checkoutUrl: e.target.value })}
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                      placeholder="https://checkout.com/evento"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-[#D72638] text-white py-3 rounded-lg hover:bg-[#B71C1C] transition-colors flex items-center justify-center gap-2"
                    >
                      <Save size={20} />
                      {editingEvent ? 'Atualizar' : 'Adicionar'} Evento
                    </button>
                    
                    {editingEvent && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="px-6 py-3 bg-[#F5F5F5] text-[#333333] rounded-lg hover:bg-[#e5e5e5] transition-colors"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Events List */}
              <div>
                <h3 className="text-[#333333] mb-6">Eventos Cadastrados ({events.length})</h3>
                
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                  {events.length === 0 ? (
                    <p className="text-[#999999] text-center py-8">Nenhum evento cadastrado ainda.</p>
                  ) : (
                    events.map((event) => (
                      <div
                        key={event.id}
                        className="bg-[#F5F5F5] p-4 rounded-lg hover:bg-[#e5e5e5] transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <h4 className="text-[#333333] mb-1">{event.title}</h4>
                            <p className="text-[#666666] text-sm mb-2">
                              {new Date(event.date).toLocaleDateString('pt-BR')} - {event.time}
                            </p>
                            <span className="inline-block px-2 py-1 bg-white rounded text-xs text-[#666666]">
                              {event.category}
                            </span>
                          </div>
                          
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(event)}
                              className="p-2 bg-white text-[#333333] rounded hover:bg-[#D72638] hover:text-white transition-colors"
                              title="Editar"
                            >
                              <Save size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(event.id)}
                              className="p-2 bg-white text-[#D72638] rounded hover:bg-[#D72638] hover:text-white transition-colors"
                              title="Excluir"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Settings Panel */}
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}