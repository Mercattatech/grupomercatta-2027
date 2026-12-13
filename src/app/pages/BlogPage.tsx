import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { ChatBot } from '../components/ChatBot';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  coverImageAlt: string;
  author: string;
  publishedAt: string;
  readTime: number;
}

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [postsPerPage] = useState(12);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  useEffect(() => {
    loadPosts();
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadPosts = async () => {
    try {
      const response = await fetch(`${API_URL}/blog/posts?status=published`, {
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

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.excerpt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);

  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setShowSuggestions(e.target.value.length > 0);
    setCurrentPage(1); // Reset to first page when searching
  };

  // Get top 5 suggestions for dropdown
  const suggestions = searchTerm.length > 0 ? filteredPosts.slice(0, 5) : [];

  return (
    <div className="min-h-screen bg-white">
      {/* SEO Meta Tags */}
      <title>Blog - Grupo Mercatta | Marketing Digital e Educação</title>
      
      {/* Hero Section with Background Image */}
      <section className="relative bg-gradient-to-br from-[#1a1a1a] to-[#000000] py-32">
        {/* Background Image Overlay */}
        <div 
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1641088008344-aa859e21051d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        
        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white">
            <h1 className="text-6xl mb-6">Blog Mercatta</h1>
            <p className="text-2xl opacity-90 max-w-3xl mx-auto mb-12">
              Insights sobre marketing digital, inteligência artificial, empreendedorismo e carreiras
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto" ref={searchRef}>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#666666] group-focus-within:text-[#D72638] transition-colors z-10" size={20} />
                <input
                  type="text"
                  placeholder="Buscar artigos..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onFocus={() => searchTerm.length > 0 && setShowSuggestions(true)}
                  className="w-full pl-12 pr-4 py-4 rounded-lg text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#D72638] shadow-2xl hover:shadow-[0_0_30px_rgba(215,38,56,0.3)] focus:shadow-[0_0_40px_rgba(215,38,56,0.5)] transition-all duration-300 border-2 border-[#D72638] focus:border-[#D72638] bg-white"
                />
                
                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-2 bg-white rounded-lg shadow-2xl border-2 border-[#D72638] max-h-80 overflow-y-auto animate-fadeIn" style={{ zIndex: 9999 }}>
                    <div className="p-2">
                      <div className="text-xs text-[#666666] px-3 py-2 border-b border-[#e5e5e5]">
                        {filteredPosts.length} {filteredPosts.length === 1 ? 'artigo encontrado' : 'artigos encontrados'}
                      </div>
                      {suggestions.map((post) => (
                        <Link
                          key={post.id}
                          to={`/blog/${post.slug}`}
                          className="block px-3 py-3 text-[#333333] hover:bg-[#D72638]/10 rounded-md transition-colors group/item"
                          onClick={() => setShowSuggestions(false)}
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-16 h-16 rounded overflow-hidden bg-[#F5F5F5]">
                              <img 
                                src={post.coverImage} 
                                alt={post.coverImageAlt}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-[#333333] group-hover/item:text-[#D72638] transition-colors line-clamp-2 mb-1">
                                {post.title}
                              </h4>
                              <div className="flex items-center gap-2 text-xs text-[#666666]">
                                <Clock size={12} />
                                {post.readTime} min de leitura
                              </div>
                            </div>
                          </div>
                        </Link>
                      ))}
                      {filteredPosts.length > 5 && (
                        <div className="text-xs text-center text-[#666666] py-2 border-t border-[#e5e5e5]">
                          +{filteredPosts.length - 5} artigos adicionais
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638]"></div>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-[#666666] text-xl">
                {searchTerm ? 'Nenhum artigo encontrado' : 'Nenhum artigo publicado ainda'}
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {currentPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group border border-[#e5e5e5] rounded-lg overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  {/* Cover Image */}
                  <div className="aspect-video overflow-hidden bg-[#F5F5F5]">
                    <img
                      src={post.coverImage}
                      alt={post.coverImageAlt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Meta Info */}
                    <div className="flex items-center gap-4 text-sm text-[#666666] mb-3">
                      <div className="flex items-center gap-1">
                        <Calendar size={16} />
                        {formatDate(post.publishedAt)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={16} />
                        {post.readTime} min
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-[#333333] mb-3 group-hover:text-[#D72638] transition-colors">
                      {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-[#666666] mb-4 line-clamp-3">
                      {post.excerpt}
                    </p>

                    {/* Read More */}
                    <div className="flex items-center gap-2 text-[#D72638] group-hover:gap-3 transition-all">
                      <span>Ler artigo</span>
                      <ArrowRight size={20} />
                    </div>

                    {/* Author */}
                    <div className="mt-4 pt-4 border-t border-[#e5e5e5]">
                      <p className="text-sm text-[#666666]">Por {post.author}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Pagination */}
      {filteredPosts.length > 0 && totalPages > 1 && (
        <section className="py-10 border-t border-[#e5e5e5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg border-2 transition-all ${
                  currentPage === 1
                    ? 'border-[#e5e5e5] text-[#999999] cursor-not-allowed'
                    : 'border-[#D72638] text-[#D72638] hover:bg-[#D72638] hover:text-white shadow-md hover:shadow-lg'
                }`}
              >
                <ChevronLeft size={20} />
                Anterior
              </button>
              
              <div className="flex items-center gap-2">
                <span className="text-[#333333] font-medium">
                  Página {currentPage} de {totalPages}
                </span>
                <span className="text-[#666666] text-sm">
                  ({filteredPosts.length} {filteredPosts.length === 1 ? 'artigo' : 'artigos'})
                </span>
              </div>
              
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg border-2 transition-all ${
                  currentPage === totalPages
                    ? 'border-[#e5e5e5] text-[#999999] cursor-not-allowed'
                    : 'border-[#D72638] text-[#D72638] hover:bg-[#D72638] hover:text-white shadow-md hover:shadow-lg'
                }`}
              >
                Próximo
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ChatBot */}
      <ChatBot />
    </div>
  );
}