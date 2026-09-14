import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { fetchTableData, fetchPortfolioSettings } from '../supabase';

export const Footer: React.FC = () => {
  const [roleText, setRoleText] = useState('Junior Accountant · CODO AI Innovations');

  useEffect(() => {
    fetchTableData('experiences').then(exps => {
      if (exps && exps.length > 0 && exps[0].position && exps[0].company) {
        setRoleText(`${exps[0].position} · ${exps[0].company}`);
      } else {
        fetchPortfolioSettings('about').then(about => {
          if (about?.current_role) setRoleText(about.current_role);
        });
      }
    });
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="relative py-12 w-full bg-[#030712] border-t border-slate-800/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-400">

        {/* Brand / Name */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-[#e3be41] to-[#b89047] flex items-center justify-center font-serif font-bold text-[#030712] text-base shadow">
            S
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-bold tracking-wider text-slate-200 font-serif">
              SALMANUL FARIS MK
            </span>
            <span className="text-[11px] font-sans text-[#d4af37] font-medium">
              CMA (USA) · Finance & Accounts Professional
            </span>
          </div>
        </div>

        {/* Role & Location */}
        <p className="text-xs font-sans text-slate-400 text-center">
          {roleText} · India
        </p>

        {/* Back to top */}
        <button
          onClick={scrollToTop}
          className="flex items-center gap-2 text-xs font-semibold text-[#d4af37] hover:text-[#e3be41] transition-colors group cursor-pointer focus:outline-none"
          aria-label="Back to top"
        >
          <span>Back to Top</span>
          <div className="p-1 rounded-full border border-[#d4af37]/30 group-hover:border-[#d4af37] transition-colors">
            <ArrowUp className="w-3.5 h-3.5" />
          </div>
        </button>
      </div>

      {/* Copyright Line */}
      <div className="max-w-7xl mx-auto px-6 mt-6 pt-6 border-t border-slate-900 text-center text-xs text-slate-500 font-sans">
        &copy; {new Date().getFullYear()} Salmanul Faris MK. All Rights Reserved.
      </div>
    </footer>
  );
};
export default Footer;
