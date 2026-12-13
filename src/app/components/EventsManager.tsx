import { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, Edit2, MapPin, Users, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { getAuthHeaders } from '../utils/apiHeaders';

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: 'online' | 'presencial' | 'híbrido';
  spots: number;
  spotsAvailable: number;
  image?: string;
  checkoutUrl?: string;
  tags?: string[];
  instructor?: string;
  price?: number;
  status: 'active' | 'cancelled' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export function EventsManager() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: 'Online',
    type: 'online' as 'online' | 'presencial' | 'híbrido',
    spots: 30,
    instructor: '',
    price: 0,
    image: '',
    checkoutUrl: ''
  });

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_URL}/events?includeExpired=true`, {
        headers: getAuthHeaders(token)
      });

      if (!response.ok) throw new Error('Erro ao carregar eventos');

      const data = await response.json();
      setEvents(data.events || []);
    } catch (error) {
      console.error('Erro ao buscar eventos:', error);
      alert('Erro ao carregar eventos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('admin_token');
      const url = editingEvent 
        ? `${API_URL}/events/${editingEvent.id}`
        : `${API_URL}/events`;
      
      const response = await fetch(url, {
        method: editingEvent ? 'PUT' : 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({
          ...formData,
          spotsAvailable: formData.spots
        })
      });

      if (!response.ok) throw new Error('Erro ao salvar evento');

      alert(editingEvent ? 'Evento atualizado!' : 'Evento criado!');
      setShowModal(false);
      setEditingEvent(null);
      setImagePreview('');
      setFormData({
        title: '',
        description: '',
        date: '',
        time: '',
        location: 'Online',
        type: 'online',
        spots: 30,
        instructor: '',
        price: 0,
        image: '',
        checkoutUrl: ''
      });
      fetchEvents();
    } catch (error) {
      console.error('Erro ao salvar evento:', error);
      alert('Erro ao salvar evento');
    }
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setImagePreview(event.image || '');
    setFormData({
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time,
      location: event.location,
      type: event.type,
      spots: event.spots,
      instructor: event.instructor || '',
      price: event.price || 0,
      image: event.image || '',
      checkoutUrl: event.checkoutUrl || ''
    });
    setShowModal(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload to server
    setUploading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      const response = await fetch(`${API_URL}/events/upload-image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataUpload
      });

      if (!response.ok) throw new Error('Erro ao fazer upload');

      const data = await response.json();
      setFormData({ ...formData, image: data.url });
      console.log('✅ Upload concluído:', data.url);
    } catch (error) {
      console.error('Erro no upload:', error);
      alert('Erro ao fazer upload da imagem');
      setImagePreview('');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este evento?')) return;

    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_URL}/events/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token)
      });

      if (!response.ok) throw new Error('Erro ao deletar evento');

      alert('Evento deletado!');
      fetchEvents();
    } catch (error) {
      console.error('Erro ao deletar evento:', error);
      alert('Erro ao deletar evento');
    }
  };

  const isEventExpired = (eventDate: string) => {
    return new Date(eventDate) < new Date();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-[#333333]">Gerenciamento de Eventos</h2>
          <p className="text-[#666666] mt-1">
            {events.length} evento(s) cadastrado(s)
          </p>
        </div>
        <button
          onClick={() => {
            setEditingEvent(null);
            setImagePreview('');
            setFormData({
              title: '',
              description: '',
              date: '',
              time: '',
              location: 'Online',
              type: 'online',
              spots: 30,
              instructor: '',
              price: 0,
              image: '',
              checkoutUrl: ''
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#b91e2d] transition-colors"
        >
          <Plus size={20} />
          Novo Evento
        </button>
      </div>

      {/* Events Grid */}
      <div className="grid gap-6">
        {events.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-[#e5e5e5]">
            <Calendar className="mx-auto text-[#999999] mb-4" size={48} />
            <p className="text-[#666666]">Nenhum evento cadastrado ainda</p>
          </div>
        ) : (
          events.map((event) => {
            const expired = isEventExpired(event.date);
            return (
              <div
                key={event.id}
                className={`bg-white rounded-xl p-6 border ${
                  expired ? 'border-[#999999] opacity-60' : 'border-[#e5e5e5]'
                } hover:shadow-lg transition-shadow`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl text-[#333333] font-semibold">
                        {event.title}
                      </h3>
                      {expired && (
                        <span className="px-3 py-1 bg-[#999999] text-white text-xs rounded-full">
                          EXPIRADO
                        </span>
                      )}
                      {!expired && event.status === 'active' && (
                        <span className="px-3 py-1 bg-green-500 text-white text-xs rounded-full">
                          ATIVO
                        </span>
                      )}
                      {event.status === 'cancelled' && (
                        <span className="px-3 py-1 bg-red-500 text-white text-xs rounded-full">
                          CANCELADO
                        </span>
                      )}
                    </div>
                    <p className="text-[#666666] mb-4">{event.description}</p>

                    <div className="grid md:grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 text-[#666666]">
                        <Calendar size={18} className="text-[#D72638]" />
                        <span>
                          {new Date(event.date).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[#666666]">
                        <Clock size={18} className="text-[#D72638]" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#666666]">
                        <MapPin size={18} className="text-[#D72638]" />
                        <span>
                          {event.location} ({event.type})
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[#666666]">
                        <Users size={18} className="text-[#D72638]" />
                        <span>
                          {event.spotsAvailable}/{event.spots} vagas disponíveis
                        </span>
                      </div>
                    </div>

                    {event.instructor && (
                      <div className="mt-3 text-sm text-[#666666]">
                        <strong>Instrutor:</strong> {event.instructor}
                      </div>
                    )}

                    {event.price !== undefined && event.price > 0 && (
                      <div className="mt-2 text-sm font-semibold text-[#D72638]">
                        R$ {event.price.toFixed(2)}
                      </div>
                    )}

                    {event.tags && event.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {event.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 bg-[#F5F5F5] text-[#666666] text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleEdit(event)}
                      className="p-2 text-[#666666] hover:text-[#D72638] hover:bg-[#F5F5F5] rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Edit2 size={20} />
                    </button>
                    <button
                      onClick={() => handleDelete(event.id)}
                      className="p-2 text-[#666666] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Excluir"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="text-xs text-[#999999] pt-3 border-t border-[#e5e5e5]">
                  Criado em: {new Date(event.createdAt).toLocaleDateString('pt-BR')}{' '}
                  {new Date(event.createdAt).toLocaleTimeString('pt-BR')}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-2xl text-[#333333] mb-6">
                {editingEvent ? 'Editar Evento' : 'Novo Evento'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[#333333] mb-2">
                    Título do Evento *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                    placeholder="Ex: Workshop de Google Ads Avançado"
                  />
                </div>

                <div>
                  <label className="block text-[#333333] mb-2">Descrição *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    required
                    rows={3}
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                    placeholder="Descrição do evento..."
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#333333] mb-2">Data *</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                      required
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#333333] mb-2">Horário *</label>
                    <input
                      type="time"
                      value={formData.time}
                      onChange={(e) =>
                        setFormData({ ...formData, time: e.target.value })
                      }
                      required
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#333333] mb-2">Tipo *</label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          type: e.target.value as 'online' | 'presencial' | 'híbrido'
                        })
                      }
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                    >
                      <option value="online">Online</option>
                      <option value="presencial">Presencial</option>
                      <option value="híbrido">Híbrido</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#333333] mb-2">Local</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) =>
                        setFormData({ ...formData, location: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                      placeholder="Ex: Zoom, São Paulo - SP"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#333333] mb-2">
                      Total de Vagas *
                    </label>
                    <input
                      type="number"
                      value={formData.spots}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          spots: parseInt(e.target.value)
                        })
                      }
                      min="1"
                      required
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#333333] mb-2">
                      Preço (R$)
                    </label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          price: parseFloat(e.target.value)
                        })
                      }
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                      placeholder="0.00 para gratuito"
                    />
                  </div>
                </div>

                {/* Upload de Imagem */}
                <div>
                  <label className="block text-[#333333] mb-2">
                    Imagem de Capa * {uploading && '(Fazendo upload...)'}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                  />
                  {imagePreview && (
                    <div className="mt-3">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    </div>
                  )}
                </div>

                {/* Link de Compra */}
                <div>
                  <label className="block text-[#333333] mb-2">
                    Link de Compra/Inscrição *
                  </label>
                  <input
                    type="url"
                    value={formData.checkoutUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, checkoutUrl: e.target.value })
                    }
                    required
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                    placeholder="Ex: https://pay.hotmart.com/..."
                  />
                </div>

                <div>
                  <label className="block text-[#333333] mb-2">Instrutor</label>
                  <input
                    type="text"
                    value={formData.instructor}
                    onChange={(e) =>
                      setFormData({ ...formData, instructor: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                    placeholder="Ex: Matheus Conti"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingEvent(null);
                      setImagePreview('');
                    }}
                    className="flex-1 px-6 py-3 border-2 border-[#e5e5e5] text-[#666666] rounded-lg hover:bg-[#F5F5F5] transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-[#D72638] text-white rounded-lg hover:bg-[#b91e2d] transition-colors"
                  >
                    {editingEvent ? 'Atualizar' : 'Criar'} Evento
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}