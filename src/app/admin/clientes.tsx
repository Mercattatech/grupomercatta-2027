import { useState, useEffect } from 'react';
import { Upload, Trash2, Image as ImageIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Client {
  id: string;
  name: string;
  logoUrl: string;
  fileName: string;
  createdAt: string;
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

      const response = await fetch(`${API_URL}/clients/upload`, {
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
              {clients.map((client) => (
                <div
                  key={client.id}
                  className="border border-[#e5e5e5] rounded-lg p-4 hover:border-[#D72638] transition-colors group"
                >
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
                  <button
                    onClick={() => handleDelete(client)}
                    className="w-full bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 size={16} />
                    Excluir
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}