import React from 'react';
import { motion } from 'framer-motion';
import { Target, Brain, Clock, ShieldCheck, FileCheck } from 'lucide-react';

export const Strengths: React.FC = () => {
  const strengths = [
    {
      icon: <Target className="w-5 h-5 text-[#d4af37]" />,
      title: 'Numerical Accuracy & Reconciliation',
      description: 'Meticulous verification of every journal entry, bank ledger, and trial balance. Rigorous elimination of ledger discrepancies before period closures.',
    },
    {
      icon: <Brain className="w-5 h-5 text-[#d4af37]" />,
      title: 'Analytical & Variance Thinking',
      description: 'Translates raw accounting transactions into structured business insights, cost trend evaluations, and budget-vs-actual variance diagnostics.',
    },
    {
      icon: <Clock className="w-5 h-5 text-[#d4af37]" />,
      title: 'Closing & Compliance Timelines',
      description: 'Proven track record in meeting strict month-end closing schedules, periodic GST filing dates, and audit paper turnaround requirements.',
    },
    {
      icon: <FileCheck className="w-5 h-5 text-[#d4af37]" />,
      title: 'Audit Trail & Documentation Integrity',
      description: 'Maintains systematic working papers and documentation records, ensuring comprehensive audit readiness and regulatory compliance.',
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#d4af37]" />,
      title: 'Professional Ethics & Governance',
      description: 'Adherence to IMA ethical standards and standard accounting principles across all financial reporting and stakeholder disclosures.',
    },
  ];

  return (
    <section id="strengths" className="relative py-24 w-full bg-[#030712] overflow-hidden border-t border-slate-800/60">
      {/* Background glow */}
      <div className="absolute top-[20%] right-[-10%] w-[32vw] h-[32vw] rounded-full pointer-events-none gold-glow-blob" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-2">
          <span className="text-xs uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold">
            Professional Disciplines
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-100">
            Core Strengths & Work Ethic
          </h2>
          <div className="w-12 h-[1.5px] bg-[#d4af37]/60 mt-2" />
        </div>

        {/* Strengths Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {strengths.map((strength, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className={`card-editorial rounded-xl p-6 sm:p-7 flex flex-col space-y-3.5 ${
                idx === 4 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div className="p-2 rounded-lg bg-[#d4af37]/10 w-fit">
                {strength.icon}
              </div>

              <h3 className="font-serif text-lg font-bold text-slate-100">
                {strength.title}
              </h3>

              <p className="text-xs text-slate-300 font-sans font-light leading-relaxed">
                {strength.description}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
export default Strengths;
