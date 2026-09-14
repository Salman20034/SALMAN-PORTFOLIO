import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Briefcase, Award, GraduationCap, Building2 } from 'lucide-react';
import { LucideIcon } from './LucideIcon';
import { fetchPortfolioSettings, fetchTableData, FALLBACK_DATA } from '../supabase';

export const About: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [experiences, setExperiences] = useState<any[]>([]);

  const loadAboutData = React.useCallback(() => {
    fetchPortfolioSettings('about').then((res) => {
      if (res) setData(res);
    });
    fetchTableData('experiences').then((res) => {
      if (res && res.length > 0) setExperiences(res);
    });
  }, []);

  useEffect(() => {
    loadAboutData();

    const handleUpdate = (e: any) => {
      if (!e.detail || e.detail.key === 'about' || e.detail.tableName === 'experiences') {
        loadAboutData();
      }
    };

    window.addEventListener('cms_data_updated', handleUpdate as EventListener);
    window.addEventListener('storage', loadAboutData);

    return () => {
      window.removeEventListener('cms_data_updated', handleUpdate as EventListener);
      window.removeEventListener('storage', loadAboutData);
    };
  }, [loadAboutData]);

  const aboutData = data || FALLBACK_DATA.about;

  // Dynamically resolve current active role from latest experience milestone
  const currentRole = experiences.length > 0 && experiences[0].position && experiences[0].company
    ? `${experiences[0].position} · ${experiences[0].company}`
    : (aboutData.current_role || 'Junior Accountant · CODO AI Innovations');

  return (
    <section id="about" className="relative py-24 w-full bg-[#030712] overflow-hidden border-t border-slate-800/60">
      {/* Subtle background glow */}
      <div className="absolute top-[10%] left-[-8%] w-[30vw] h-[30vw] rounded-full pointer-events-none blue-glow-blob" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-2">
          <span className="text-xs uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold">
            Background & Credentials
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-100">
            About Salmanul Faris MK
          </h2>
          <div className="w-12 h-[1.5px] bg-[#d4af37]/60 mt-2" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Left: Professional Narrative */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              {/* Location and Role Badges */}
              <div className="flex flex-wrap gap-2.5">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#080e1e] border border-slate-700/80 text-xs text-slate-300 font-sans">
                  <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>{aboutData.location || 'India · Available Globally'}</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#080e1e] border border-slate-700/80 text-xs text-slate-300 font-sans">
                  <Briefcase className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>{currentRole}</span>
                </div>
              </div>

              {/* Editorial Bio Paragraphs */}
              <div className="space-y-4 text-slate-300 text-sm md:text-base leading-relaxed font-sans font-light">
                <p>
                  {aboutData.description}
                </p>
                <p>
                  {aboutData.summary}
                </p>
              </div>

              {/* Core Competencies Matrix */}
              <div className="pt-4">
                <h3 className="text-xs uppercase font-sans tracking-widest text-[#d4af37] font-semibold mb-3">
                  Core Practice Areas
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-slate-200">
                  {(aboutData.highlights || [
                    'General Ledger & Reporting',
                    'Bank & Ledger Reconciliation',
                    'GST & Statutory Compliance',
                    'Variance & Budget Analysis',
                    'Audit Schedules & Support',
                    'AI Financial Analytics'
                  ]).map((item: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 py-2 px-3 rounded bg-[#080e1e] border border-slate-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
                      <span className="truncate">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right: Distinguished Credential Pillars */}
          <div className="lg:col-span-5 space-y-4">
            {(aboutData.qualifications || FALLBACK_DATA.about.qualifications || []).map((qual: any, idx: number) => {
              const isFirst = idx === 0;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.1 * (idx + 1), ease: [0.16, 1, 0.3, 1] }}
                  className={`p-6 rounded-xl bg-[#080e1e] border ${
                    isFirst ? 'border-[#d4af37]/25 hover:border-[#d4af37]/45' : 'border-slate-800 hover:border-slate-700'
                  } transition-colors duration-200 space-y-2`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded ${isFirst ? 'bg-[#d4af37]/10 text-[#d4af37]' : 'bg-slate-800 text-slate-200'}`}>
                      {qual.icon ? (
                        <LucideIcon name={qual.icon} className="w-5 h-5" />
                      ) : idx === 0 ? (
                        <Award className="w-5 h-5" />
                      ) : idx === 1 ? (
                        <GraduationCap className="w-5 h-5" />
                      ) : (
                        <Building2 className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-serif text-lg font-bold text-slate-100">{qual.title}</h4>
                      {qual.subtitle && (
                        <p className={`text-[11px] font-sans ${isFirst ? 'text-[#d4af37]' : 'text-slate-400'}`}>
                          {qual.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                  {qual.description && (
                    <p className="text-xs text-slate-300 font-sans font-light leading-relaxed pt-1">
                      {qual.description}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
};
export default About;
