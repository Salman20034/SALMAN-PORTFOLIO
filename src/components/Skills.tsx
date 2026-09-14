import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from './LucideIcon';
import { fetchTableData, FALLBACK_DATA } from '../supabase';

export const Skills: React.FC = () => {
  const [list, setList] = useState<any[] | null>(null);

  const loadSkills = useCallback(() => {
    fetchTableData('skills').then((res) => {
      if (res && Array.isArray(res) && res.length > 0) {
        setList(res);
      } else {
        setList(FALLBACK_DATA.skills);
      }
    });
  }, []);

  useEffect(() => {
    loadSkills();

    const handleUpdate = (e: any) => {
      if (!e.detail || e.detail.tableName === 'skills') {
        loadSkills();
      }
    };

    window.addEventListener('cms_data_updated', handleUpdate as EventListener);
    window.addEventListener('storage', loadSkills);

    return () => {
      window.removeEventListener('cms_data_updated', handleUpdate as EventListener);
      window.removeEventListener('storage', loadSkills);
    };
  }, [loadSkills]);

  const categories = list && list.length > 0 ? list : FALLBACK_DATA.skills;

  return (
    <section id="skills" className="relative py-24 w-full bg-[#030712] overflow-hidden border-t border-slate-800/60">
      {/* Background glow */}
      <div className="absolute top-[20%] right-[-10%] w-[32vw] h-[32vw] rounded-full pointer-events-none gold-glow-blob" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-2">
          <span className="text-xs uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold">
            Capabilities Matrix
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-100">
            Skills & Accounting Expertise
          </h2>
          <div className="w-12 h-[1.5px] bg-[#d4af37]/60 mt-2" />
        </div>

        {/* Matrix Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {categories.map((cat, idx) => {
            const skillList = Array.isArray(cat.skills)
              ? cat.skills
              : typeof cat.skills === 'string'
              ? (cat.skills as string).split(',').map((s: string) => s.trim()).filter(Boolean)
              : [];

            return (
              <motion.div
                key={cat.id || idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="card-editorial rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-5"
              >
                <div>
                  {/* Category Header */}
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-[#d4af37]/10 text-[#d4af37]">
                      <LucideIcon name={cat.icon || 'BookOpen'} className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-slate-100">
                      {cat.category}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-400 font-sans font-light leading-relaxed mb-5">
                    {cat.description}
                  </p>

                  {/* Skill List with Clean Dividers */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
                    {skillList.map((skill: string, si: number) => (
                      <span
                        key={si}
                        className="px-3 py-1.5 rounded text-xs font-medium text-slate-200 bg-[#0c1427] border border-slate-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
export default Skills;
