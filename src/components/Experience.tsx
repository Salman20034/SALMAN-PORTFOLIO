import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Building2, CheckCircle2 } from 'lucide-react';
import { fetchTableData, FALLBACK_DATA, sortExperiencesChronologically } from '../supabase';

export const Experience: React.FC = () => {
  const [list, setList] = useState<any[] | null>(null);

  const loadExperiences = React.useCallback(() => {
    fetchTableData('experiences').then((res) => {
      if (res && Array.isArray(res) && res.length > 0) {
        setList(res);
      } else {
        setList(FALLBACK_DATA.experiences);
      }
    });
  }, []);

  useEffect(() => {
    loadExperiences();

    const handleUpdate = (e: any) => {
      if (!e.detail || e.detail.tableName === 'experiences') {
        loadExperiences();
      }
    };

    window.addEventListener('cms_data_updated', handleUpdate as EventListener);
    window.addEventListener('storage', loadExperiences);

    return () => {
      window.removeEventListener('cms_data_updated', handleUpdate as EventListener);
      window.removeEventListener('storage', loadExperiences);
    };
  }, [loadExperiences]);

  const rawExperiences = list !== null && list.length > 0 ? list : FALLBACK_DATA.experiences;
  const experiences = sortExperiencesChronologically(rawExperiences);

  return (
    <section id="experience" className="relative py-24 w-full bg-[#030712] overflow-hidden border-t border-slate-800/60">
      {/* Glow */}
      <div className="absolute top-[20%] right-[-8%] w-[32vw] h-[32vw] rounded-full pointer-events-none gold-glow-blob" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-2">
          <span className="text-xs uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold">
            Career Progression
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-100">
            Work Experience
          </h2>
          <div className="w-12 h-[1.5px] bg-[#d4af37]/60 mt-2" />
        </div>

        {/* Timeline Container */}
        <div className="relative pl-4 sm:pl-8 border-l border-slate-800 space-y-12">
          
          {experiences.map((exp, idx) => {
            const isCurrent = (exp.duration || '').toLowerCase().includes('present') || (exp.duration || '').toLowerCase().includes('current');

            return (
              <motion.div
                key={exp.id || idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="relative group"
              >
                {/* Timeline Bullet Node */}
                <div className={`absolute -left-[21px] sm:-left-[37px] top-1.5 w-3 h-3 rounded-full ring-4 ring-[#030712] group-hover:scale-125 transition-transform duration-200 ${
                  isCurrent ? 'bg-emerald-400' : 'bg-[#d4af37]'
                }`} />

                {/* Main Role Content */}
                <div className="card-editorial rounded-xl p-6 sm:p-8 space-y-5">
                  
                  {/* Header: Position, Company, Duration */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-100">
                          {exp.position}
                        </h3>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-sans">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Current Position
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-sm text-[#d4af37] font-medium font-sans">
                        <Building2 className="w-4 h-4" />
                        <span>{exp.company}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-sans self-start sm:self-center">
                      <Calendar className="w-3.5 h-3.5 text-[#d4af37]" />
                      <span>{exp.duration}</span>
                    </div>
                  </div>

                  {/* Key Responsibilities */}
                  <div className="space-y-3">
                    <h4 className="text-xs uppercase font-sans tracking-widest text-[#d4af37] font-semibold">
                      Core Responsibilities & Workflow
                    </h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-300 font-sans font-light leading-relaxed">
                      {exp.responsibilities?.map((resp: string, ri: number) => (
                        <li key={ri} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]/60 mt-1.5 flex-shrink-0" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Key Achievements (if present) */}
                  {exp.achievements && exp.achievements.length > 0 && (
                    <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
                      <h4 className="text-xs uppercase font-sans tracking-widest text-emerald-400 font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Key Achievements & Contributions
                      </h4>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-200 font-sans font-medium">
                        {exp.achievements.map((ach: string, ai: number) => (
                          <li key={ai} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                </div>
              </motion.div>
            );
          })}

        </div>

      </div>
    </section>
  );
};
export default Experience;
