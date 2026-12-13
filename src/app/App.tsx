import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { AcademySection } from './components/AcademySection';
import { PodcastSection } from './components/PodcastSection';
import { EventosSection } from './components/EventosSection';
import { StatsSection } from './components/StatsSection';
import { MercattaOneSection } from './components/MercattaOneSection';
import { CareersSection } from './components/CareersSection';
import { CtaSection } from './components/CtaSection';
import { Footer } from './components/Footer';
import { ChatBot } from './components/ChatBot';
import { AdminPage } from './components/AdminPage';
import { LoginPage } from './components/LoginPage';
import { BlogPage } from './components/BlogPage';
import { BlogPostPage } from './components/BlogPostPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AnalyticsTracker } from './components/AnalyticsTracker';
import { DebugLogger } from './components/DebugLogger';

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
      <AnalyticsTracker />
      <DebugLogger />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route 
          path="/painel" 
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          } 
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
      </Routes>
    </BrowserRouter>
  );
}