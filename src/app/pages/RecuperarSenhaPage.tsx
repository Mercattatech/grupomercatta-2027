import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, CheckCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function RecuperarSenhaPage() {
  const [step, setStep] = useState<'email' | 'token' | 'success'>('email');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetToken, setResetToken] = useState('');
  const navigate = useNavigate();

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao solicitar recuperação');
      }

      // Em desenvolvimento, o token é retornado
      if (data.resetToken) {
        setResetToken(data.resetToken);
      }

      setStep('token');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao solicitar recuperação');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    if (newPassword.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/confirm-reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          token: token || resetToken,
          newPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao redefinir senha');
      }

      setStep('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao redefinir senha');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a1a] to-[#000000] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <button
          onClick={() => navigate('/painel')}
          className="flex items-center gap-2 text-[#999999] hover:text-white transition-colors mb-6"
        >
          <ArrowLeft size={20} />
          <span>Voltar ao login</span>
        </button>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {step === 'email' && (
            <>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-[#D72638]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="text-[#D72638]" size={32} />
                </div>
                <h2 className="text-2xl text-[#333333] mb-2">Recuperar Senha</h2>
                <p className="text-[#666666] text-sm">
                  Digite o email administrativo para receber instruções
                </p>
              </div>

              <form onSubmit={handleRequestReset}>
                <div className="mb-4">
                  <label htmlFor="email" className="block text-sm text-[#333333] mb-2">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@mercatta.com.br"
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    required
                  />
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#D72638] text-white py-3 rounded-lg hover:bg-[#b91e2d] transition-colors disabled:opacity-50"
                >
                  {loading ? 'Enviando...' : 'Enviar Instruções'}
                </button>
              </form>
            </>
          )}

          {step === 'token' && (
            <>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-[#D72638]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock className="text-[#D72638]" size={32} />
                </div>
                <h2 className="text-2xl text-[#333333] mb-2">Redefinir Senha</h2>
                <p className="text-[#666666] text-sm">
                  Digite o token recebido e sua nova senha
                </p>
              </div>

              {/* Token de desenvolvimento */}
              {resetToken && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-600 mb-1">Token de desenvolvimento:</p>
                  <p className="text-xs font-mono text-blue-800 break-all">{resetToken}</p>
                </div>
              )}

              <form onSubmit={handleConfirmReset} className="space-y-4">
                <div>
                  <label htmlFor="token" className="block text-sm text-[#333333] mb-2">
                    Token de Recuperação
                  </label>
                  <input
                    id="token"
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Cole o token aqui"
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    required={!resetToken}
                  />
                </div>

                <div>
                  <label htmlFor="newPassword" className="block text-sm text-[#333333] mb-2">
                    Nova Senha
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm text-[#333333] mb-2">
                    Confirmar Senha
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Digite a senha novamente"
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    required
                  />
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#D72638] text-white py-3 rounded-lg hover:bg-[#b91e2d] transition-colors disabled:opacity-50"
                >
                  {loading ? 'Redefinindo...' : 'Redefinir Senha'}
                </button>
              </form>
            </>
          )}

          {step === 'success' && (
            <>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="text-green-600" size={32} />
                </div>
                <h2 className="text-2xl text-[#333333] mb-2">Senha Redefinida!</h2>
                <p className="text-[#666666] mb-6">
                  Sua senha foi alterada com sucesso.
                </p>
                <button
                  onClick={() => navigate('/painel')}
                  className="w-full bg-[#D72638] text-white py-3 rounded-lg hover:bg-[#b91e2d] transition-colors"
                >
                  Fazer Login
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
