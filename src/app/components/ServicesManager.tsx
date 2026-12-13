import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Upload, X, Sparkles } from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { getAuthHeaders, getUploadHeaders } from '../utils/apiHeaders';
import { migrateServicesToBackend } from '../utils/migrateServices';

interface Service {
  id: string;
  name: string;
  desc: string;
  imageUrl?: string;
  imageFileName?: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export function ServicesManager() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  // Buscar serviços do backend
  useEffect(() => {
    initializeServices();
  }, []);

  const initializeServices = async () => {
    // Primeiro, tentar migrar serviços do localStorage
    await migrateServicesToBackend();
    
    // Depois buscar do backend
    await fetchServices();
  };

  const fetchServices = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('admin_token');
      
      const response = await fetch(`${API_URL}/services`, {
        headers: getAuthHeaders(token)
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar serviços');
      }

      const data = await response.json();
      setServices(data.services || []);
    } catch (error) {
      console.error('Erro ao buscar serviços:', error);
      alert('Erro ao carregar serviços');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingService({
      id: '',
      name: '',
      desc: '',
      imageUrl: '',
      imageFileName: '',
      status: 'active'
    });
    setIsModalOpen(true);
  };

  const handleEdit = (service: Service) => {
    setEditingService({ ...service });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja deletar este serviço?')) {
      return;
    }

    try {
      const token = localStorage.getItem('admin_token');
      
      const response = await fetch(`${API_URL}/services/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token)
      });

      if (!response.ok) {
        throw new Error('Erro ao deletar serviço');
      }

      alert('Serviço deletado!');
      fetchServices();
    } catch (error) {
      console.error('Erro ao deletar serviço:', error);
      alert('Erro ao deletar serviço');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tamanho (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 5MB.');
      return;
    }

    // Validar tipo
    if (!file.type.startsWith('image/')) {
      alert('Apenas imagens são permitidas.');
      return;
    }

    setUploadingImage(true);

    try {
      const token = localStorage.getItem('admin_token');
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_URL}/services/upload-image`, {
        method: 'POST',
        headers: getUploadHeaders(token),
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const data = await response.json();
      console.log('✅ Upload concluído:', data.url);

      if (editingService) {
        setEditingService({
          ...editingService,
          imageUrl: data.url,
          imageFileName: data.fileName
        });
      }

      alert('Imagem enviada com sucesso!');
    } catch (error) {
      console.error('Erro no upload:', error);
      alert('Erro ao fazer upload da imagem');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    if (editingService) {
      setEditingService({
        ...editingService,
        imageUrl: '',
        imageFileName: ''
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;

    if (!editingService.name || !editingService.desc) {
      alert('Preencha nome e descrição');
      return;
    }

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('admin_token');
      const isNew = !editingService.id;

      const payload = {
        name: editingService.name,
        desc: editingService.desc,
        imageUrl: editingService.imageUrl || '',
        imageFileName: editingService.imageFileName || '',
        status: editingService.status
      };

      const url = isNew 
        ? `${API_URL}/services`
        : `${API_URL}/services/${editingService.id}`;

      const response = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Erro ao salvar serviço');
      }

      alert('Serviço salvo com sucesso!');
      setIsModalOpen(false);
      setEditingService(null);
      fetchServices();
    } catch (error) {
      console.error('Erro ao salvar serviço:', error);
      alert('Erro ao salvar serviço');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingService(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638]"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#e5e5e5] overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#D72638] to-[#B71C1C] p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl text-white mb-2">Gerenciar Serviços</h2>
            <p className="text-white/90">Adicione, edite ou remova serviços do site</p>
          </div>
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 bg-white text-[#D72638] px-6 py-3 rounded-lg hover:bg-white/90 transition-colors"
          >
            <Plus size={20} />
            Novo Serviço
          </button>
        </div>
      </div>

      {/* Services List */}
      <div className="p-6">
        {services.length === 0 ? (
          <div className="text-center py-12">
            <Sparkles size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 mb-4">Nenhum serviço cadastrado ainda</p>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center gap-2 bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors"
            >
              <Plus size={20} />
              Criar Primeiro Serviço
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {services.map((service) => (
              <div
                key={service.id}
                className="border border-[#e5e5e5] rounded-lg p-4 hover:border-[#D72638] transition-colors"
              >
                <div className="flex gap-4">
                  {/* Image */}
                  {service.imageUrl && (
                    <div className="w-32 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={service.imageUrl}
                        alt={service.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-grow">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-semibold text-[#333333]">
                          {service.name}
                        </h3>
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs ${
                            service.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {service.status === 'active' ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(service)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Editar"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(service.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Deletar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    <p className="text-[#666666] text-sm line-clamp-2">
                      {service.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && editingService && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#D72638] to-[#B71C1C] p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl text-white">
                  {editingService.id ? 'Editar Serviço' : 'Novo Serviço'}
                </h3>
                <button
                  onClick={handleCancel}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Nome */}
              <div>
                <label className="block text-sm font-medium text-[#333333] mb-2">
                  Nome do Serviço *
                </label>
                <input
                  type="text"
                  value={editingService.name}
                  onChange={(e) =>
                    setEditingService({ ...editingService, name: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
                  placeholder="Ex: Mercatta One"
                  required
                />
              </div>

              {/* Descrição */}
              <div>
                <label className="block text-sm font-medium text-[#333333] mb-2">
                  Descrição *
                </label>
                <textarea
                  value={editingService.desc}
                  onChange={(e) =>
                    setEditingService({ ...editingService, desc: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
                  placeholder="Descreva o serviço..."
                  rows={4}
                  required
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-[#333333] mb-2">
                  Status
                </label>
                <select
                  value={editingService.status}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      status: e.target.value as 'active' | 'inactive'
                    })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
                >
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                </select>
              </div>

              {/* Upload de Imagem */}
              <div>
                <label className="block text-sm font-medium text-[#333333] mb-2">
                  Imagem do Serviço
                </label>

                {editingService.imageUrl ? (
                  <div className="relative">
                    <img
                      src={editingService.imageUrl}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <label className="block">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                    <div className="border-2 border-dashed border-[#e5e5e5] rounded-lg p-8 text-center cursor-pointer hover:border-[#D72638] transition-colors">
                      {uploadingImage ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D72638]"></div>
                          <p className="text-sm text-[#666666]">Enviando...</p>
                        </div>
                      ) : (
                        <>
                          <Upload className="mx-auto mb-2 text-[#D72638]" size={32} />
                          <p className="text-sm text-[#666666]">
                            Clique para fazer upload da imagem
                          </p>
                          <p className="text-xs text-[#999999] mt-1">
                            PNG, JPG até 5MB
                          </p>
                        </>
                      )}
                    </div>
                  </label>
                )}
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 px-6 py-3 border-2 border-[#e5e5e5] text-[#666666] rounded-lg hover:bg-[#F5F5F5] transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-[#D72638] text-white rounded-lg hover:bg-[#B71C1C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Salvando...' : 'Salvar Serviço'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}