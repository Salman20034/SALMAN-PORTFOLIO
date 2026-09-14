import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, LineChart, FileText, Layout, PieChart, ShieldCheck } from 'lucide-react';

interface Service {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export const Services: React.FC = () => {
  const services: Service[] = [
    {
      title: 'Financial Analysis',
      description: 'Granular assessment of ratios, gross margins, and operational variances. Translates corporate balance sheets into clear indicators of structural health and growth velocity.',
      icon: <LineChart className="w-5 h-5 text-gold-400" />
    },
    {
      title: 'Budgeting & Forecasting',
      description: 'Construction of detail-oriented annual operating plans and rolling forecasts. Bridges future corporate milestones with actual capital allocations and market constraints.',
      icon: <BarChart3 className="w-5 h-5 text-gold-400" />
    },
    {
      title: 'Management Reporting',
      description: 'Delivery of tailored reporting structures, department KPIs, and operational dashboards. Ensures internal leadership teams have immediate access to performance diagnostics.',
      icon: <FileText className="w-5 h-5 text-gold-400" />
    },
    {
      title: 'Financial Modeling',
      description: 'Assembly of fully integrated 3-statement forecast engines and sensitivity frameworks. Built using modular design principles to support M&A analysis or capital budgeting.',
      icon: <Layout className="w-5 h-5 text-gold-400" />
    },
    {
      title: 'Business Performance Analysis',
      description: 'Identification of overhead redundancies, inventory bottlenecks, and margin leakages. Evaluates business divisions to target cash flow optimization avenues.',
      icon: <PieChart className="w-5 h-5 text-gold-400" />
    },
    {
      title: 'Strategic Financial Insights',
      description: 'Bespoke board-level briefings and strategic growth support. Synthesizes complex financial realities into actionable advisory insights for enterprise management.',
      icon: <ShieldCheck className="w-5 h-5 text-gold-400" />
    }
  ];

  return (
    <section id="services" className="relative py-28 w-full bg-navy-950 overflow-hidden border-t border-gold-400/5">
      {/* Background glow blobs */}
      <div className="absolute top-[40%] left-[-15%] w-[45vw] h-[45vw] blue-glow-blob z-0 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center justify-center text-center mb-20 space-y-4">
          <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-gold-400 font-sans">
            Areas of Practice
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight font-serif text-slate-100">
            Professional Offerings
          </h2>
          <div className="w-16 h-[1px] bg-gold-400/50 mt-2"></div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 rounded-xl glass-panel relative overflow-hidden group hover:border-gold-400/35 transition-all duration-500 flex flex-col justify-between"
            >
              {/* Top Accent Gradient overlay */}
              <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

              <div className="space-y-6">
                {/* Icon Container */}
                <div className="p-3 rounded-lg bg-gold-400/10 border border-gold-400/20 w-fit group-hover:border-gold-400/40 transition-colors duration-300">
                  {service.icon}
                </div>

                {/* Service Details */}
                <div className="space-y-3">
                  <h3 className="font-serif text-xl text-slate-100 font-semibold tracking-wide group-hover:text-gold-400 transition-colors duration-300">
                    {service.title}
                  </h3>
                  <p className="text-xs text-slate-400 font-sans font-light leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
export default Services;
