import { useState, useRef } from 'react';
import { Upload, X, Trash2, Plus, Sparkles } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export interface ExponentialService {
  id: string;
  name: string;
  desc: string;
  imageUrl?: string;
  imageFileName?: string;
}

interface ServicesCMSProps {
  services: ExponentialService[];
  onSave: (services: ExponentialService[]) => void;
}

export function ServicesCMS({ services, onSave }: ServicesCMSProps) {
  const [editingService, setEditingService] = useState<ExponentialService | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyService: ExponentialService = {
    id: '',
    name: '',
    desc: '',
    imageUrl: '',
    imageFileName: ''
  };

  const handleAddNew = () => {
    setEditingService({ ...emptyService, id: Date.now().toString() });
    setIsAdding(true);
  };

  const handleEdit = (service: ExponentialService) => {
    setEditingService({ ...service });
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja deletar este serviço?')) {
      const updatedServices = services.filter(s => s.id !== id);
      onSave(updatedServices);
    }
  };

  const handleSave = () => {
    if (!editingService) return;

    if (!editingService.name || !editingService.desc) {
      alert('Preencha nome e descrição');
      return;
    }

    let updatedServices;
    if (isAdding) {
      updatedServices = [...services, editingService];
    } else {
      updatedServices = services.map(s => 
        s.id === editingService.id ? editingService : s
      );
    }

    onSave(updatedServices);
    setEditingService(null);
    setIsAdding(false);
  };

  const handleCancel = () => {
    setEditingService(null);
    setIsAdding(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 5MB.');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Apenas imagens são permitidas.');
      return;
    }

    setUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1/upload-image`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: formData
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const data = await response.json();

      if (editingService) {
        setEditingService({
          ...editingService,
          imageUrl: data.url,
          imageFileName: data.fileName
        });
      }

      alert('Imagem enviada com sucesso!');
    } catch (error) {
      console.error('Upload error:', error);
      alert('Erro ao fazer upload da imagem. Tente novamente.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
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

  return (
    <div className="bg-white rounded-xl border border-[#e5e5e5] overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#D72638] to-[#B71C1C] p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-white mb-2">Gerenciar Serviços Exponenciais</h3>
            <p className="text-white/80 text-sm">
              Adicione e edite os serviços com imagens
            </p>
          </div>
          <button
            onClick={handleAddNew}
            className="bg-white text-[#D72638] px-4 py-2 rounded-lg hover:bg-[#f5f5f5] transition-colors flex items-center gap-2"
          >
            <Plus size={20} />
            Novo Serviço
          </button>
        </div>
      </div>

      {/* Services List */}
      <div className="p-6">
        {services.length === 0 ? (
          <div className="text-center py-12 text-[#666666]">
            <Sparkles size={48} className="mx-auto mb-4 text-[#999999]" />
            <p>Nenhum serviço cadastrado. Clique em "Novo Serviço" para adicionar.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((service) => (
              <div 
                key={service.id}
                className="border border-[#e5e5e5] rounded-lg p-4 hover:border-[#D72638] transition-colors"
              >
                {service.imageUrl && (
                  <img 
                    src={service.imageUrl} 
                    alt={service.name}
                    className="w-full h-40 object-cover rounded-lg mb-3"
                  />
                )}
                <h4 className="text-[#333333] mb-2">{service.name}</h4>
                <p className="text-[#666666] text-sm mb-4 line-clamp-2">{service.desc}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(service)}
                    className="flex-1 bg-[#D72638] text-white px-3 py-2 rounded-lg hover:bg-[#B71C1C] transition-colors text-sm"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(service.id)}
                    className="bg-red-100 text-red-600 px-3 py-2 rounded-lg hover:bg-red-200 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#e5e5e5] p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[#333333]">
                  {isAdding ? 'Novo Serviço' : 'Editar Serviço'}
                </h3>
                <button
                  onClick={handleCancel}
                  className="text-[#666666] hover:text-[#333333]"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Image Upload */}
              <div>
                <label className="block text-[#666666] mb-2 text-sm">Imagem do Serviço</label>
                
                {/* Instruções de tamanho */}
                <div className="mb-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-blue-800 text-sm">
                    📐 <strong>Tamanho recomendado:</strong> 800x480px (proporção 5:3) ou 1200x720px para maior qualidade
                  </p>
                  <p className="text-blue-700 text-xs mt-1">
                    A imagem será exibida com 192px de altura nos cards. Formato PNG, JPG ou WebP até 5MB.
                  </p>
                </div>

                {editingService.imageUrl ? (
                  <div className="relative">
                    <img 
                      src={editingService.imageUrl} 
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <button
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg hover:bg-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="border-2 border-dashed border-[#e5e5e5] rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:border-[#D72638] transition-colors"
                    >
                      {uploadingImage ? (
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638] mx-auto mb-4"></div>
                          <p className="text-[#666666]">Enviando imagem...</p>
                        </div>
                      ) : (
                        <>
                          <Upload size={48} className="text-[#999999] mb-4" />
                          <p className="text-[#666666] mb-2">Clique para fazer upload</p>
                          <p className="text-[#999999] text-sm">PNG, JPG, GIF até 5MB</p>
                        </>
                      )}
                    </label>
                  </div>
                )}
              </div>

              {/* Name */}
              <div>
                <label className="block text-[#666666] mb-2 text-sm">Nome do Serviço</label>
                <input
                  type="text"
                  value={editingService.name}
                  onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                  className="w-full border border-[#e5e5e5] rounded-lg px-4 py-3 focus:border-[#D72638] focus:outline-none"
                  placeholder="Ex: Mercatta One"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[#666666] mb-2 text-sm">Descrição</label>
                <textarea
                  value={editingService.desc}
                  onChange={(e) => setEditingService({ ...editingService, desc: e.target.value })}
                  className="w-full border border-[#e5e5e5] rounded-lg px-4 py-3 focus:border-[#D72638] focus:outline-none resize-none"
                  rows={4}
                  placeholder="Descreva o serviço..."
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleSave}
                  className="flex-1 bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors"
                  disabled={uploadingImage}
                >
                  {isAdding ? 'Adicionar Serviço' : 'Salvar Alterações'}
                </button>
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 border border-[#e5e5e5] rounded-lg hover:bg-[#f5f5f5] transition-colors"
                  disabled={uploadingImage}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}