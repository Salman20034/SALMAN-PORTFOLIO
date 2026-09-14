import React, { useState, useEffect } from 'react';
import { Menu, X, Download, ArrowRight } from 'lucide-react';
import { fetchPortfolioSettings, triggerResumeDownload } from '../supabase';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [resumeUrl, setResumeUrl] = useState('/SALMANUL FARIS MK.pdf');

  const loadResumeUrl = React.useCallback(() => {
    fetchPortfolioSettings('hero').then(data => {
      if (data?.resume_pdf) {
        setResumeUrl(data.resume_pdf);
      } else if (data?.cta_secondary_link) {
        setResumeUrl(data.cta_secondary_link);
      } else {
        fetchPortfolioSettings('contact').then(contactData => {
          if (contactData?.resume_file) {
            setResumeUrl(contactData.resume_file);
          } else {
            const cached = localStorage.getItem('cms_uploaded_resume');
            if (cached) setResumeUrl(cached);
          }
        });
      }
    });
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    loadResumeUrl();

    const handleUpdate = (e: any) => {
      if (!e.detail || e.detail.key === 'hero' || e.detail.key === 'contact') {
        loadResumeUrl();
      }
    };

    window.addEventListener('cms_data_updated', handleUpdate as EventListener);
    window.addEventListener('storage', loadResumeUrl);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('cms_data_updated', handleUpdate as EventListener);
      window.removeEventListener('storage', loadResumeUrl);
    };
  }, [loadResumeUrl]);

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'Experience', href: '#experience' },
    { name: 'Skills', href: '#skills' },
    { name: 'Projects', href: '#portfolio' },
    { name: 'Certifications', href: '#certifications' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
      scrolled
        ? 'py-3.5 bg-[#030712]/92 backdrop-blur-md border-b border-[#d4af37]/15 shadow-xl shadow-black/40'
        : 'py-5 bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center gap-6">
        {/* Brand / Monogram */}
        <a href="#home" className="flex items-center gap-3 group flex-shrink-0" aria-label="Salmanul Faris MK - Home">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-[#e3be41] via-[#d4af37] to-[#b89047] flex items-center justify-center shadow-md">
            <span className="font-serif font-bold text-[#030712] text-base leading-none">S</span>
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-base font-bold tracking-wider text-slate-100 group-hover:text-[#d4af37] transition-colors duration-200">
              SALMANUL FARIS MK
            </span>
            <span className="text-[10px] font-sans tracking-widest text-[#d4af37] font-medium">
              CMA (USA) · Finance & Accounts
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-xs font-medium tracking-wider text-slate-300 hover:text-[#d4af37] transition-colors duration-200"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3 flex-shrink-0">
          <a
            href={resumeUrl}
            onClick={(e) => {
              e.preventDefault();
              triggerResumeDownload(resumeUrl);
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded text-xs font-medium tracking-wide text-slate-200 border border-slate-700/80 hover:border-[#d4af37]/50 hover:text-[#d4af37] hover:bg-[#d4af37]/5 transition-all duration-200 cursor-pointer"
            aria-label="Download Resume"
          >
            <Download className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Resume</span>
          </a>
          <a
            href="#contact"
            className="flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold tracking-wide bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all duration-200 shadow-sm"
          >
            <span>Let's Connect</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden p-2 text-slate-300 hover:text-[#d4af37] transition-colors rounded focus:outline-none"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div className={`fixed inset-0 top-[65px] bg-[#030712]/98 backdrop-blur-xl z-40 transition-all duration-300 lg:hidden ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}>
        <div className="flex flex-col items-center justify-center h-full space-y-6 pb-20 px-6">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="text-base font-medium tracking-wider text-slate-200 hover:text-[#d4af37] transition-colors duration-200"
            >
              {link.name}
            </a>
          ))}
          <div className="w-16 h-[1px] bg-slate-800 my-2" />
          <div className="flex flex-col gap-3 w-full max-w-xs items-stretch pt-2">
            <a
              href={resumeUrl}
              onClick={(e) => {
                e.preventDefault();
                setIsOpen(false);
                triggerResumeDownload(resumeUrl);
              }}
              className="flex items-center justify-center gap-2 py-3 rounded text-xs font-semibold tracking-wide border border-slate-700 text-slate-200 hover:border-[#d4af37] hover:text-[#d4af37] transition-colors"
            >
              <Download className="w-4 h-4 text-[#d4af37]" /> Download Resume
            </a>
            <a
              href="#contact"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 py-3 rounded text-xs font-semibold tracking-wide bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-colors"
            >
              Let's Connect <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};
export default Navbar;
