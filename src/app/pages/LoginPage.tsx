import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('🔐 LoginPage: Starting login attempt', { email });
      
      window.__ADD_DEBUG_LOG__?.({
        type: 'info',
        message: `LoginPage: Attempting login for ${email}`
      });

      window.__ADD_DEBUG_LOG__?.({
        type: 'request',
        method: 'POST',
        url: `${API_URL}/auth/login`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + publicAnonKey.substring(0, 30) + '...'
        },
        body: { email, password: '***' },
        message: 'Sending login request'
      });

      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ email, password })
      });

      console.log('🔐 LoginPage: Response status', response.status);

      const data = await response.json();
      console.log('🔐 LoginPage: Response data', data);

      window.__ADD_DEBUG_LOG__?.({
        type: response.ok ? 'response' : 'error',
        method: 'POST',
        url: `${API_URL}/auth/login`,
        status: response.status,
        body: response.ok ? { success: true, hasToken: !!data.token } : data,
        message: response.ok ? 'Login successful' : `Login failed: ${data.error}`
      });

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao fazer login');
      }

      // Salvar token no localStorage
      console.log('🔐 LoginPage: Saving token to localStorage');
      localStorage.setItem('admin_token', data.token);
      localStorage.setItem('admin_email', data.email);

      window.__ADD_DEBUG_LOG__?.({
        type: 'info',
        message: `LoginPage: Token saved, redirecting to /painel`
      });

      console.log('🔐 LoginPage: Redirecting to /painel');
      
      // Redirecionar para o painel
      navigate('/painel');
    } catch (err) {
      console.error('🔐 LoginPage: Error', err);
      
      window.__ADD_DEBUG_LOG__?.({
        type: 'error',
        message: `LoginPage: Exception during login: ${err instanceof Error ? err.message : 'Unknown error'}`
      });
      
      setError(err instanceof Error ? err.message : 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a1a] to-[#000000] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl text-white mb-2">Grupo Mercatta</h1>
          <p className="text-[#999999]">Painel Administrativo</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-lg shadow-2xl p-8">
          <div className="mb-6">
            <h2 className="text-2xl text-[#333333] text-center mb-2">Acesso Administrativo</h2>
            <p className="text-[#666666] text-center text-sm">Digite suas credenciais para continuar</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm text-[#333333] mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                placeholder="admin@mercatta.com.br"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm text-[#333333] mb-2">
                Senha
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                  placeholder="Digite sua senha"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#D72638] transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#D72638] text-white py-3 rounded-lg hover:bg-[#b91e2d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Entrando...</span>
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  <span>Entrar</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <a
              href="/recuperar-senha"
              className="text-sm text-[#D72638] hover:underline"
            >
              Esqueceu sua senha?
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}