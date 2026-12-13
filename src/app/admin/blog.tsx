import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Search, Calendar, X, Sparkles, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { ArticleGenerator } from '../components/article-generator';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt: string;
  fileName: string;
  metaTitle: string;
  metaDescription: string;
  author: string;
  publishedAt?: string;
  status: 'draft' | 'scheduled' | 'published';
  scheduledFor?: string;
  readTime: number;
  createdAt: string;
  updatedAt: string;
}

export default function BlogAdmin() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImageAlt, setCoverImageAlt] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [author, setAuthor] = useState('Grupo Mercatta');
  const [readTime, setReadTime] = useState(5);
  const [status, setStatus] = useState<'draft' | 'scheduled' | 'published'>('draft');
  const [scheduledFor, setScheduledFor] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const response = await fetch(`${API_URL}/blog/posts`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      setImagePreview('');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione um arquivo de imagem válido');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 5MB');
      return;
    }

    setSelectedFile(file);
    setError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setTitle('');
    setExcerpt('');
    setContent('');
    setCoverImageAlt('');
    setMetaTitle('');
    setMetaDescription('');
    setAuthor('Grupo Mercatta');
    setReadTime(5);
    setStatus('draft');
    setScheduledFor('');
    setSelectedFile(null);
    setImagePreview('');
    setEditingPost(null);
    setIsCreating(false);
    setError('');
  };

  const startCreate = () => {
    resetForm();
    setIsCreating(true);
  };

  const startEdit = (post: BlogPost) => {
    setEditingPost(post);
    setIsCreating(true);
    setTitle(post.title);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setCoverImageAlt(post.coverImageAlt);
    setMetaTitle(post.metaTitle);
    setMetaDescription(post.metaDescription);
    setAuthor(post.author);
    setReadTime(post.readTime);
    setStatus(post.status);
    setScheduledFor(post.scheduledFor || '');
    setImagePreview(post.coverImage);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      setError('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    if (!editingPost && !selectedFile) {
      setError('Por favor, selecione uma imagem de capa');
      return;
    }

    if (status === 'scheduled' && !scheduledFor) {
      setError('Por favor, defina a data de publicação agendada');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('slug', generateSlug(title));
      formData.append('excerpt', excerpt.trim());
      formData.append('content', content.trim());
      formData.append('coverImageAlt', coverImageAlt.trim() || title);
      formData.append('metaTitle', metaTitle.trim() || title);
      formData.append('metaDescription', metaDescription.trim() || excerpt);
      formData.append('author', author.trim());
      formData.append('readTime', readTime.toString());
      formData.append('status', status);
      if (scheduledFor) {
        formData.append('scheduledFor', scheduledFor);
      }
      if (selectedFile) {
        formData.append('file', selectedFile);
      }

      const url = editingPost 
        ? `${API_URL}/blog/posts/${editingPost.id}`
        : `${API_URL}/blog/posts`;
      
      const method = editingPost ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erro ao salvar');
      }

      setSuccess(`Artigo ${editingPost ? 'atualizado' : 'criado'} com sucesso!`);
      resetForm();
      await loadPosts();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      console.error('Save error:', err);
      setError(err.message || 'Erro ao salvar artigo');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: BlogPost) => {
    if (!confirm(`Tem certeza que deseja excluir o artigo "${post.title}"?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/blog/posts/${post.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (!response.ok) {
        throw new Error('Erro ao excluir');
      }

      setSuccess('Artigo excluído com sucesso!');
      await loadPosts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Erro ao excluir artigo');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (post: BlogPost) => {
    if (post.status === 'published') {
      return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">Publicado</span>;
    }
    if (post.status === 'scheduled') {
      return <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">Agendado</span>;
    }
    return <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm">Rascunho</span>;
  };

  // Quill editor configuration
  const quillModules = {
    toolbar: [
      [{ 'header': [2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ]
  };

  const quillFormats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'align',
    'link', 'image'
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl text-[#333333] mb-2">Gerenciar Blog</h2>
          <p className="text-[#666666]">
            Crie e gerencie artigos do blog com publicação automática
          </p>
        </div>
        <div className="flex gap-3">
          <ArticleGenerator onArticleGenerated={loadPosts} />
          {!isCreating && (
            <button
              onClick={startCreate}
              className="bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors"
            >
              + Novo Artigo
            </button>
          )}
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3">
          <CheckCircle className="text-green-600" size={24} />
          <p className="text-green-800">{success}</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3">
          <AlertCircle className="text-red-600" size={24} />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Create/Edit Form */}
      {isCreating && (
        <div className="bg-white border-2 border-[#D72638] rounded-lg p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl text-[#333333]">
              {editingPost ? 'Editar Artigo' : 'Novo Artigo'}
            </h3>
            <button
              onClick={resetForm}
              className="text-[#666666] hover:text-[#D72638] transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-[#333333] mb-2">
                Título do Artigo *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Como criar uma estratégia de marketing digital"
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                required
              />
              {title && (
                <p className="text-sm text-[#666666] mt-1">
                  Slug: {generateSlug(title)}
                </p>
              )}
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-[#333333] mb-2">
                Resumo (Excerpt) *
              </label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Breve descrição do artigo (máx. 160 caracteres)"
                rows={3}
                maxLength={160}
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                required
              />
              <p className="text-sm text-[#666666] mt-1">
                {excerpt.length}/160 caracteres
              </p>
            </div>

            {/* Cover Image */}
            <div>
              <label className="block text-[#333333] mb-2">
                Imagem de Capa {!editingPost && '*'}
              </label>
              <div className="border-2 border-dashed border-[#e5e5e5] rounded-lg p-8 text-center hover:border-[#D72638] transition-colors">
                <input
                  id="file-input"
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="file-input" className="cursor-pointer">
                  {imagePreview ? (
                    <div className="space-y-4">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-w-full max-h-[300px] object-contain mx-auto border border-[#e5e5e5] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedFile(null);
                          setImagePreview('');
                        }}
                        className="text-[#D72638] hover:underline"
                      >
                        Trocar imagem
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="text-[#999999] mb-4 mx-auto" size={48} />
                      <p className="text-[#333333] mb-2">
                        Clique para selecionar uma imagem
                      </p>
                      <p className="text-[#999999] text-sm">
                        PNG, JPG ou WebP • Máximo 5MB • Recomendado: 1200x630px
                      </p>
                    </>
                  )}
                </label>
              </div>
            </div>

            {/* Image Alt Text */}
            <div>
              <label className="block text-[#333333] mb-2">
                Texto Alternativo da Imagem (Alt Text)
              </label>
              <input
                type="text"
                value={coverImageAlt}
                onChange={(e) => setCoverImageAlt(e.target.value)}
                placeholder="Descrição da imagem para SEO e acessibilidade"
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-[#333333] mb-2">
                Conteúdo do Artigo *
              </label>
              <div className="border border-[#e5e5e5] rounded-lg overflow-hidden">
                <ReactQuill
                  value={content}
                  onChange={setContent}
                  placeholder="Digite o conteúdo do artigo..."
                  modules={quillModules}
                  formats={quillFormats}
                  theme="snow"
                  style={{ minHeight: '400px', fontFamily: 'Arial, sans-serif' }}
                />
              </div>
              <p className="text-sm text-[#666666] mt-1">
                Use a barra de ferramentas para formatar o texto com títulos, negrito, listas, etc.
              </p>
            </div>

            {/* SEO Fields */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[#333333] mb-2">
                  Meta Título (SEO)
                </label>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="Deixe vazio para usar o título do artigo"
                  maxLength={60}
                  className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                />
                <p className="text-sm text-[#666666] mt-1">
                  {metaTitle.length}/60 caracteres
                </p>
              </div>

              <div>
                <label className="block text-[#333333] mb-2">
                  Meta Descrição (SEO)
                </label>
                <input
                  type="text"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Deixe vazio para usar o resumo"
                  maxLength={160}
                  className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                />
                <p className="text-sm text-[#666666] mt-1">
                  {metaDescription.length}/160 caracteres
                </p>
              </div>
            </div>

            {/* Author and Read Time */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[#333333] mb-2">
                  Autor
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Nome do autor"
                  className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                />
              </div>

              <div>
                <label className="block text-[#333333] mb-2">
                  Tempo de Leitura (minutos)
                </label>
                <input
                  type="number"
                  value={readTime}
                  onChange={(e) => setReadTime(parseInt(e.target.value) || 5)}
                  min="1"
                  max="60"
                  className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                />
              </div>
            </div>

            {/* Status and Scheduling */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[#333333] mb-2">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                >
                  <option value="draft">Rascunho</option>
                  <option value="scheduled">Agendado</option>
                  <option value="published">Publicado</option>
                </select>
              </div>

              {status === 'scheduled' && (
                <div>
                  <label className="block text-[#333333] mb-2">
                    Data de Publicação
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className="w-full px-4 py-3 border border-[#e5e5e5] rounded-lg focus:outline-none focus:border-[#D72638]"
                  />
                </div>
              )}
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors disabled:bg-[#CCCCCC] disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Salvando...
                  </>
                ) : (
                  <>
                    <CheckCircle size={20} />
                    {editingPost ? 'Atualizar' : 'Publicar'} Artigo
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 border border-[#e5e5e5] rounded-lg hover:bg-[#F5F5F5] transition-colors text-[#666666]"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Posts List */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638]"></div>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 border border-[#e5e5e5] rounded-lg">
          <p className="text-[#666666] mb-4">Nenhum artigo criado ainda</p>
          <button
            onClick={startCreate}
            className="bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors"
          >
            Criar primeiro artigo
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className="border border-[#e5e5e5] rounded-lg p-6 hover:border-[#D72638] transition-colors"
            >
              <div className="flex gap-6">
                {/* Cover Image */}
                <div className="w-48 h-32 flex-shrink-0">
                  <img
                    src={post.coverImage}
                    alt={post.coverImageAlt}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-[#333333] mb-2">{post.title}</h3>
                      <p className="text-[#666666] text-sm line-clamp-2">
                        {post.excerpt}
                      </p>
                    </div>
                    {getStatusBadge(post)}
                  </div>

                  <div className="flex items-center gap-4 text-sm text-[#666666] mb-4">
                    <span>Por {post.author}</span>
                    <span>•</span>
                    <span>{post.readTime} min</span>
                    {post.publishedAt && (
                      <>
                        <span>•</span>
                        <span>{formatDate(post.publishedAt)}</span>
                      </>
                    )}
                    {post.scheduledFor && post.status === 'scheduled' && (
                      <>
                        <span>•</span>
                        <span className="text-blue-600">
                          Agendado para {formatDate(post.scheduledFor)}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex gap-3">
                    {post.status === 'published' && (
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-2"
                      >
                        <Eye size={16} />
                        Visualizar
                      </a>
                    )}
                    <button
                      onClick={() => startEdit(post)}
                      className="bg-green-50 text-green-600 px-4 py-2 rounded-lg hover:bg-green-100 transition-colors flex items-center gap-2"
                    >
                      <Edit2 size={16} />
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(post)}
                      className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors flex items-center gap-2"
                    >
                      <Trash2 size={16} />
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}