import { useState } from 'react';
import { X, Key, CheckCircle, XCircle, Loader2, Save, Eye, EyeOff, AlertCircle } from 'lucide-react';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const [apiKey, setApiKey] = useState(localStorage.getItem('openai-api-key') || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  const handleTestKey = async () => {
    if (!apiKey.trim()) {
      alert('Por favor, insira uma API key primeiro.');
      return;
    }

    setIsTestingKey(true);
    setTestResult(null);

    try {
      console.log('🔍 Testando OpenAI API...');
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'user', content: 'Responda apenas: OK' }
          ],
          max_tokens: 10
        })
      });

      const data = await response.json();
      
      console.log('✅ Resposta da OpenAI:', data);
      
      if (response.ok && data.choices?.[0]?.message) {
        console.log('✅ API da OpenAI funcionando perfeitamente!');
        setTestResult('success');
      } else {
        console.error('❌ Erro na resposta:', data);
        setTestResult('error');
      }
    } catch (error) {
      console.error('❌ Erro ao testar API:', error);
      setTestResult('error');
    } finally {
      setIsTestingKey(false);
    }
  };

  const handleSave = () => {
    localStorage.setItem('openai-api-key', apiKey.trim());
    alert('Configurações salvas com sucesso!');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-8 max-w-2xl w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Key className="text-[#D72638]" size={28} />
            <h2 className="text-[#333333]">Configurações da API</h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#999999] hover:text-[#333333] transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Info Box */}
          <div className="bg-[#FFF4E6] border border-[#FFB84D] rounded-lg p-4">
            <h3 className="text-[#333333] text-sm mb-2 flex items-center gap-2">
              <AlertCircle size={18} className="text-[#FFB84D]" />
              Configuração Opcional
            </h3>
            <p className="text-[#666666] text-sm">
              A <strong>Varinha Mágica de IA</strong> já funciona <strong>sem precisar de API</strong>! 
              Ela usa um sistema inteligente local baseado em templates profissionais.
            </p>
            <p className="text-[#666666] text-sm mt-2">
              Você só precisa configurar a API do OpenAI se quiser descrições ainda mais personalizadas. 
              Porém, o OpenAI requer <strong>pagamento</strong> (não é gratuito).
            </p>
          </div>

          {/* API Key Input */}
          <div>
            <label className="block text-[#666666] mb-2">
              Chave da API do OpenAI
            </label>
            <div className="relative">
              <input
                type={showApiKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setTestResult(null);
                }}
                className="w-full px-4 py-3 pr-24 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                placeholder="sk-..."
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#333333]"
              >
                {showApiKey ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <p className="text-xs text-[#999999] mt-2">
              Sua chave será armazenada localmente no navegador. Nunca compartilhe sua API key.
            </p>
          </div>

          {/* Test Result */}
          {testResult === 'success' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
              <CheckCircle className="text-green-600" size={20} />
              <span className="text-green-800">
                API key válida e funcionando! ✨
              </span>
            </div>
          )}

          {testResult === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
              <XCircle className="text-red-600" size={20} />
              <span className="text-red-800">
                API key inválida ou erro de conexão. Verifique a chave e tente novamente.
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-[#e5e5e5]">
            <button
              onClick={handleSave}
              className="flex-1 bg-[#D72638] text-white py-3 rounded-lg hover:bg-[#B71C1C] transition-colors flex items-center justify-center gap-2"
            >
              <Save size={20} />
              Salvar Configuração
            </button>

            <button
              onClick={handleTestKey}
              disabled={isTestingKey || !apiKey.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-[#e5e5e5] disabled:text-[#999999] disabled:cursor-not-allowed"
            >
              {isTestingKey ? <Loader2 className="animate-spin" size={20} /> : 'Testar API'}
            </button>
          </div>

          {/* Instructions */}
          <div className="bg-[#F5F5F5] rounded-lg p-4">
            <h4 className="text-[#333333] mb-3">Como usar:</h4>
            <ol className="space-y-2 text-sm text-[#666666]">
              <li>1. Acesse o <a href="https://platform.openai.com/account/api-keys" target="_blank" rel="noopener noreferrer" className="text-[#D72638] underline">OpenAI API Keys</a></li>
              <li>2. Faça login e clique em "Create new secret key"</li>
              <li>3. Copie a chave gerada (começa com "sk...")</li>
              <li>4. Cole a chave no campo acima</li>
              <li>5. Clique em "Testar API" para verificar</li>
              <li>6. Clique em "Salvar Configuração"</li>
              <li>7. Pronto! Use a varinha mágica 🪄 no cadastro de eventos</li>
            </ol>
          </div>

          {/* Footer Note */}
          <p className="text-xs text-[#999999] text-center">
            A API do OpenAI é gratuita com até 60 requisições por minuto.
          </p>
        </div>
      </div>
    </div>
  );
}