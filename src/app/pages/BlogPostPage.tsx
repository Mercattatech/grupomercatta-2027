import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, Share2 } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { MeetingForm } from '../components/meeting-form';
import { ChatBot } from '../components/ChatBot';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt: string;
  metaTitle: string;
  metaDescription: string;
  author: string;
  publishedAt: string;
  readTime: number;
  createdAt: string;
  updatedAt: string;
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

  useEffect(() => {
    if (slug) {
      loadPost();
    }
  }, [slug]);

  const loadPost = async () => {
    try {
      const response = await fetch(`${API_URL}/blog/posts/${slug}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPost(data.post);
        
        // Update meta tags for SEO
        if (data.post) {
          document.title = data.post.metaTitle || data.post.title;
          updateMetaTag('description', data.post.metaDescription || data.post.excerpt);
          updateMetaTag('og:title', data.post.metaTitle || data.post.title);
          updateMetaTag('og:description', data.post.metaDescription || data.post.excerpt);
          updateMetaTag('og:image', data.post.coverImage);
          updateMetaTag('og:type', 'article');
          updateMetaTag('article:published_time', data.post.publishedAt);
          updateMetaTag('article:author', data.post.author);
        }
      } else if (response.status === 404) {
        setNotFound(true);
      }
    } catch (error) {
      console.error('Error loading post:', error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const updateMetaTag = (property: string, content: string) => {
    let element = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
    if (!element) {
      element = document.querySelector(`meta[name="${property}"]`) as HTMLMetaElement;
    }
    if (!element) {
      element = document.createElement('meta');
      if (property.startsWith('og:') || property.startsWith('article:')) {
        element.setAttribute('property', property);
      } else {
        element.setAttribute('name', property);
      }
      document.head.appendChild(element);
    }
    element.content = content;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const shareArticle = async () => {
    const url = window.location.href;
    const title = post?.title || '';

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(url);
      alert('Link copiado para a área de transferência!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D72638]"></div>
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-center items-center px-4">
        <h1 className="text-4xl text-[#333333] mb-4">Artigo não encontrado</h1>
        <p className="text-[#666666] mb-8">O artigo que você procura não existe ou foi removido.</p>
        <Link
          to="/blog"
          className="bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors"
        >
          Voltar ao Blog
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* JSON-LD Schema for Google */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "headline": post.title,
          "image": post.coverImage,
          "datePublished": post.publishedAt,
          "dateModified": post.updatedAt,
          "author": {
            "@type": "Person",
            "name": post.author
          },
          "publisher": {
            "@type": "Organization",
            "name": "Grupo Mercatta",
            "logo": {
              "@type": "ImageObject",
              "url": "https://grupomercatta.com.br/logo.png"
            }
          },
          "description": post.metaDescription || post.excerpt
        })}
      </script>

      {/* Back Button */}
      <div className="bg-[#F5F5F5] py-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-[#666666] hover:text-[#D72638] transition-colors"
          >
            <ArrowLeft size={20} />
            Voltar ao Blog
          </Link>
        </div>
      </div>

      {/* Article Header */}
      <article className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Meta Info */}
          <div className="flex items-center gap-4 text-[#666666] mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={18} />
              {formatDate(post.publishedAt)}
            </div>
            <div className="flex items-center gap-2">
              <Clock size={18} />
              {post.readTime} min de leitura
            </div>
          </div>

          {/* Title */}
          <h1 className="text-5xl text-[#333333] mb-6">{post.title}</h1>

          {/* Author and Share */}
          <div className="flex items-center justify-between pb-6 border-b border-[#e5e5e5] mb-8">
            <p className="text-[#666666]">Por <span className="text-[#333333]">{post.author}</span></p>
            <button
              onClick={shareArticle}
              className="flex items-center gap-2 text-[#D72638] hover:text-[#B71C1C] transition-colors"
            >
              <Share2 size={20} />
              Compartilhar
            </button>
          </div>

          {/* Cover Image */}
          <div className="aspect-video overflow-hidden rounded-lg mb-8">
            <img
              src={post.coverImage}
              alt={post.coverImageAlt}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Excerpt */}
          <div className="text-xl text-[#666666] mb-8 pb-8 border-b border-[#e5e5e5] italic">
            {post.excerpt}
          </div>

          {/* Content */}
          <div 
            className="prose prose-lg max-w-none
              prose-headings:text-[#333333] 
              prose-p:text-[#666666] 
              prose-a:text-[#D72638] prose-a:no-underline hover:prose-a:underline
              prose-strong:text-[#333333]
              prose-ul:text-[#666666]
              prose-ol:text-[#666666]
              prose-blockquote:border-l-[#D72638] prose-blockquote:text-[#666666]
              prose-img:rounded-lg"
            style={{
              fontFamily: 'Arial, sans-serif'
            }}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Footer */}
          <div className="mt-12 pt-8 border-t border-[#e5e5e5]">
            {/* Meeting Form */}
            <div className="mb-8">
              <MeetingForm />
            </div>

            <div className="bg-[#F5F5F5] rounded-lg p-6">
              <h3 className="text-[#333333] mb-3">Gostou deste artigo?</h3>
              <p className="text-[#666666] mb-4">
                Compartilhe com sua rede e assine nossa newsletter para receber mais conteúdos como este.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={shareArticle}
                  className="bg-[#D72638] text-white px-6 py-3 rounded-lg hover:bg-[#B71C1C] transition-colors"
                >
                  Compartilhar
                </button>
                <Link
                  to="/blog"
                  className="border border-[#D72638] text-[#D72638] px-6 py-3 rounded-lg hover:bg-[#D72638] hover:text-white transition-colors"
                >
                  Ver mais artigos
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* ChatBot */}
      <ChatBot />
    </div>
  );
}