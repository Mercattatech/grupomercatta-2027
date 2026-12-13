import { Navbar } from './components/navbar';
import { AboutSection } from './components/about-section';
import { ServicesSection } from './components/services-section';
import { AcademySection } from './components/academy-section';
import { PodcastSection } from './components/podcast-section';
import { EventosSection } from './components/eventos-section';
import { StatsSection } from './components/stats-section';
import { MercattaOneSection } from './components/mercatta-one-section';
import { CareersSection } from './components/careers-section';
import { CtaSection } from './components/cta-section';
import { Footer } from './components/footer';
import { ChatBot } from './components/ChatBot';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';
import { ThankYouPage } from './pages/ThankYouPage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <AboutSection />
        <ServicesSection />
        <AcademySection />
        <PodcastSection />
        <EventosSection />
        <StatsSection />
        <MercattaOneSection />
        <CareersSection />
        <CtaSection />
      </main>
      <Footer />
      <ChatBot />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/painel" element={<AdminPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/obrigado" element={<ThankYouPage />} />
      </Routes>
    </BrowserRouter>
  );
}