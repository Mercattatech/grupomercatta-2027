import { useState, useEffect } from 'react';
import { User, Plus, Trash2, Key, Shield, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface AdminUser {
  email: string;
  role: string;
  createdAt: string;
  updatedAt?: string;
}

export function UsersManager() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [formData, setFormData] = useState({ email: '', password: '', role: 'admin' });
  const [resetPassword, setResetPassword] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Erro ao carregar usuários');

      const data = await response.json();
      setUsers(data.users || []);
    } catch (error) {
      showMessage('error', 'Erro ao carregar usuários');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erro ao criar usuário');
      }

      showMessage('success', 'Usuário criado com sucesso!');
      setShowAddModal(false);
      setFormData({ email: '', password: '', role: 'admin' });
      fetchUsers();
    } catch (error) {
      showMessage('error', error instanceof Error ? error.message : 'Erro ao criar usuário');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_URL}/users/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          email: selectedUser,
          newPassword: resetPassword
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erro ao resetar senha');
      }

      showMessage('success', 'Senha resetada com sucesso!');
      setShowResetModal(false);
      setSelectedUser(null);
      setResetPassword('');
    } catch (error) {
      showMessage('error', error instanceof Error ? error.message : 'Erro ao resetar senha');
    }
  };

  const handleDeleteUser = async (email: string) => {
    if (!confirm(`Tem certeza que deseja deletar o usuário ${email}?`)) return;

    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_URL}/users/${encodeURIComponent(email)}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erro ao deletar usuário');
      }

      showMessage('success', 'Usuário deletado com sucesso!');
      fetchUsers();
    } catch (error) {
      showMessage('error', error instanceof Error ? error.message : 'Erro ao deletar usuário');
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-[#333333]">Gerenciamento de Usuários</h2>
          <p className="text-[#666666] mt-1">
            Controle de acesso ao painel administrativo
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#D72638] text-white rounded-lg hover:bg-[#b91e2d] transition-colors"
        >
          <Plus size={20} />
          <span>Adicionar Usuário</span>
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${
          message.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="text-green-600" size={20} />
          ) : (
            <AlertCircle className="text-red-600" size={20} />
          )}
          <p className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
            {message.text}
          </p>
        </div>
      )}

      {/* Default Credentials Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Shield className="text-blue-600 mt-0.5" size={20} />
          <div>
            <p className="text-blue-900 font-semibold mb-1">Credenciais Padrão</p>
            <p className="text-blue-700 text-sm">
              Email: <code className="bg-blue-100 px-2 py-0.5 rounded">admin@mercatta.com.br</code>
              {' | '}
              Senha: <code className="bg-blue-100 px-2 py-0.5 rounded">mercatta2026</code>
            </p>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638] mx-auto"></div>
            <p className="text-[#666666] mt-4">Carregando usuários...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <User className="mx-auto text-[#666666] mb-4" size={48} />
            <p className="text-[#666666]">Nenhum usuário encontrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F5F5F5]">
                <tr>
                  <th className="p-4 text-left text-sm text-[#666666]">Email</th>
                  <th className="p-4 text-left text-sm text-[#666666]">Função</th>
                  <th className="p-4 text-left text-sm text-[#666666]">Criado em</th>
                  <th className="p-4 text-left text-sm text-[#666666]">Ações</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.email} className="border-t border-[#e5e5e5] hover:bg-[#F5F5F5]/50">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Mail size={16} className="text-[#666666]" />
                        <span className="text-[#333333]">{user.email}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-[#D72638]/10 text-[#D72638] rounded-full text-xs">
                        {user.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-[#666666] text-sm">
                        {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user.email);
                            setShowResetModal(true);
                          }}
                          title="Resetar senha"
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        >
                          <Key size={16} />
                        </button>
                        {user.email !== 'admin@mercatta.com.br' && (
                          <button
                            onClick={() => handleDeleteUser(user.email)}
                            title="Excluir"
                            className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-[#e5e5e5]">
              <h3 className="text-xl text-[#333333]">Adicionar Novo Usuário</h3>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-[#333333] mb-2">Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
                  placeholder="usuario@exemplo.com"
                />
              </div>
              <div>
                <label className="block text-sm text-[#333333] mb-2">Senha *</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  minLength={6}
                  className="w-full px-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setFormData({ email: '', password: '', role: 'admin' });
                  }}
                  className="px-6 py-2 border border-[#e5e5e5] text-[#666666] rounded-lg hover:bg-[#F5F5F5]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#D72638] text-white rounded-lg hover:bg-[#b91e2d]"
                >
                  Criar Usuário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-[#e5e5e5]">
              <h3 className="text-xl text-[#333333]">Resetar Senha</h3>
              <p className="text-sm text-[#666666] mt-1">{selectedUser}</p>
            </div>
            <form onSubmit={handleResetPassword} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-[#333333] mb-2">Nova Senha *</label>
                <input
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowResetModal(false);
                    setSelectedUser(null);
                    setResetPassword('');
                  }}
                  className="px-6 py-2 border border-[#e5e5e5] text-[#666666] rounded-lg hover:bg-[#F5F5F5]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#D72638] text-white rounded-lg hover:bg-[#b91e2d]"
                >
                  Resetar Senha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
