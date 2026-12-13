import { useState } from 'react';
import { Calendar, CheckCircle, AlertCircle, Send } from 'lucide-react';

export function MeetingForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const WEBHOOK_URL = 'https://n8neditor.mercattatech.com.br/webhook-test/33b83177-b68a-471b-a069-0e256c6cb1ba';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          company,
          message,
          source: 'Blog Article - Meeting Request',
          timestamp: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error('Erro ao enviar solicitação');
      }

      setSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setMessage('');

      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      console.error('Form submission error:', err);
      setError('Erro ao enviar. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-[#D72638] to-[#B71C1C] rounded-lg p-8 text-white">
      <div className="flex items-center gap-3 mb-4">
        <Calendar size={32} />
        <div>
          <h3 className="text-2xl mb-1">Agende uma Reunião</h3>
          <p className="opacity-90">
            Quer implementar essas estratégias na sua empresa? Fale com nossa equipe!
          </p>
        </div>
      </div>

      {success && (
        <div className="bg-green-500 text-white rounded-lg p-4 mb-6 flex items-center gap-3">
          <CheckCircle size={24} />
          <p>Solicitação enviada com sucesso! Entraremos em contato em breve.</p>
        </div>
      )}

      {error && (
        <div className="bg-white/20 backdrop-blur-sm border-2 border-white rounded-lg p-4 mb-6 flex items-center gap-3">
          <AlertCircle size={24} className="text-white" />
          <p className="text-white">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-white mb-2 text-sm">Nome Completo *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              required
              className="w-full px-4 py-3 rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-white"
            />
          </div>

          <div>
            <label className="block text-white mb-2 text-sm">Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              className="w-full px-4 py-3 rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-white"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-white mb-2 text-sm">Telefone / WhatsApp *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(00) 00000-0000"
              required
              className="w-full px-4 py-3 rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-white"
            />
          </div>

          <div>
            <label className="block text-white mb-2 text-sm">Empresa</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Nome da empresa"
              className="w-full px-4 py-3 rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-white mb-2 text-sm">Mensagem</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Conte-nos sobre seu projeto ou dúvidas..."
            rows={4}
            className="w-full px-4 py-3 rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-white resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-white text-[#D72638] px-8 py-4 rounded-lg hover:bg-[#F5F5F5] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#D72638]"></div>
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

      <p className="text-sm opacity-75 mt-4 text-center">
        Resposta em até 24 horas úteis
      </p>
    </div>
  );
}