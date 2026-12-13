import { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, Download, Send, Edit2, Trash2, 
  Calendar, Mail, Phone, MessageSquare, ExternalLink, X,
  CheckCircle, AlertCircle, Users
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { getAuthHeaders } from '../utils/apiHeaders';
import * as XLSX from 'xlsx';

interface Lead {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  service?: string;
  message?: string;
  source: 'form_contact' | 'form_service' | 'sdr_chat' | 'manual';
  createdAt: string;
  sentToWebhook?: boolean;
  sentToWebhookAt?: string;
}

export function LeadsManager() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSource, setFilterSource] = useState<string>('all');
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  useEffect(() => {
    fetchLeads();
  }, []);

  useEffect(() => {
    filterLeads();
  }, [leads, searchTerm, filterSource]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      console.log('📊 Fetching leads with token:', token?.substring(0, 20) + '...');
      
      window.__ADD_DEBUG_LOG__?.(({
        type: 'request',
        method: 'GET',
        url: `${API_URL}/leads`,
        headers: {
          'Authorization': 'Bearer (anon_key)...',
          'apikey': '(anon_key)...',
          'X-Auth-Token': token?.substring(0, 30) + '...'
        },
        message: 'Fetching leads from server'
      }));
      
      const response = await fetch(`${API_URL}/leads`, {
        headers: getAuthHeaders(token)
      });

      console.log('📊 Leads response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.log('📊 Leads error response:', errorData);
        
        window.__ADD_DEBUG_LOG__?.({
          type: 'error',
          method: 'GET',
          url: `${API_URL}/leads`,
          status: response.status,
          body: errorData,
          message: `Failed to fetch leads: ${response.status}`
        });
        
        throw new Error('Erro ao carregar leads');
      }

      const data = await response.json();
      console.log('📊 Leads data received:', data.leads?.length, 'leads');
      
      window.__ADD_DEBUG_LOG__?.({
        type: 'response',
        method: 'GET',
        url: `${API_URL}/leads`,
        status: response.status,
        body: { count: data.leads?.length },
        message: `Successfully loaded ${data.leads?.length} leads`
      });
      
      setLeads(data.leads || []);
      setFilteredLeads(data.leads || []);
    } catch (error) {
      console.error('Erro ao buscar leads:', error);
      
      window.__ADD_DEBUG_LOG__?.({
        type: 'error',
        message: `Exception while fetching leads: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
      
      setError('Erro ao carregar leads. Verifique sua conexão.');
    } finally {
      setLoading(false);
    }
  };

  const filterLeads = () => {
    let filtered = [...leads];

    // Filtrar por termo de busca
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(lead =>
        lead.name?.toLowerCase().includes(term) ||
        lead.email?.toLowerCase().includes(term) ||
        lead.phone?.toLowerCase().includes(term) ||
        lead.service?.toLowerCase().includes(term)
      );
    }

    // Filtrar por fonte
    if (filterSource !== 'all') {
      filtered = filtered.filter(lead => lead.source === filterSource);
    }

    setFilteredLeads(filtered);
  };

  const handleSelectLead = (id: string) => {
    const newSelected = new Set(selectedLeads);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedLeads(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedLeads.size === filteredLeads.length) {
      setSelectedLeads(new Set());
    } else {
      setSelectedLeads(new Set(filteredLeads.map(l => l.id)));
    }
  };

  const handleSendToWebhook = async (leadIds: string[]) => {
    setSending(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_URL}/leads/send-webhook`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ leadIds })
      });

      if (!response.ok) throw new Error('Erro ao enviar');

      const data = await response.json();
      alert(`Enviado com sucesso!\\n${data.summary.success} leads enviados\\n${data.summary.error} erros`);
      
      // Recarregar leads
      fetchLeads();
      setSelectedLeads(new Set());
    } catch (error) {
      alert('Erro ao enviar para webhook');
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  const handleExportToExcel = () => {
    const exportData = filteredLeads.map(lead => ({
      'Nome': lead.name,
      'Email': lead.email || '',
      'Telefone': lead.phone || '',
      'WhatsApp': lead.whatsapp || '',
      'Serviço': lead.service || '',
      'Mensagem': lead.message || '',
      'Origem': getSourceLabel(lead.source),
      'Data/Hora': new Date(lead.createdAt).toLocaleString('pt-BR'),
      'Enviado Webhook': lead.sentToWebhook ? 'Sim' : 'Não',
      'Data Envio': lead.sentToWebhookAt ? new Date(lead.sentToWebhookAt).toLocaleString('pt-BR') : ''
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Leads');
    XLSX.writeFile(wb, `leads_mercatta_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleDeleteLead = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este lead?')) return;

    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_URL}/leads/${id}`, {
        method: 'DELETE',
        headers: {
          'X-Auth-Token': token
        }
      });

      if (!response.ok) throw new Error('Erro ao deletar');

      fetchLeads();
    } catch (error) {
      alert('Erro ao deletar lead');
      console.error(error);
    }
  };

  const handleSaveLead = async (leadData: Partial<Lead>) => {
    try {
      const token = localStorage.getItem('admin_token');
      
      if (editingLead) {
        // Editar
        const response = await fetch(`${API_URL}/leads/${editingLead.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Auth-Token': token
          },
          body: JSON.stringify(leadData)
        });

        if (!response.ok) throw new Error('Erro ao atualizar');
      } else {
        // Criar
        const response = await fetch(`${API_URL}/leads`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            ...leadData,
            source: 'manual'
          })
        });

        if (!response.ok) throw new Error('Erro ao criar');
      }

      fetchLeads();
      setShowAddModal(false);
      setEditingLead(null);
    } catch (error) {
      alert('Erro ao salvar lead');
      console.error(error);
    }
  };

  const getSourceLabel = (source: string) => {
    const labels: Record<string, string> = {
      'form_contact': 'Formulário de Contato',
      'form_service': 'Formulário de Serviços',
      'sdr_chat': 'Chat SDR',
      'manual': 'Manual'
    };
    return labels[source] || source;
  };

  const getSourceBadgeColor = (source: string) => {
    const colors: Record<string, string> = {
      'form_contact': 'bg-blue-100 text-blue-800',
      'form_service': 'bg-green-100 text-green-800',
      'sdr_chat': 'bg-purple-100 text-purple-800',
      'manual': 'bg-gray-100 text-gray-800'
    };
    return colors[source] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-[#333333]">Gerenciamento de Leads</h2>
          <p className="text-[#666666] mt-1">
            {filteredLeads.length} lead{filteredLeads.length !== 1 ? 's' : ''} encontrado{filteredLeads.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-[#e5e5e5] text-[#333333] rounded-lg hover:bg-[#F5F5F5] transition-colors"
          >
            <Download size={20} />
            <span>Exportar Excel</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#D72638] text-white rounded-lg hover:bg-[#b91e2d] transition-colors"
          >
            <Plus size={20} />
            <span>Adicionar Lead</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-[#e5e5e5]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#666666]">Total de Leads</p>
              <p className="text-2xl text-[#333333] mt-1">{leads.length}</p>
            </div>
            <Users className="text-[#D72638]" size={32} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e5e5e5]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#666666]">Formulários</p>
              <p className="text-2xl text-[#333333] mt-1">
                {leads.filter(l => l.source.startsWith('form_')).length}
              </p>
            </div>
            <Mail className="text-blue-600" size={32} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e5e5e5]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#666666]">Chat SDR</p>
              <p className="text-2xl text-[#333333] mt-1">
                {leads.filter(l => l.source === 'sdr_chat').length}
              </p>
            </div>
            <MessageSquare className="text-purple-600" size={32} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e5e5e5]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#666666]">Enviados</p>
              <p className="text-2xl text-[#333333] mt-1">
                {leads.filter(l => l.sentToWebhook).length}
              </p>
            </div>
            <CheckCircle className="text-green-600" size={32} />
          </div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white p-4 rounded-lg border border-[#e5e5e5]">
        <div className="flex flex-wrap gap-4">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
              <input
                type="text"
                placeholder="Buscar por nome, email, telefone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
              />
            </div>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-[#666666]" />
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="px-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
            >
              <option value="all">Todas as Origens</option>
              <option value="form_contact">Formulário de Contato</option>
              <option value="form_service">Formulário de Serviços</option>
              <option value="sdr_chat">Chat SDR</option>
              <option value="manual">Manual</option>
            </select>
          </div>

          {/* Bulk Actions */}
          {selectedLeads.size > 0 && (
            <button
              onClick={() => handleSendToWebhook(Array.from(selectedLeads))}
              disabled={sending}
              className="flex items-center gap-2 px-4 py-2 bg-[#D72638] text-white rounded-lg hover:bg-[#b91e2d] transition-colors disabled:opacity-50"
            >
              <Send size={20} />
              <span>Enviar Selecionados ({selectedLeads.size})</span>
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638] mx-auto"></div>
            <p className="text-[#666666] mt-4">Carregando leads...</p>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-12 text-center">
            <AlertCircle className="mx-auto text-[#666666] mb-4" size={48} />
            <p className="text-[#666666]">Nenhum lead encontrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F5F5F5]">
                <tr>
                  <th className="p-4 text-left">
                    <input
                      type="checkbox"
                      checked={selectedLeads.size === filteredLeads.length}
                      onChange={handleSelectAll}
                      className="rounded border-[#e5e5e5]"
                    />
                  </th>
                  <th className="p-4 text-left text-sm text-[#666666]">Nome</th>
                  <th className="p-4 text-left text-sm text-[#666666]">Contato</th>
                  <th className="p-4 text-left text-sm text-[#666666]">Serviço/Mensagem</th>
                  <th className="p-4 text-left text-sm text-[#666666]">Origem</th>
                  <th className="p-4 text-left text-sm text-[#666666]">Data/Hora</th>
                  <th className="p-4 text-left text-sm text-[#666666]">Status</th>
                  <th className="p-4 text-left text-sm text-[#666666]">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="border-t border-[#e5e5e5] hover:bg-[#F5F5F5]/50">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedLeads.has(lead.id)}
                        onChange={() => handleSelectLead(lead.id)}
                        className="rounded border-[#e5e5e5]"
                      />
                    </td>
                    <td className="p-4">
                      <p className="text-[#333333]">{lead.name}</p>
                    </td>
                    <td className="p-4">
                      <div className="text-sm space-y-1">
                        {lead.email && (
                          <div className="flex items-center gap-1 text-[#666666]">
                            <Mail size={14} />
                            <span>{lead.email}</span>
                          </div>
                        )}
                        {lead.whatsapp && (
                          <div className="flex items-center gap-1 text-[#666666]">
                            <Phone size={14} />
                            <span>{lead.whatsapp}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-[#666666] max-w-xs">
                        {lead.service && <p className="font-medium text-[#333333]">{lead.service}</p>}
                        {lead.message && <p className="truncate">{lead.message}</p>}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${getSourceBadgeColor(lead.source)}`}>
                        {getSourceLabel(lead.source)}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-[#666666]">
                        <p>{new Date(lead.createdAt).toLocaleDateString('pt-BR')}</p>
                        <p className="text-xs">{new Date(lead.createdAt).toLocaleTimeString('pt-BR')}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      {lead.sentToWebhook ? (
                        <div className="flex items-center gap-1 text-green-600 text-sm">
                          <CheckCircle size={16} />
                          <span>Enviado</span>
                        </div>
                      ) : (
                        <div className="text-[#666666] text-sm">Pendente</div>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {!lead.sentToWebhook && (
                          <button
                            onClick={() => handleSendToWebhook([lead.id])}
                            title="Enviar para webhook"
                            className="p-2 text-[#D72638] hover:bg-[#D72638]/10 rounded transition-colors"
                          >
                            <Send size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setEditingLead(lead);
                            setShowAddModal(true);
                          }}
                          title="Editar"
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteLead(lead.id)}
                          title="Excluir"
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <LeadModal
          lead={editingLead}
          onSave={handleSaveLead}
          onClose={() => {
            setShowAddModal(false);
            setEditingLead(null);
          }}
        />
      )}
    </div>
  );
}

// Modal Component
function LeadModal({ lead, onSave, onClose }: { 
  lead: Lead | null; 
  onSave: (data: Partial<Lead>) => void; 
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    name: lead?.name || '',
    email: lead?.email || '',
    phone: lead?.phone || '',
    whatsapp: lead?.whatsapp || '',
    service: lead?.service || '',
    message: lead?.message || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-[#e5e5e5]">
          <h3 className="text-xl text-[#333333]">
            {lead ? 'Editar Lead' : 'Adicionar Lead'}
          </h3>
          <button onClick={onClose} className="text-[#666666] hover:text-[#D72638]">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-[#333333] mb-2">Nome *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="w-full px-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[#333333] mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
              />
            </div>
            <div>
              <label className="block text-sm text-[#333333] mb-2">WhatsApp</label>
              <input
                type="tel"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="w-full px-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-[#333333] mb-2">Serviço de Interesse</label>
            <input
              type="text"
              value={formData.service}
              onChange={(e) => setFormData({ ...formData, service: e.target.value })}
              className="w-full px-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
            />
          </div>

          <div>
            <label className="block text-sm text-[#333333] mb-2">Mensagem</label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D72638]"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-[#e5e5e5] text-[#666666] rounded-lg hover:bg-[#F5F5F5]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-[#D72638] text-white rounded-lg hover:bg-[#b91e2d]"
            >
              {lead ? 'Salvar Alterações' : 'Adicionar Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}