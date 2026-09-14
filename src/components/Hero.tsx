import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Download, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchPortfolioSettings, triggerResumeDownload } from '../supabase';

interface CounterProps {
  target: string | number;
  suffix?: string;
  prefix?: string;
  label: string;
  isNumeric?: boolean;
}

const KPICounter: React.FC<CounterProps> = ({ target, suffix = '', prefix = '', label, isNumeric = true }) => {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted && isNumeric && typeof target === 'number') {
          setHasStarted(true);
          let start = 0;
          const duration = 1400;
          const step = Math.max(1, Math.floor(target / (duration / 16)));
          const timer = setInterval(() => {
            start += step;
            if (start >= (target as number)) {
              setCount(target as number);
              clearInterval(timer);
            } else {
              setCount(start);
            }
          }, 16);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, hasStarted, isNumeric]);

  return (
    <div ref={ref} className="flex flex-col">
      <div className="text-2xl md:text-3xl font-serif font-bold text-[#d4af37] tracking-tight">
        {prefix}{isNumeric ? count : target}{suffix}
      </div>
      <div className="text-[11px] text-slate-400 font-sans mt-1 leading-snug">
        {label}
      </div>
    </div>
  );
};

export const Hero: React.FC = () => {
  const mainVideoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [data, setData] = useState<any>(null);

  const loadHeroData = React.useCallback(() => {
    fetchPortfolioSettings('hero').then((res) => {
      if (res) setData(res);
    });
  }, []);

  useEffect(() => {
    loadHeroData();

    const handleUpdate = (e: any) => {
      if (!e.detail || e.detail.key === 'hero') {
        loadHeroData();
      }
    };

    window.addEventListener('cms_data_updated', handleUpdate as EventListener);
    window.addEventListener('storage', loadHeroData);

    return () => {
      window.removeEventListener('cms_data_updated', handleUpdate as EventListener);
      window.removeEventListener('storage', loadHeroData);
    };
  }, [loadHeroData]);

  const heroData = data || {
    name: 'SALMANUL FARIS MK',
    designation: 'CMA (USA) Qualified Accounts & Finance Professional',
    headline: 'CMA (USA) Qualified Accounts & Finance Professional',
    subheadline: 'Specializing in Financial Reporting, General Ledger Accounting, GST & Statutory Compliance, Bank Reconciliations, Audit Workpapers, and Management Accounting.',
    hero_video: '/mp4.mp4',
    hero_image: '',
    resume_pdf: '/SALMANUL FARIS MK.pdf',
    cta_primary_text: 'View Projects',
    cta_primary_link: '#portfolio',
    cta_secondary_text: 'Download CV',
    cta_secondary_link: '/SALMANUL FARIS MK.pdf',
    badges: [
      'CMA (USA) Qualified',
      'BCom Finance Graduate',
      'Accounts & Finance Professional'
    ],
    kpis: [
      { target: 100, suffix: '+', label: 'Journal Entries / Month', isNumeric: true },
      { target: 100, suffix: '%', label: 'Ledger Reconciliation Accuracy', isNumeric: true },
      { target: 1, suffix: '+', label: 'Years Core Accounting Experience', isNumeric: true },
      { target: 'CMA', suffix: '', label: 'USA Certified Credential', isNumeric: false }
    ]
  };

  const togglePlay = () => {
    if (mainVideoRef.current) {
      if (isPlaying) {
        mainVideoRef.current.pause();
      } else {
        mainVideoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (mainVideoRef.current) {
      mainVideoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <section id="home" className="relative min-h-[92vh] w-full flex flex-col justify-center overflow-hidden bg-[#030712] pt-28 pb-16">
      {/* Subtle Ambient Background Gradients */}
      <div className="absolute top-[5%] right-[10%] w-[32vw] h-[32vw] rounded-full pointer-events-none gold-glow-blob" />
      <div className="absolute bottom-[5%] left-[5%] w-[35vw] h-[35vw] rounded-full pointer-events-none blue-glow-blob" />

      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center z-10 relative">

        {/* Left Column: Editorial Presentation */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6 order-1">

          {/* Status Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2 w-fit"
          >
            <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/25 bg-emerald-500/8 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-semibold tracking-wider font-sans">
                Available for Finance & Accounting Roles
              </span>
            </div>
          </motion.div>

          {/* Main Editorial Headline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-2"
          >
            <p className="text-xs uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold">
              Salmanul Faris MK
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-bold text-slate-100 leading-[1.12] font-serif">
              CMA (USA) Qualified <br className="hidden sm:inline" />
              <span className="text-gold-gradient">Accounts & Finance</span> Professional
            </h1>
          </motion.div>

          {/* Subheadline / Positioning */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="text-slate-300 text-sm md:text-base max-w-xl leading-relaxed font-sans font-light"
          >
            {heroData.subheadline}
          </motion.p>

          {/* Horizontal Credentials Strip */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs font-medium text-slate-300 pt-1"
          >
            {(heroData.badges || []).map((badge: string, i: number) => (
              <div key={i} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#d4af37] flex-shrink-0" />
                <span>{badge.replace(/^✓\s*/, '')}</span>
              </div>
            ))}
          </motion.div>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            {heroData.cta_primary_text && (
              <a
                href={heroData.cta_primary_link || '#portfolio'}
                className="px-6 py-3 rounded text-xs uppercase font-bold tracking-wider bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all duration-200 flex items-center shadow-md hover:shadow-lg hover:shadow-[#d4af37]/15"
              >
                <span>{heroData.cta_primary_text}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-2" />
              </a>
            )}
            {heroData.cta_secondary_text && (
              <a
                href={heroData.resume_pdf || heroData.cta_secondary_link || '/SALMANUL FARIS MK.pdf'}
                onClick={(e) => {
                  e.preventDefault();
                  triggerResumeDownload(heroData.resume_pdf || heroData.cta_secondary_link);
                }}
                className="px-6 py-3 rounded text-xs uppercase font-bold tracking-wider bg-[#080e1e] border border-slate-700 text-slate-200 hover:border-[#d4af37] hover:text-[#d4af37] transition-all duration-200 flex items-center cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 mr-2 text-[#d4af37]" />
                <span>{heroData.cta_secondary_text}</span>
              </a>
            )}
          </motion.div>

          {/* KPI Metrics Row */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="pt-6 border-t border-slate-800/80"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {heroData.kpis?.map((kpi: any, i: number) => (
                <KPICounter key={i} target={kpi.target} suffix={kpi.suffix} label={kpi.label} isNumeric={kpi.isNumeric} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Column: Clean Gallery Profile Frame */}
        <div className="lg:col-span-5 flex justify-center items-center order-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[320px] sm:max-w-[360px] md:max-w-[390px]"
          >
            {/* Gallery Frame */}
            <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[#080e1e] border border-[#d4af37]/20 shadow-2xl shadow-black/80">
              {heroData.hero_video ? (
                <video
                  ref={mainVideoRef}
                  className="w-full h-full object-cover"
                  muted={isMuted}
                  loop
                  playsInline
                  autoPlay
                >
                  <source src={heroData.hero_video} type="video/mp4" />
                </video>
              ) : heroData.hero_image ? (
                <img
                  src={heroData.hero_image}
                  className="w-full h-full object-cover"
                  alt="Salmanul Faris MK - Finance & Accounting Professional"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-500 font-sans text-xs italic">
                  Profile media
                </div>
              )}

              {/* Bottom Subtle Gradient for Text Contrast */}
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#030712]/90 via-[#030712]/40 to-transparent pointer-events-none" />

              {/* Bottom Nameplate & Functional Controls */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 flex justify-between items-end z-20">
                <div className="bg-[#030712]/80 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-800">
                  <p className="text-xs font-bold text-slate-100 font-serif tracking-wide">{heroData.name}</p>
                  <p className="text-[10px] text-[#d4af37] font-medium font-sans">CMA (USA) Qualified</p>
                </div>

                {/* Video Controls (Functional & Restrained) */}
                {heroData.hero_video && (
                  <div className="flex gap-1.5">
                    <button
                      onClick={togglePlay}
                      className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#030712]/80 backdrop-blur-md border border-slate-700 text-slate-200 hover:text-[#d4af37] hover:border-[#d4af37]/40 transition-colors"
                      aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    </button>
                    <button
                      onClick={toggleMute}
                      className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#030712]/80 backdrop-blur-md border border-slate-700 text-slate-200 hover:text-[#d4af37] hover:border-[#d4af37]/40 transition-colors"
                      aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                    >
                      {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
};
export default Hero;
