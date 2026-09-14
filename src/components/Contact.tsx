import React, { useState, useEffect } from 'react';
import { Mail, Linkedin, FileText, Send, CheckCircle2, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchPortfolioSettings, FALLBACK_DATA, supabase, logEvent, triggerResumeDownload } from '../supabase';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [data, setData] = useState<any>(null);
  const [activeResumeUrl, setActiveResumeUrl] = useState<string>('/SALMANUL FARIS MK.pdf');

  const loadContactData = React.useCallback(() => {
    fetchPortfolioSettings('contact').then((res) => {
      if (res) setData(res);
      if (res?.resume_file) {
        setActiveResumeUrl(res.resume_file);
      } else {
        fetchPortfolioSettings('hero').then((heroRes) => {
          if (heroRes?.resume_pdf) {
            setActiveResumeUrl(heroRes.resume_pdf);
          } else if (heroRes?.cta_secondary_link) {
            setActiveResumeUrl(heroRes.cta_secondary_link);
          } else {
            const cached = localStorage.getItem('cms_uploaded_resume');
            if (cached) setActiveResumeUrl(cached);
          }
        });
      }
    });
  }, []);

  useEffect(() => {
    loadContactData();

    const handleUpdate = (e: any) => {
      if (!e.detail || e.detail.key === 'contact' || e.detail.key === 'hero') {
        loadContactData();
      }
    };

    window.addEventListener('cms_data_updated', handleUpdate as EventListener);
    window.addEventListener('storage', loadContactData);

    return () => {
      window.removeEventListener('cms_data_updated', handleUpdate as EventListener);
      window.removeEventListener('storage', loadContactData);
    };
  }, [loadContactData]);

  const contactData = data || FALLBACK_DATA.contact;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // 1. Save submission to Supabase
      await supabase.from('contact_submissions').insert({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message
      });

      // 2. Log analytics event
      await logEvent('contact_submission');

      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      }, 5000);
    } catch (error) {
      console.error('Contact submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactLinks: Array<{
    icon: React.ReactNode;
    label: string;
    value: string;
    href: string;
    description: string;
    download?: boolean;
  }> = [
    {
      icon: <Mail className="w-4 h-4 text-[#d4af37]" />,
      label: 'Professional Email',
      value: contactData.email || 'salmanulfarismk@outlook.com',
      href: `mailto:${contactData.email || 'salmanulfarismk@outlook.com'}`,
      description: 'Preferred for inquiries and opportunities',
    },
    {
      icon: <Linkedin className="w-4 h-4 text-[#d4af37]" />,
      label: 'LinkedIn Profile',
      value: contactData.linkedin?.replace('https://www.', '')?.replace('https://', '') || 'linkedin.com/in/salmanulfarismk',
      href: contactData.linkedin || 'https://www.linkedin.com/in/salmanulfarismk',
      description: 'Professional background & connection',
    },
    ...(contactData.phone ? [{
      icon: <Phone className="w-4 h-4 text-[#d4af37]" />,
      label: 'Phone / WhatsApp',
      value: contactData.phone,
      href: `tel:${contactData.phone}`,
      description: 'Direct communication',
    }] : []),
    {
      icon: <FileText className="w-4 h-4 text-[#d4af37]" />,
      label: 'Curriculum Vitae',
      value: 'Salmanul Faris MK — CMA (USA).pdf',
      href: activeResumeUrl,
      description: 'Comprehensive qualifications & experience',
      download: true,
    },
  ];

  return (
    <section id="contact" className="relative py-24 w-full bg-[#030712] overflow-hidden border-t border-slate-800/60">
      {/* Background glow */}
      <div className="absolute top-[15%] right-[-10%] w-[32vw] h-[32vw] rounded-full pointer-events-none gold-glow-blob" />
      <div className="absolute bottom-[5%] left-[-10%] w-[35vw] h-[35vw] rounded-full pointer-events-none blue-glow-blob" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-2">
          <span className="text-xs uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold">
            Direct Communication
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-100">
            Get in Touch
          </h2>
          <div className="w-12 h-[1.5px] bg-[#d4af37]/60 mt-2" />
          <p className="text-xs sm:text-sm text-slate-300 font-sans font-light max-w-lg leading-relaxed pt-2">
            Open to full-time accounting roles, finance executive positions, and consulting opportunities. Reach out directly or submit a message below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start max-w-6xl mx-auto">

          {/* Left: Contact Channels */}
          <div className="lg:col-span-5 space-y-4">
            {contactLinks.map((link, idx) => (
              <motion.a
                key={idx}
                href={link.href}
                target={link.download ? undefined : '_blank'}
                rel={link.download ? undefined : 'noreferrer'}
                onClick={link.download ? (e) => {
                  e.preventDefault();
                  triggerResumeDownload(link.href);
                } : undefined}
                initial={{ opacity: 0, x: -15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className="flex items-center gap-4 p-4 rounded-xl card-editorial hover:border-[#d4af37]/35 transition-colors cursor-pointer group"
              >
                <div className="p-2.5 rounded-lg bg-[#040813] border border-slate-800 text-[#d4af37] group-hover:border-[#d4af37]/30 transition-colors flex-shrink-0">
                  {link.icon}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-sans font-semibold">
                    {link.label}
                  </span>
                  <span className="text-xs text-slate-100 font-sans font-medium truncate group-hover:text-[#d4af37] transition-colors">
                    {link.value}
                  </span>
                  <span className="text-[11px] text-slate-400 font-sans">
                    {link.description}
                  </span>
                </div>
              </motion.a>
            ))}

            {/* Availability Callout */}
            <div className="p-4 rounded-xl bg-[#080e1e] border border-emerald-500/20 space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold text-emerald-400 font-sans">
                  Immediate Availability
                </span>
              </div>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                {contactData.availability_note || 'Available for full-time corporate finance, senior accounting, and consulting roles with flexible reporting structures.'}
              </p>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="p-6 sm:p-8 rounded-xl card-editorial"
            >
              {isSubmitted ? (
                <div className="flex flex-col items-center justify-center text-center py-10 space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  <h4 className="font-serif text-2xl text-slate-100 font-bold">Message Received</h4>
                  <p className="text-xs text-slate-300 font-sans font-light max-w-sm">
                    Thank you for reaching out. I will review your message and reply promptly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="cf-name" className="text-xs font-medium text-slate-300 font-sans">
                        Your Name <span className="text-[#d4af37]">*</span>
                      </label>
                      <input
                        id="cf-name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="John Doe"
                        className="w-full bg-[#040813] border border-slate-700/80 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#d4af37] transition-colors font-sans"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="cf-email" className="text-xs font-medium text-slate-300 font-sans">
                        Email Address <span className="text-[#d4af37]">*</span>
                      </label>
                      <input
                        id="cf-email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="john@company.com"
                        className="w-full bg-[#040813] border border-slate-700/80 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#d4af37] transition-colors font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="cf-phone" className="text-xs font-medium text-slate-300 font-sans">
                        Phone Number <span className="text-slate-500 text-[11px]">(Optional)</span>
                      </label>
                      <input
                        id="cf-phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full bg-[#040813] border border-slate-700/80 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#d4af37] transition-colors font-sans"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="cf-subject" className="text-xs font-medium text-slate-300 font-sans">
                        Subject <span className="text-[#d4af37]">*</span>
                      </label>
                      <input
                        id="cf-subject"
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Finance Role Opportunity / Inquiry"
                        className="w-full bg-[#040813] border border-slate-700/80 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#d4af37] transition-colors font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="cf-message" className="text-xs font-medium text-slate-300 font-sans">
                      Message <span className="text-[#d4af37]">*</span>
                    </label>
                    <textarea
                      id="cf-message"
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Please share details regarding your organization, role requirements, or collaboration scope..."
                      className="w-full bg-[#040813] border border-slate-700/80 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#d4af37] transition-colors resize-none font-sans"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-lg text-xs uppercase font-bold tracking-wider bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-70"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </motion.div>
          </div>

        </div>

      </div>
    </section>
  );
};
export default Contact;
