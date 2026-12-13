import { useState } from 'react';
import { Calendar, CheckCircle, AlertCircle, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function MeetingForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const WEBHOOK_URL = 'https://n8nwebhook.mercattatech.com.br/webhook/33b83177-b68a-471b-a069-0e256c6cb1ba';
  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    const payload = {
      name,
      email,
      phone,
      whatsapp: phone,
      service: `Agendamento de Reunião - ${preferredDate}`,
      message: `Empresa: ${company || 'Não informado'}\nMensagem: ${message || 'Não informado'}\nData Preferida: ${preferredDate}`,
      source: 'form_meeting'
    };

    try {
      // Enviar para a API de leads
      const response = await fetch(`${API_URL}/leads`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Erro ao enviar');

      // Enviar também para o webhook N8N
      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          origem: 'site_mercatta_agendamento',
          createdAt: new Date().toISOString()
        })
      });

      // Redirecionar para página de obrigado
      navigate('/obrigado', { state: { name, service: 'Agendamento de Reunião' } });
    } catch (err: any) {
      console.error('Form submission error:', err);
      setError('Erro ao enviar. Por favor, tente novamente.');
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border-2 border-[#e5e5e5] rounded-lg overflow-hidden shadow-lg">
      {/* Header com fundo vermelho */}
      <div className="bg-gradient-to-br from-[#D72638] to-[#B71C1C] p-8 text-white">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
            <Calendar size={32} className="text-white" />
          </div>
          <div>
            <h3 className="text-2xl mb-1">Agende uma Reunião</h3>
            <p className="opacity-90">
              Quer implementar essas estratégias na sua empresa? Fale com nossa equipe!
            </p>
          </div>
        </div>
      </div>

      {/* Corpo do formulário com fundo branco */}
      <div className="p-8">
        {success && (
          <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 mb-6 flex items-center gap-3">
            <CheckCircle size={24} className="text-green-600 flex-shrink-0" />
            <p className="text-green-800">Solicitação enviada com sucesso! Entraremos em contato em breve.</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border-2 border-red-500 rounded-lg p-4 mb-6 flex items-center gap-3">
            <AlertCircle size={24} className="text-red-600 flex-shrink-0" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#333333] mb-2 text-sm">Nome Completo *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                required
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-[#333333] mb-2 text-sm">Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#333333] mb-2 text-sm">Telefone / WhatsApp *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(00) 00000-0000"
                required
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-[#333333] mb-2 text-sm">Empresa</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Nome da empresa"
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#333333] mb-2 text-sm">Mensagem</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Conte-nos sobre seu projeto ou dúvidas..."
              rows={4}
              className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#D72638] focus:border-transparent resize-none"
            />
          </div>

          {/* Campo de Data com Overlay Vermelho */}
          <div className="bg-gradient-to-br from-[#FFE5E8] to-[#FFD6DA] border-2 border-[#D72638] rounded-lg p-6 shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-[#D72638] rounded-full p-2">
                <Calendar size={20} className="text-white" />
              </div>
              <label className="block text-[#D72638] text-sm">
                Data Preferida para Reunião *
              </label>
            </div>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-[#D72638] rounded-lg text-[#333333] bg-white focus:outline-none focus:ring-2 focus:ring-[#B71C1C] focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D72638] text-white px-8 py-4 rounded-lg hover:bg-[#B71C1C] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Enviando...
              </>
            ) : (
              <>
                <Send size={20} />
                Solicitar Reunião
              </>
            )}
          </button>
        </form>

        <p className="text-sm text-[#666666] mt-4 text-center">
          Resposta em até 24 horas úteis
        </p>
      </div>
    </div>
  );
}