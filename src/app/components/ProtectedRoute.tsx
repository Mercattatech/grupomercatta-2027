import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, X } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('admin_token');
      console.log('🔐 ProtectedRoute - Token found:', !!token, token?.substring(0, 20));
      
      window.__ADD_DEBUG_LOG__?.({
        type: 'info',
        message: `ProtectedRoute: Checking authentication... Token exists: ${!!token}`
      });
      
      if (!token) {
        console.log('🔐 No token found, redirecting to login');
        
        window.__ADD_DEBUG_LOG__?.({
          type: 'info',
          message: 'ProtectedRoute: No token found, redirecting to /login'
        });
        
        navigate('/login');
        return;
      }

      try {
        window.__ADD_DEBUG_LOG__?.(({
          type: 'request',
          method: 'GET',
          url: `${API_URL}/auth/verify`,
          headers: {
            'Authorization': 'Bearer ' + publicAnonKey.substring(0, 30) + '...',
            'apikey': publicAnonKey.substring(0, 30) + '...',
            'X-Auth-Token': token.substring(0, 30) + '...'
          },
          message: 'Verifying authentication token'
        }));
        
        const response = await fetch(`${API_URL}/auth/verify`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'apikey': publicAnonKey,
            'Content-Type': 'application/json',
            'X-Auth-Token': token
          }
        });

        console.log('🔐 Auth verify response:', response.status, response.ok);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          
          window.__ADD_DEBUG_LOG__?.({
            type: 'error',
            method: 'GET',
            url: `${API_URL}/auth/verify`,
            status: response.status,
            body: errorData,
            message: `Authentication verification failed: ${response.status}`
          });
          
          console.log('🔐 Auth failed, clearing token and redirecting');
          localStorage.removeItem('admin_token');
          navigate('/login');
          return;
        }

        const data = await response.json();
        console.log('🔐 Auth response data:', data);
        
        window.__ADD_DEBUG_LOG__?.({
          type: 'response',
          method: 'GET',
          url: `${API_URL}/auth/verify`,
          status: response.status,
          body: data,
          message: `Authentication verified: ${data.authenticated ? 'SUCCESS' : 'FAILED'}`
        });
        
        if (data.authenticated) {
          console.log('🔐 Authenticated successfully');
          setIsAuthenticated(true);
        } else {
          console.log('🔐 Not authenticated, redirecting');
          localStorage.removeItem('admin_token');
          navigate('/login');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        
        window.__ADD_DEBUG_LOG__?.({
          type: 'error',
          message: `ProtectedRoute: Exception during auth check: ${error instanceof Error ? error.message : 'Unknown error'}`
        });
        
        localStorage.removeItem('admin_token');
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Senha incorreta');
      }

      localStorage.setItem('admin_token', data.token);
      setIsAuthenticated(true);
      setShowPasswordModal(false);
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigate('/recuperar-senha');
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638]"></div>
      </div>
    );
  }

  if (!isAuthenticated && showPasswordModal) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-[#e5e5e5]">
              <div>
                <h2 className="text-2xl text-[#333333]">Acesso Administrativo</h2>
                <p className="text-sm text-[#666666] mt-1">Senha de Administrador</p>
              </div>
              <button
                onClick={() => navigate('/')}
                className="text-[#666666] hover:text-[#D72638] transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="p-6">
              <div className="mb-6">
                <label htmlFor="email" className="block text-sm text-[#333333] mb-2">
                  Email de Administrador
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Digite o email"
                  className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                  required
                  autoFocus
                />
              </div>

              <div className="mb-6">
                <label htmlFor="password" className="block text-sm text-[#333333] mb-2">
                  Senha de Administrador
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite a senha"
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] text-[#333333]"
                    required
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

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#D72638] text-white py-3 rounded-lg hover:bg-[#b91e2d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-4"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Entrando...</span>
                  </>
                ) : (
                  <span>Entrar</span>
                )}
              </button>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="w-full text-sm text-[#D72638] hover:underline"
              >
                Esqueceu a senha?
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}