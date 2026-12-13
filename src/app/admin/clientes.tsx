import { useState, useEffect } from 'react';
import { Upload, Trash2, Image as ImageIcon, AlertCircle, CheckCircle, Edit2, X, ChevronUp, ChevronDown, GripVertical } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Client {
  id: string;
  name: string;
  logoUrl: string;
  fileName: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export default function ClientesAdmin() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [clientName, setClientName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
  
  // Edit states
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editName, setEditName] = useState('');
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState<string>('');
  const [editDimensions, setEditDimensions] = useState<{ width: number; height: number } | null>(null);
  const [updating, setUpdating] = useState(false);

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/clients`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (!response.ok) {
        throw new Error('Erro ao carregar clientes');
      }

      const data = await response.json();
      setClients(data.clients || []);
    } catch (err: any) {
      console.error('Error loading clients:', err);
      setError(err.message || 'Erro ao carregar clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      setImagePreview('');
      setImageDimensions(null);
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione um arquivo de imagem válido');
      return;
    }

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 5MB');
      return;
    }

    setSelectedFile(file);
    setError('');

    // Create preview and check dimensions
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setImageDimensions({ width: img.width, height: img.height });
        
        // Validate dimensions
        if (img.width !== 800 || img.height !== 300) {
          setError(`A imagem deve ter exatamente 800x300 pixels. Sua imagem: ${img.width}x${img.height}px`);
        } else {
          setError('');
        }
      };
      img.src = event.target?.result as string;
      setImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedFile || !clientName.trim()) {
      setError('Por favor, preencha o nome do cliente e selecione uma imagem');
      return;
    }

    if (imageDimensions && (imageDimensions.width !== 800 || imageDimensions.height !== 300)) {
      setError('A imagem deve ter exatamente 800x300 pixels');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('name', clientName.trim());

      const response = await fetch(`${API_URL}/clients`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erro ao fazer upload');
      }

      const data = await response.json();
      
      setSuccess(`Logo de ${clientName} adicionado com sucesso!`);
      setClientName('');
      setSelectedFile(null);
      setImagePreview('');
      setImageDimensions(null);
      
      // Reset file input
      const fileInput = document.getElementById('file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      // Reload clients
      await loadClients();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Erro ao fazer upload do logo');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (client: Client) => {
    if (!confirm(`Tem certeza que deseja excluir o logo de ${client.name}?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/clients/${client.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erro ao excluir');
      }

      setSuccess(`Logo de ${client.name} excluído com sucesso!`);
      await loadClients();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      console.error('Delete error:', err);
      setError(err.message || 'Erro ao excluir logo');
    }
  };

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setEditFile(null);
      setEditPreview('');
      setEditDimensions(null);
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione um arquivo de imagem válido');
      return;
    }

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 5MB');
      return;
    }

    setEditFile(file);
    setError('');

    // Create preview and check dimensions
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setEditDimensions({ width: img.width, height: img.height });
        
        // Validate dimensions
        if (img.width !== 800 || img.height !== 300) {
          setError(`A imagem deve ter exatamente 800x300 pixels. Sua imagem: ${img.width}x${img.height}px`);
        } else {
          setError('');
        }
      };
      img.src = event.target?.result as string;
      setEditPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editName.trim()) {
      setError('Por favor, preencha o nome do cliente');
      return;
    }

    // If file is selected, validate dimensions
    if (editFile && editDimensions && (editDimensions.width !== 800 || editDimensions.height !== 300)) {
      setError('A imagem deve ter exatamente 800x300 pixels');
      return;
    }

    if (!editingClient) return;

    try {
      setUpdating(true);
      setError('');
      setSuccess('');

      const formData = new FormData();
      formData.append('name', editName.trim());
      if (editFile) {
        formData.append('file', editFile);
      }

      const response = await fetch(`${API_URL}/clients/${editingClient.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erro ao atualizar');
      }

      setSuccess(`Cliente ${editName} atualizado com sucesso!`);
      
      // Reset edit state
      setEditingClient(null);
      setEditName('');
      setEditFile(null);
      setEditPreview('');
      setEditDimensions(null);

      // Reload clients
      await loadClients();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      console.error('Update error:', err);
      setError(err.message || 'Erro ao atualizar cliente');
    } finally {
      setUpdating(false);
    }
  };

  const startEdit = (client: Client) => {
    setEditingClient(client);
    setEditName(client.name);
    setEditFile(null);
    setEditPreview('');
    setEditDimensions(null);
    setError('');
  };

  const cancelEdit = () => {
    setEditingClient(null);
    setEditName('');
    setEditFile(null);
    setEditPreview('');
    setEditDimensions(null);
    setError('');
  };

  const moveClient = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex < 0 || newIndex >= clients.length) {
      return;
    }

    // Create new array with swapped items
    const newClients = [...clients];
    [newClients[index], newClients[newIndex]] = [newClients[newIndex], newClients[index]];
    
    // Update local state immediately for better UX
    setClients(newClients);

    // Send reorder to server
    try {
      const orderedIds = newClients.map(c => c.id);
      
      const response = await fetch(`${API_URL}/clients/reorder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ orderedIds })
      });

      if (!response.ok) {
        throw new Error('Erro ao reordenar');
      }

      setSuccess('Ordem atualizada com sucesso!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err: any) {
      console.error('Reorder error:', err);
      setError(err.message || 'Erro ao reordenar clientes');
      // Reload to restore correct order
      await loadClients();
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-[#333333] mb-2">Gerenciar Logos de Clientes</h1>
          <p className="text-[#666666]">
            Adicione e gerencie os logos das empresas que confiam no Grupo Mercatta
          </p>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
            <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-green-800">{success}</p>
          </div>
        )}

        {/* Upload Form */}
        <div className="bg-white rounded-xl shadow-sm p-8 mb-8">
          <h2 className="text-[#333333] mb-6">Adicionar Novo Cliente</h2>
          
          <form onSubmit={handleUpload} className="space-y-6">
            <div>
              <label className="block text-[#333333] mb-2">
                Nome do Cliente *
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ex: Coca-Cola"
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                required
              />
            </div>

            <div>
              <label className="block text-[#333333] mb-2">
                Logo (800x300 pixels) *
              </label>
              <div className="border-2 border-dashed border-[#e5e5e5] rounded-lg p-8 text-center hover:border-[#D72638] transition-colors">
                <input
                  id="file-input"
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="file-input"
                  className="cursor-pointer flex flex-col items-center"
                >
                  {imagePreview ? (
                    <div className="space-y-4">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-w-[400px] max-h-[150px] object-contain border border-[#e5e5e5] rounded-lg"
                      />
                      {imageDimensions && (
                        <div className="space-y-1">
                          <p className={`text-sm ${imageDimensions.width === 800 && imageDimensions.height === 300 ? 'text-green-600' : 'text-red-600'}`}>
                            Dimensões: {imageDimensions.width}x{imageDimensions.height}px
                          </p>
                          {(imageDimensions.width === 800 && imageDimensions.height === 300) && (
                            <p className="text-green-600 flex items-center justify-center gap-2">
                              <CheckCircle size={16} />
                              Dimensões corretas! ✨
                            </p>
                          )}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedFile(null);
                          setImagePreview('');
                          setImageDimensions(null);
                          const fileInput = document.getElementById('file-input') as HTMLInputElement;
                          if (fileInput) fileInput.value = '';
                        }}
                        className="text-[#D72638] hover:underline"
                      >
                        Trocar imagem
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="text-[#999999] mb-4" size={48} />
                      <p className="text-[#333333] mb-2">
                        Clique para selecionar uma imagem
                      </p>
                      <p className="text-[#999999] text-sm">
                        PNG, JPG ou WebP • Máximo 5MB • Exatamente 800x300 pixels
                      </p>
                    </>
                  )}
                </label>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-3">
                <p className="text-blue-800 text-sm">
                  📐 <strong>Tamanho ideal:</strong> 800x300 pixels (proporção 8:3)<br/>
                  📏 Esta dimensão preenche perfeitamente o card e fica proporcional na homepage<br/>
                  💡 Use fundo transparente (PNG) para melhor resultado
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading || !selectedFile || !clientName.trim() || (imageDimensions !== null && (imageDimensions.width !== 800 || imageDimensions.height !== 300))}
              className="w-full bg-[#D72638] text-white px-8 py-4 rounded-lg hover:bg-[#B71C1C] transition-colors disabled:bg-[#CCCCCC] disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Enviando...
                </>
              ) : (
                <>
                  <Upload size={20} />
                  Adicionar Cliente
                </>
              )}
            </button>
          </form>
        </div>

        {/* Clients List */}
        <div className="bg-white rounded-xl shadow-sm p-8">
          <h2 className="text-[#333333] mb-6">
            Clientes Cadastrados ({clients.length})
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638]"></div>
            </div>
          ) : clients.length === 0 ? (
            <div className="text-center py-12">
              <ImageIcon className="text-[#CCCCCC] mx-auto mb-4" size={64} />
              <p className="text-[#999999]">
                Nenhum cliente cadastrado ainda. Adicione o primeiro logo acima!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {clients.map((client, index) => (
                editingClient?.id === client.id ? (
                  // Edit Mode
                  <div
                    key={client.id}
                    className="col-span-2 md:col-span-3 lg:col-span-4 border-2 border-[#D72638] rounded-lg p-6 bg-[#FFF5F5]"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-[#333333]">Editar Cliente</h3>
                      <button
                        onClick={cancelEdit}
                        className="text-[#666666] hover:text-[#D72638] transition-colors"
                      >
                        <X size={24} />
                      </button>
                    </div>

                    <form onSubmit={handleUpdate} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Current Logo */}
                        <div>
                          <label className="block text-[#333333] mb-2">
                            Logo Atual
                          </label>
                          <div className="aspect-square bg-white rounded-lg flex items-center justify-center overflow-hidden border border-[#e5e5e5] p-4">
                            <img
                              src={client.logoUrl}
                              alt={client.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        </div>

                        {/* New Logo */}
                        <div>
                          <label className="block text-[#333333] mb-2">
                            Novo Logo (opcional - 800x300px)
                          </label>
                          <div className="border-2 border-dashed border-[#e5e5e5] rounded-lg p-6 text-center hover:border-[#D72638] transition-colors h-full flex flex-col justify-center">
                            <input
                              id="edit-file-input"
                              type="file"
                              accept="image/png,image/jpeg,image/jpg,image/webp"
                              onChange={handleEditFileChange}
                              className="hidden"
                            />
                            <label
                              htmlFor="edit-file-input"
                              className="cursor-pointer flex flex-col items-center"
                            >
                              {editPreview ? (
                                <div className="space-y-3">
                                  <img
                                    src={editPreview}
                                    alt="Preview"
                                    className="max-w-[200px] max-h-[100px] object-contain border border-[#e5e5e5] rounded-lg"
                                  />
                                  {editDimensions && (
                                    <p className={`text-sm ${editDimensions.width === 800 && editDimensions.height === 300 ? 'text-green-600' : 'text-red-600'}`}>
                                      {editDimensions.width}x{editDimensions.height}px
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <>
                                  <Upload className="text-[#999999] mb-3" size={36} />
                                  <p className="text-[#666666] text-sm">
                                    Clique para trocar o logo
                                  </p>
                                </>
                              )}
                            </label>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[#333333] mb-2">
                          Nome do Cliente *
                        </label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Ex: Coca-Cola"
                          className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                          required
                        />
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="submit"
                          disabled={updating || !editName.trim() || (editFile && editDimensions && (editDimensions.width !== 800 || editDimensions.height !== 300))}
                          className="flex-1 bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors disabled:bg-[#CCCCCC] disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {updating ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                              Salvando...
                            </>
                          ) : (
                            <>
                              <CheckCircle size={20} />
                              Salvar Alterações
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="px-6 py-3 border border-[#e5e5e5] rounded-lg hover:bg-[#F5F5F5] transition-colors text-[#666666]"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  // View Mode
                  <div
                    key={client.id}
                    className="border border-[#e5e5e5] rounded-lg p-4 hover:border-[#D72638] transition-colors group relative"
                  >
                    {/* Order Controls */}
                    <div className="absolute top-2 right-2 flex gap-1">
                      <button
                        onClick={() => moveClient(index, 'up')}
                        disabled={index === 0}
                        className="bg-white border border-[#e5e5e5] rounded p-1 hover:bg-[#F5F5F5] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Mover para cima"
                      >
                        <ChevronUp size={16} className="text-[#666666]" />
                      </button>
                      <button
                        onClick={() => moveClient(index, 'down')}
                        disabled={index === clients.length - 1}
                        className="bg-white border border-[#e5e5e5] rounded p-1 hover:bg-[#F5F5F5] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Mover para baixo"
                      >
                        <ChevronDown size={16} className="text-[#666666]" />
                      </button>
                    </div>

                    <div className="aspect-square bg-white rounded-lg mb-3 flex items-center justify-center overflow-hidden border border-[#e5e5e5]">
                      <img
                        src={client.logoUrl}
                        alt={client.name}
                        className="w-full h-full object-contain p-2"
                      />
                    </div>
                    <p className="text-[#333333] text-center mb-3 truncate" title={client.name}>
                      {client.name}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => startEdit(client)}
                        className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <Edit2 size={16} />
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(client)}
                        className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <Trash2 size={16} />
                        Excluir
                      </button>
                    </div>
                  </div>
                )
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}