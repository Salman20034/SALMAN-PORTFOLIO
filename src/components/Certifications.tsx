import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, ShieldCheck, X } from 'lucide-react';
import { fetchTableData, FALLBACK_DATA } from '../supabase';
import { LucideIcon } from './LucideIcon';

export const Certifications: React.FC = () => {
  const [list, setList] = useState<any[] | null>(null);
  const [selectedCertImage, setSelectedCertImage] = useState<string | null>(null);

  const loadCertifications = React.useCallback(() => {
    fetchTableData('certifications').then((res) => {
      if (res && Array.isArray(res) && res.length > 0) {
        setList(res);
      } else {
        setList(FALLBACK_DATA.certifications);
      }
    });
  }, []);

  useEffect(() => {
    loadCertifications();

    const handleUpdate = (e: any) => {
      if (!e.detail || e.detail.tableName === 'certifications') {
        loadCertifications();
      }
    };

    window.addEventListener('cms_data_updated', handleUpdate as EventListener);
    window.addEventListener('storage', loadCertifications);

    return () => {
      window.removeEventListener('cms_data_updated', handleUpdate as EventListener);
      window.removeEventListener('storage', loadCertifications);
    };
  }, [loadCertifications]);

  const certifications = list !== null && list.length > 0 ? list : FALLBACK_DATA.certifications;

  return (
    <section id="certifications" className="relative py-24 w-full bg-[#030712] overflow-hidden border-t border-slate-800/60">
      {/* Glow */}
      <div className="absolute top-[30%] left-[-8%] w-[32vw] h-[32vw] rounded-full pointer-events-none blue-glow-blob" />

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-2">
          <span className="text-xs uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold">
            Verified Credentials
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-100">
            Professional Certifications
          </h2>
          <div className="w-12 h-[1.5px] bg-[#d4af37]/60 mt-2" />
        </div>

        {/* Credentials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {certifications.map((cert, idx) => (
            <motion.div
              key={cert.id || idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="card-editorial rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                
                {/* Header: Title, Badge, Issuer */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-[#d4af37]/10 text-[#d4af37]">
                      <LucideIcon name={cert.icon || 'Award'} className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-bold text-slate-100">
                        {cert.name}
                      </h3>
                      <p className="text-xs text-[#d4af37] font-medium font-sans">
                        {cert.subtitle}
                      </p>
                    </div>
                  </div>

                  {cert.badge && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {cert.badge}
                    </span>
                  )}
                </div>

                {/* Issuer Details */}
                <div className="flex items-center gap-2 text-xs text-slate-400 font-sans">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>{cert.issuer}</span>
                  {cert.issue_date && (
                    <>
                      <span className="text-slate-600">·</span>
                      <span>Issued: {cert.issue_date}</span>
                    </>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-slate-300 font-sans font-light leading-relaxed">
                  {cert.description}
                </p>

                {/* Curriculum / Coverage Areas */}
                {cert.highlights && cert.highlights.length > 0 && (
                  <div className="pt-2">
                    <h4 className="text-[11px] uppercase font-sans tracking-wider text-slate-400 font-semibold mb-2">
                      Core Syllabus & Competencies
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {cert.highlights.map((h: string, hi: number) => (
                        <span
                          key={hi}
                          className="px-2 py-1 rounded text-[11px] font-sans text-slate-300 bg-[#0c1427] border border-slate-800"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Verification Footer */}
              {(cert.credential_url || cert.certificate_image) && (
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold">
                  <div>
                    {cert.certificate_image && (
                      <button
                        onClick={() => setSelectedCertImage(cert.certificate_image)}
                        className="text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer bg-transparent border-none p-0 flex items-center gap-1"
                      >
                        <span>View Certificate File</span>
                      </button>
                    )}
                  </div>
                  <div>
                    {cert.credential_url && (
                      <a
                        href={cert.credential_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#d4af37] hover:text-[#e3be41] transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>Verify Credential</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>

      </div>

      {/* Lightbox Modal */}
      {selectedCertImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setSelectedCertImage(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh] w-full flex flex-col items-center">
            <button
              className="absolute -top-10 right-0 text-slate-300 hover:text-white flex items-center gap-1 text-xs uppercase tracking-widest font-semibold bg-transparent border-none cursor-pointer"
              onClick={() => setSelectedCertImage(null)}
            >
              <span>Close</span>
              <X className="w-4 h-4" />
            </button>
            <img
              src={selectedCertImage}
              alt="Certificate"
              className="max-w-full max-h-[80vh] object-contain rounded-lg border border-slate-700 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </section>
  );
};
export default Certifications;
