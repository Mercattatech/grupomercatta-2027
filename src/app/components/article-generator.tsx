import { useState } from 'react';
import { Sparkles, CheckCircle, AlertCircle, X } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface ArticleGeneratorProps {
  onArticleGenerated: () => void;
}

export function ArticleGenerator({ onArticleGenerated }: ArticleGeneratorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('marketing');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [generatedTitle, setGeneratedTitle] = useState('');

  const themes = [
    { id: 'marketing', name: 'Marketing Digital', icon: '🎯', color: '#D72638' },
    { id: 'ai', name: 'Inteligência Artificial', icon: '🤖', color: '#2196F3' },
    { id: 'entrepreneurship', name: 'Empreendedorismo', icon: '💼', color: '#4CAF50' },
    { id: 'careers', name: 'Carreiras', icon: '👨‍💼', color: '#FF9800' }
  ];

  const generateArticle = async () => {
    setIsGenerating(true);
    setProgress(0);
    setCurrentStep('');
    setError('');
    setSuccess(false);
    setGeneratedTitle('');

    try {
      // Step 1: Starting (10%)
      setProgress(10);
      setCurrentStep('Selecionando tema e prompt...');
      await sleep(500);

      // Step 2: Calling AI (20%)
      setProgress(20);
      setCurrentStep('Conectando à IA (GPT-4o)...');
      await sleep(800);

      // Step 3: Generating content (50%)
      setProgress(30);
      setCurrentStep('Gerando conteúdo com IA (isso pode levar 30-60s)...');
      
      // Use the same URL pattern as other API calls in the project
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1/blog/generate`;
      
      console.log('[ArticleGenerator] Calling API:', apiUrl);
      console.log('[ArticleGenerator] Theme:', selectedTheme);
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ theme: selectedTheme })
      });
      
      console.log('[ArticleGenerator] Response status:', response.status);
      console.log('[ArticleGenerator] Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('[ArticleGenerator] Error response body:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }
        throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();

      // Step 4: Content generated (70%)
      setProgress(70);
      setCurrentStep('Conteúdo gerado! Baixando imagem de capa...');
      await sleep(1000);

      // Step 5: Image downloaded (85%)
      setProgress(85);
      setCurrentStep('Imagem baixada! Salvando artigo...');
      await sleep(800);

      // Step 6: Saving (95%)
      setProgress(95);
      setCurrentStep('Publicando artigo...');
      await sleep(500);

      // Step 7: Complete (100%)
      setProgress(100);
      setCurrentStep('Artigo criado e publicado com sucesso! ✅');
      setSuccess(true);
      setGeneratedTitle(data.post.title);

      // Wait 2 seconds then close and refresh
      await sleep(2000);
      setIsOpen(false);
      onArticleGenerated();
      
      // Reset state
      setTimeout(() => {
        setIsGenerating(false);
        setProgress(0);
        setCurrentStep('');
        setSuccess(false);
        setGeneratedTitle('');
      }, 300);

    } catch (err: any) {
      console.error('Article generation error:', err);
      setError(err.message || 'Erro ao gerar artigo. Tente novamente.');
      setIsGenerating(false);
      setProgress(0);
    }
  };

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="bg-gradient-to-r from-[#D72638] to-[#B71C1C] text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all flex items-center gap-2"
      >
        <Sparkles size={20} />
        Gerar Artigo com IA
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-[#e5e5e5] p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles size={24} className="text-[#D72638]" />
                <h2 className="text-[#333333] text-xl">Gerar Artigo com IA</h2>
              </div>
              <button
                onClick={() => !isGenerating && setIsOpen(false)}
                disabled={isGenerating}
                className="text-[#666666] hover:text-[#D72638] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {!isGenerating && !success && (
                <>
                  <p className="text-[#666666] mb-6">
                    Selecione um tema e a IA criará um artigo completo, otimizado para SEO, com imagem de capa e assinatura do Matheus Conti.
                  </p>

                  {/* Theme Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {themes.map((theme) => (
                      <button
                        key={theme.id}
                        onClick={() => setSelectedTheme(theme.id)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          selectedTheme === theme.id
                            ? 'border-[#D72638] bg-[#FFF5F6]'
                            : 'border-[#e5e5e5] hover:border-[#D72638] hover:bg-[#F5F5F5]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{theme.icon}</span>
                          <div>
                            <div className="text-[#333333] mb-1">{theme.name}</div>
                            <div className="text-sm text-[#999999]">
                              {theme.id === 'marketing' && 'SEO, redes sociais, tráfego pago'}
                              {theme.id === 'ai' && 'ChatGPT, automação, ML'}
                              {theme.id === 'entrepreneurship' && 'Startups, negócios, MVPs'}
                              {theme.id === 'careers' && 'Profissões, skills, crescimento'}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6 flex items-center gap-3">
                      <AlertCircle size={20} />
                      <p>{error}</p>
                    </div>
                  )}

                  {/* Generate Button */}
                  <button
                    onClick={generateArticle}
                    className="w-full bg-gradient-to-r from-[#D72638] to-[#B71C1C] text-white px-6 py-4 rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles size={20} />
                    Gerar Artigo Agora
                  </button>

                  <p className="text-sm text-[#999999] text-center mt-4">
                    ⏱️ Tempo estimado: 30-60 segundos
                  </p>
                </>
              )}

              {/* Progress Display */}
              {isGenerating && (
                <div className="py-8">
                  {/* Progress Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[#666666]">Progresso</span>
                      <span className="text-[#D72638] text-xl">{progress}%</span>
                    </div>
                    <div className="w-full bg-[#e5e5e5] rounded-full h-4 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-[#D72638] to-[#B71C1C] h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Current Step */}
                  <div className="bg-[#F5F5F5] rounded-lg p-6 text-center">
                    <div className="flex items-center justify-center gap-3 mb-3">
                      {progress < 100 ? (
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D72638]" />
                      ) : (
                        <CheckCircle size={32} className="text-green-500" />
                      )}
                    </div>
                    <p className="text-[#333333]">{currentStep}</p>
                  </div>

                  {/* Steps List */}
                  <div className="mt-6 space-y-3">
                    {[
                      { label: 'Selecionando tema', min: 0, max: 20 },
                      { label: 'Gerando conteúdo com IA', min: 20, max: 70 },
                      { label: 'Baixando imagem de capa', min: 70, max: 85 },
                      { label: 'Salvando e publicando', min: 85, max: 100 }
                    ].map((step, index) => {
                      const isComplete = progress >= step.max;
                      const isActive = progress >= step.min && progress < step.max;

                      return (
                        <div
                          key={index}
                          className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                            isComplete
                              ? 'bg-green-50 text-green-700'
                              : isActive
                              ? 'bg-[#FFF5F6] text-[#D72638]'
                              : 'text-[#999999]'
                          }`}
                        >
                          <div className="flex-shrink-0">
                            {isComplete ? (
                              <CheckCircle size={20} className="text-green-500" />
                            ) : isActive ? (
                              <div className="w-5 h-5 rounded-full border-2 border-[#D72638] border-t-transparent animate-spin" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-[#e5e5e5]" />
                            )}
                          </div>
                          <span>{step.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Success Display */}
              {success && !isGenerating && (
                <div className="py-8 text-center">
                  <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
                  <h3 className="text-[#333333] text-xl mb-2">Artigo criado com sucesso!</h3>
                  {generatedTitle && (
                    <p className="text-[#666666] mb-4">
                      <strong>"{generatedTitle}"</strong>
                    </p>
                  )}
                  <p className="text-[#999999]">
                    Redirecionando para a lista de artigos...
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}