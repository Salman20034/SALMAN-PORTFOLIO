import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ThreeBackground from './components/ThreeBackground';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Certifications from './components/Certifications';
import Strengths from './components/Strengths';
import Expertise from './components/Expertise';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AdminLogin from './components/Admin/AdminLogin';
import AdminDashboard from './components/Admin/AdminDashboard';
import { supabase, logEvent, fetchPortfolioSettings } from './supabase';

const App: React.FC = () => {
  const [isAdminRoute, setIsAdminRoute] = useState(window.location.pathname.startsWith('/admin'));
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    // 1. Get initial authentication session
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
    });

    // 2. Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    // 3. Handle back/forward navigation state updates
    const handleLocationChange = () => {
      setIsAdminRoute(window.location.pathname.startsWith('/admin'));
    };
    window.addEventListener('popstate', handleLocationChange);

    // 4. Load SEO configurations dynamically
    fetchPortfolioSettings('seo').then(seo => {
      if (seo) {
        document.title = seo.title || document.title;
        
        // Helper to set or create meta tag
        const setMetaTag = (attrName: string, attrValue: string, contentValue: string) => {
          let meta = document.querySelector(`meta[${attrName}="${attrValue}"]`);
          if (!meta) {
            meta = document.createElement('meta');
            meta.setAttribute(attrName, attrValue);
            document.head.appendChild(meta);
          }
          meta.setAttribute('content', contentValue);
        };

        setMetaTag('name', 'description', seo.description || '');
        setMetaTag('name', 'keywords', seo.keywords || '');
        setMetaTag('property', 'og:title', seo.title || '');
        setMetaTag('property', 'og:description', seo.description || '');
        setMetaTag('property', 'og:image', seo.og_image || '');
        setMetaTag('property', 'og:url', window.location.origin);
        setMetaTag('name', 'twitter:title', seo.title || '');
        setMetaTag('name', 'twitter:description', seo.description || '');
        setMetaTag('name', 'twitter:image', seo.og_image || '');
      }
    });

    // 5. Track page visit analytics
    if (!window.location.pathname.startsWith('/admin')) {
      logEvent('visit');
    }

    return () => {
      subscription.unsubscribe();
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  // Admin routing views
  if (isAdminRoute) {
    return session ? (
      <AdminDashboard onLogout={() => setSession(null)} />
    ) : (
      <AdminLogin onLoginSuccess={() => {
        supabase.auth.getSession().then(({ data: { session: s } }) => setSession(s));
      }} />
    );
  }

  // Public portfolio views
  return (
    <div className="relative min-h-screen bg-[#030712] text-slate-100 font-sans">
      {/* 3D Particle background */}
      <ThreeBackground />

      {/* Sticky Navbar */}
      <Navbar />

      {/* Main sections */}
      <main className="relative z-10">
        <Hero />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Certifications />
        <Strengths />
        <Expertise />
        <Contact />
      </main>

      <Footer />
    </div>
  );
};

export default App;
