import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchTableData, FALLBACK_DATA } from '../supabase';
import { LucideIcon } from './LucideIcon';

export const Expertise: React.FC = () => {
  const [list, setList] = useState<any[] | null>(null);

  const loadExpertise = React.useCallback(() => {
    fetchTableData('expertise').then((res) => {
      if (res && Array.isArray(res) && res.length > 0) {
        setList(res);
      } else {
        setList(FALLBACK_DATA.expertise);
      }
    });
  }, []);

  useEffect(() => {
    loadExpertise();

    const handleUpdate = (e: any) => {
      if (!e.detail || e.detail.tableName === 'expertise') {
        loadExpertise();
      }
    };

    window.addEventListener('cms_data_updated', handleUpdate as EventListener);
    window.addEventListener('storage', loadExpertise);

    return () => {
      window.removeEventListener('cms_data_updated', handleUpdate as EventListener);
      window.removeEventListener('storage', loadExpertise);
    };
  }, [loadExpertise]);

  const expertiseItems = list !== null && list.length > 0 ? list : FALLBACK_DATA.expertise;

  return (
    <section id="services" className="relative py-24 w-full bg-[#030712] overflow-hidden border-t border-slate-800/60">
      {/* Background glow */}
      <div className="absolute top-[20%] left-[-10%] w-[32vw] h-[32vw] rounded-full pointer-events-none blue-glow-blob" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-2">
          <span className="text-xs uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold">
            Scope of Service
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-100">
            Areas of Accounting Practice
          </h2>
          <div className="w-12 h-[1.5px] bg-[#d4af37]/60 mt-2" />
        </div>

        {/* Practice Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {expertiseItems.map((item, idx) => (
            <motion.div
              key={item.id || idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="card-editorial rounded-xl p-6 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-3">
                <div className="p-2 rounded-lg bg-[#d4af37]/10 text-[#d4af37] w-fit">
                  <LucideIcon name={item.icon} className="w-5 h-5" />
                </div>

                <h3 className="font-serif text-base font-bold text-slate-100">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-300 font-sans font-light leading-relaxed">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
export default Expertise;
