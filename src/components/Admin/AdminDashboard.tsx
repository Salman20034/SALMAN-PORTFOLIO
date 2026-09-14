import React, { useState, useEffect } from 'react';
import { supabase, uploadFile, FALLBACK_DATA } from '../../supabase';
import { LucideIcon } from '../LucideIcon';
import {
  BarChart3, FileText, Briefcase, Settings, Award, Layers, Mail, Globe, LogOut,
  Upload, Save, Plus, Trash2, Edit2, CheckCircle2, AlertCircle, Eye, ShieldCheck, ChevronRight, X, Download
} from 'lucide-react';

interface AdminDashboardProps {
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'hero' | 'about' | 'experience' | 'skills' | 'projects' | 'certifications' | 'expertise' | 'contact' | 'seo' | 'messages'>('analytics');
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const triggerResumeDownload = (url: string) => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'SALMANUL_FARIS_MK_CV.pdf');
    link.setAttribute('target', '_blank');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Analytics Stats
  const [stats, setStats] = useState({ visits: 0, downloads: 0, submissions: 0, clicks: 0 });
  const [messages, setMessages] = useState<any[]>([]);
  const [trafficData, setTrafficData] = useState<{ date: string; count: number }[]>([]);
  const [popularProjects, setPopularProjects] = useState<{ title: string; count: number }[]>([]);
  const [recentEvents, setRecentEvents] = useState<any[]>([]);

  // Portfolio Section States
  const [heroData, setHeroData] = useState<any>(null);
  const [aboutData, setAboutData] = useState<any>(null);
  const [contactData, setContactData] = useState<any>(null);
  const [seoData, setSeoData] = useState<any>(null);

  // Table Lists
  const [experiences, setExperiences] = useState<any[]>([]);
  const [skillsList, setSkillsList] = useState<any[]>([]);
  const [projectsList, setProjectsList] = useState<any[]>([]);
  const [certificationsList, setCertificationsList] = useState<any[]>([]);
  const [expertiseList, setExpertiseList] = useState<any[]>([]);

  // Item Editing Modals / Forms
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [skillTagInput, setSkillTagInput] = useState('');
  const [skillCommaText, setSkillCommaText] = useState('');

  // Load all dashboard content on mount
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Analytics
      const { data: analyticsData } = await supabase.from('analytics_events').select('event_name, details, created_at').order('created_at', { ascending: false });
      if (analyticsData) {
        const counts = { visits: 0, downloads: 0, submissions: 0, clicks: 0 };
        const projectClicks: Record<string, number> = {};
        const dailyVisits: Record<string, number> = {};
        
        // Initialize last 7 days of dailyVisits
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          dailyVisits[dateStr] = 0;
        }

        analyticsData.forEach((evt: any) => {
          if (evt.event_name === 'visit') counts.visits++;
          else if (evt.event_name === 'resume_download') counts.downloads++;
          else if (evt.event_name === 'contact_submission') counts.submissions++;
          else if (evt.event_name === 'project_click') counts.clicks++;

          // Traffic over time (visits count)
          if (evt.event_name === 'visit' && evt.created_at) {
            const dateStr = new Date(evt.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            if (dailyVisits[dateStr] !== undefined) {
              dailyVisits[dateStr]++;
            }
          }

          // Project clicks analysis
          if (evt.event_name === 'project_click') {
            const title = evt.details?.project_title || 'Unknown Project';
            projectClicks[title] = (projectClicks[title] || 0) + 1;
          }
        });

        setStats(counts);
        setRecentEvents(analyticsData.slice(0, 15)); // Save recent 15 events
        
        // Set traffic over time
        const trafficArray = Object.keys(dailyVisits).map(key => ({
          date: key,
          count: dailyVisits[key]
        }));
        setTrafficData(trafficArray);

        // Set popular projects sorted
        const popArray = Object.keys(projectClicks).map(key => ({
          title: key,
          count: projectClicks[key]
        })).sort((a, b) => b.count - a.count);
        setPopularProjects(popArray);
      }

      // 2. Fetch Contact Messages
      const { data: contactMsgs } = await supabase.from('contact_submissions').select('*').order('created_at', { ascending: false });
      if (contactMsgs) setMessages(contactMsgs);

      // 3. Fetch Settings Keys
      const { data: settingsData } = await supabase.from('portfolio_settings').select('*');
      if (settingsData && settingsData.length > 0) {
        settingsData.forEach((setting: any) => {
          if (setting.key === 'hero') setHeroData(setting.value);
          else if (setting.key === 'about') {
            const val = setting.value || {};
            if (!val.qualifications || val.qualifications.length === 0) {
              val.qualifications = FALLBACK_DATA.about.qualifications;
            }
            setAboutData(val);
          }
          else if (setting.key === 'contact') setContactData(setting.value);
          else if (setting.key === 'seo') setSeoData(setting.value);
        });
      } else {
        // Fallbacks from cache or constants
        setHeroData(JSON.parse(localStorage.getItem('cms_settings_hero') || JSON.stringify(FALLBACK_DATA.hero)));
        const cachedAbout = JSON.parse(localStorage.getItem('cms_settings_about') || JSON.stringify(FALLBACK_DATA.about));
        if (!cachedAbout.qualifications || cachedAbout.qualifications.length === 0) {
          cachedAbout.qualifications = FALLBACK_DATA.about.qualifications;
        }
        setAboutData(cachedAbout);
        setContactData(JSON.parse(localStorage.getItem('cms_settings_contact') || JSON.stringify(FALLBACK_DATA.contact)));
        setSeoData(JSON.parse(localStorage.getItem('cms_settings_seo') || JSON.stringify(FALLBACK_DATA.seo)));
      }

      // 4. Fetch Lists with cache fallback
      const { data: exp } = await supabase.from('experiences').select('*').order('order_index', { ascending: true });
      if (exp && exp.length > 0) {
        setExperiences(exp);
        try { localStorage.setItem('cms_experiences', JSON.stringify(exp)); } catch {}
      } else {
        const cached = localStorage.getItem('cms_experiences');
        setExperiences(cached ? JSON.parse(cached) : FALLBACK_DATA.experiences);
      }

      const { data: skl } = await supabase.from('skills').select('*').order('order_index', { ascending: true });
      if (skl && skl.length > 0) {
        setSkillsList(skl);
        try { localStorage.setItem('cms_skills', JSON.stringify(skl)); } catch {}
      } else {
        const cached = localStorage.getItem('cms_skills');
        setSkillsList(cached ? JSON.parse(cached) : FALLBACK_DATA.skills);
      }

      const { data: prj } = await supabase.from('projects').select('*').order('order_index', { ascending: true });
      if (prj && prj.length > 0) {
        setProjectsList(prj);
        try { localStorage.setItem('cms_projects', JSON.stringify(prj)); } catch {}
      } else {
        const cached = localStorage.getItem('cms_projects');
        setProjectsList(cached ? JSON.parse(cached) : FALLBACK_DATA.projects);
      }

      const { data: crt } = await supabase.from('certifications').select('*').order('order_index', { ascending: true });
      if (crt && crt.length > 0) {
        setCertificationsList(crt);
        try { localStorage.setItem('cms_certifications', JSON.stringify(crt)); } catch {}
      } else {
        const cached = localStorage.getItem('cms_certifications');
        setCertificationsList(cached ? JSON.parse(cached) : FALLBACK_DATA.certifications);
      }

      const { data: expList } = await supabase.from('expertise').select('*').order('order_index', { ascending: true });
      if (expList && expList.length > 0) {
        setExpertiseList(expList);
        try { localStorage.setItem('cms_expertise', JSON.stringify(expList)); } catch {}
      } else {
        const cached = localStorage.getItem('cms_expertise');
        setExpertiseList(cached ? JSON.parse(cached) : FALLBACK_DATA.expertise);
      }

    } catch (error) {
      console.error('Failed to load portfolio CMS data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onLogout();
  };

  // Helper: Trigger Feedback Status
  const showFeedback = (type: 'success' | 'error', message: string) => {
    setSaveStatus({ type, message });
    setTimeout(() => setSaveStatus(null), 4000);
  };

  const isValidUuid = (id: any) => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  // Generic Save Settings Handler (Hero, About, Contact, SEO)
  const saveSettings = async (key: string, value: any) => {
    setLoading(true);
    try {
      try {
        localStorage.setItem(`cms_settings_${key}`, JSON.stringify(value));
      } catch {}
      window.dispatchEvent(new CustomEvent('cms_data_updated', { detail: { key } }));

      const { error } = await supabase
        .from('portfolio_settings')
        .upsert({ key, value, updated_at: new Date().toISOString() });

      if (error) console.warn(`Supabase save notice for ${key}:`, error);
      showFeedback('success', `${key.toUpperCase()} configurations updated successfully.`);
    } catch (err: any) {
      console.error(err);
      showFeedback('error', `Failed to update settings: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Generic File Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, bucket: string, onUploadComplete: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      // Try uploading to Supabase Storage
      const publicUrl = await uploadFile(bucket, file.name, file);
      onUploadComplete(publicUrl);
      showFeedback('success', `File "${file.name}" uploaded successfully.`);
    } catch (err: any) {
      console.error('File upload error:', err);
      showFeedback('error', `Storage upload failed. Ensure bucket "${bucket}" exists in Supabase Storage or enter URL manually.`);
    } finally {
      setLoading(false);
    }
  };

  // CRUD handlers for database tables with resilient cache sync
  const saveTableItem = async (tableName: string, item: any) => {
    setLoading(true);
    try {
      let error;
      let insertedId: string | undefined;
      const { id, created_at, ...cleanItem } = item;

      if (id && isValidUuid(id)) {
        // Edit existing record in Supabase
        const { error: err } = await supabase.from(tableName).update(cleanItem).eq('id', id);
        error = err;
      } else {
        // Insert new record in Supabase
        const { data: inserted, error: err } = await supabase
          .from(tableName)
          .insert({ ...cleanItem, order_index: item.order_index ?? 0 })
          .select();
        error = err;
        if (inserted && inserted[0]?.id) {
          insertedId = inserted[0].id;
        }
      }

      if (error) {
        console.warn(`Supabase table save warning for ${tableName}:`, error);
      }

      // Sync local cache
      try {
        const cachedRaw = localStorage.getItem(`cms_${tableName}`);
        let currentList: any[] = cachedRaw ? JSON.parse(cachedRaw) : ((FALLBACK_DATA as any)[tableName] || []);
        if (id) {
          const idx = currentList.findIndex((x: any) => x.id === id);
          if (idx !== -1) {
            currentList[idx] = { ...currentList[idx], ...cleanItem, id };
          } else {
            currentList.push({ ...cleanItem, id: insertedId || id });
          }
        } else {
          currentList.push({ ...cleanItem, id: insertedId || `local_${Date.now()}` });
        }
        localStorage.setItem(`cms_${tableName}`, JSON.stringify(currentList));
      } catch (cacheErr) {
        console.warn('Cache update notice:', cacheErr);
      }

      // Broadcast event so public homepage reflects immediately
      window.dispatchEvent(new CustomEvent('cms_data_updated', { detail: { tableName } }));

      // Auto-sync About section role if editing primary experience
      if (tableName === 'experiences' && item.position && item.company && aboutData) {
        const updatedAbout = {
          ...aboutData,
          current_role: `${item.position} · ${item.company}`,
          qualifications: (aboutData.qualifications || []).map((q: any) => {
            if (
              q.title?.toLowerCase().includes('accountant') ||
              q.title?.toLowerCase().includes('executive') ||
              q.subtitle?.toLowerCase().includes('codo') ||
              q.subtitle === item.company
            ) {
              return { ...q, title: item.position, subtitle: item.company };
            }
            return q;
          })
        };
        setAboutData(updatedAbout);
        await supabase.from('portfolio_settings').upsert({ key: 'about', value: updatedAbout, updated_at: new Date().toISOString() });
      }

      showFeedback('success', `Item saved successfully.`);
      setEditingItem(null);
      setIsAddingNew(false);
      setSkillTagInput('');
      await loadDashboardData();
    } catch (err: any) {
      console.error(err);
      showFeedback('error', `Save failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const deleteTableItem = async (tableName: string, id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    setLoading(true);
    try {
      if (isValidUuid(id)) {
        const { error } = await supabase.from(tableName).delete().eq('id', id);
        if (error) console.warn(`Supabase delete notice for ${tableName}:`, error);
      }

      // Sync local cache
      try {
        const cachedRaw = localStorage.getItem(`cms_${tableName}`);
        let currentList: any[] = cachedRaw ? JSON.parse(cachedRaw) : ((FALLBACK_DATA as any)[tableName] || []);
        currentList = currentList.filter((x: any) => x.id !== id);
        localStorage.setItem(`cms_${tableName}`, JSON.stringify(currentList));
      } catch (cacheErr) {
        console.warn('Cache delete notice:', cacheErr);
      }

      // Broadcast real-time event
      window.dispatchEvent(new CustomEvent('cms_data_updated', { detail: { tableName } }));

      showFeedback('success', `Item deleted successfully.`);
      await loadDashboardData();
    } catch (err: any) {
      console.error(err);
      showFeedback('error', `Delete failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { id: 'analytics', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'hero', label: 'Hero Header', icon: <FileText className="w-4 h-4" /> },
    { id: 'about', label: 'About Details', icon: <ChevronRight className="w-4 h-4" /> },
    { id: 'experience', label: 'Experiences', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'skills', label: 'Skills & Tools', icon: <Settings className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects list', icon: <Layers className="w-4 h-4" /> },
    { id: 'certifications', label: 'Credentials', icon: <Award className="w-4 h-4" /> },
    { id: 'expertise', label: 'Expertise Cards', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'contact', label: 'Contact Info', icon: <Mail className="w-4 h-4" /> },
    { id: 'seo', label: 'SEO Config', icon: <Globe className="w-4 h-4" /> },
    { id: 'messages', label: 'Submissions', icon: <Mail className="w-4 h-4" />, badge: messages.length },
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col lg:flex-row font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 bg-[#070d1e] border-b lg:border-b-0 lg:border-r border-[#d4af37]/10 flex flex-col justify-between flex-shrink-0 z-20">
        <div>
          {/* Header Panel */}
          <div className="p-6 border-b border-[#d4af37]/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded bg-[#d4af37] flex items-center justify-center font-serif font-bold text-[#030712] text-lg shadow-md shadow-[#d4af37]/10">
                CMS
              </div>
              <div>
                <h1 className="text-xs uppercase tracking-widest font-bold text-slate-100 font-serif">Salmanul Faris</h1>
                <p className="text-[9px] uppercase tracking-wider text-[#d4af37] font-semibold font-sans mt-0.5">Control Panel</p>
              </div>
            </div>
            
            {/* Mobile Menu Toggle button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-1.5 rounded border border-[#d4af37]/25 text-[#d4af37] hover:bg-[#d4af37]/10 transition-all focus:outline-none"
              aria-label="Toggle Navigation"
            >
              {isMenuOpen ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className={`p-4 space-y-1 lg:block ${isMenuOpen ? 'block' : 'hidden'}`}>
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id as any); setEditingItem(null); setIsAddingNew(false); setIsMenuOpen(false); }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 ${
                  activeTab === item.id
                    ? 'bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/20 shadow-md shadow-[#d4af37]/5'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="bg-[#d4af37] text-[#030712] text-[8px] font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Footer Panel */}
        <div className={`p-4 border-t border-[#d4af37]/10 lg:block ${isMenuOpen ? 'block' : 'hidden'}`}>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-bold tracking-wider uppercase text-rose-400 hover:bg-rose-950/20 border border-transparent hover:border-rose-500/20 transition-all duration-300"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full z-10">
        {/* Floating feedback alert */}
        {saveStatus && (
          <div className={`fixed top-6 right-6 z-50 p-4 rounded-xl border flex items-center gap-2.5 shadow-2xl backdrop-blur-md max-w-md ${
            saveStatus.type === 'success'
              ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-950/80 border-rose-500/30 text-rose-300'
          }`}>
            {saveStatus.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
            <span className="text-xs font-medium font-sans leading-snug">{saveStatus.message}</span>
          </div>
        )}

        {/* Loading Overlay */}
        {loading && (
          <div className="fixed inset-0 bg-[#030712]/40 backdrop-blur-[2px] z-50 flex items-center justify-center pointer-events-none">
            <div className="glass-panel p-4 rounded-lg flex items-center gap-3">
              <span className="w-3.5 h-3.5 rounded-full border-2 border-[#d4af37] border-t-transparent animate-spin" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37]">Processing</span>
            </div>
          </div>
        )}

        {/* Tab content renders below */}

        {/* 1. OVERVIEW & ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h2 className="font-serif text-3xl font-bold text-slate-100">Analytics Overview</h2>
              <p className="text-xs text-slate-400 font-sans font-light mt-1">Real-time metrics log for website engagement.</p>
            </div>

            {/* Metrics cards grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'Total Visits', val: stats.visits, sub: 'Page Views' },
                { label: 'Resume Downloads', val: stats.downloads, sub: 'PDF Downloads' },
                { label: 'Form Submissions', val: stats.submissions, sub: 'Contact Submissions' },
                { label: 'Project Clicks', val: stats.clicks, sub: 'Case Study Reviews' },
              ].map((card, i) => (
                <div key={i} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#d4af37]/5 to-transparent rounded-bl-full pointer-events-none" />
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-sans font-bold">{card.label}</p>
                  <p className="text-3xl font-serif font-bold text-[#d4af37] mt-3 leading-none">{card.val}</p>
                  <p className="text-[9px] text-slate-500 font-sans mt-2">{card.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Traffic Chart */}
              <div className="lg:col-span-8 glass-panel p-6 md:p-8 rounded-2xl space-y-6">
                <h3 className="font-serif text-lg font-bold text-slate-200 uppercase tracking-wider border-b border-[#d4af37]/10 pb-3">Daily Traffic Trend (Last 7 Days)</h3>
                {trafficData.length > 0 ? (
                  <div className="space-y-4">
                    <div className="h-48 flex items-end gap-3.5 pt-4">
                      {trafficData.map((dataPoint, idx) => {
                        const maxCount = Math.max(...trafficData.map(d => d.count), 1);
                        const pct = (dataPoint.count / maxCount) * 100;
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                            <div className="text-[10px] text-[#d4af37] font-bold opacity-0 group-hover:opacity-100 transition-opacity mb-2">
                              {dataPoint.count}
                            </div>
                            <div
                              className="w-full rounded bg-[#d4af37]/20 border border-[#d4af37]/35 group-hover:bg-[#d4af37] transition-all duration-300"
                              style={{ height: `${Math.max(pct, 4)}%` }}
                            />
                            <span className="text-[8px] uppercase font-bold tracking-wider text-slate-500 mt-3 whitespace-nowrap">
                              {dataPoint.date}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 font-sans italic py-4">Not enough traffic data to display chart.</p>
                )}
              </div>

              {/* Popular Projects */}
              <div className="lg:col-span-4 glass-panel p-6 md:p-8 rounded-2xl space-y-6">
                <h3 className="font-serif text-lg font-bold text-slate-200 uppercase tracking-wider border-b border-[#d4af37]/10 pb-3">Case Study Popularity</h3>
                {popularProjects.length > 0 ? (
                  <div className="space-y-4 pt-2">
                    {popularProjects.slice(0, 5).map((proj, idx) => {
                      const maxClicks = Math.max(...popularProjects.map(p => p.count), 1);
                      const pct = (proj.count / maxClicks) * 100;
                      return (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex justify-between items-center text-[10px] font-sans">
                            <span className="text-slate-300 font-bold truncate pr-3 max-w-[160px]">{proj.title}</span>
                            <span className="text-[#d4af37] font-mono font-bold">{proj.count} clicks</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                            <div className="h-full rounded-full bg-[#d4af37]" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 font-sans italic py-4">No project clicks logged yet.</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Events Log */}
              <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
                <h3 className="font-serif text-lg font-bold text-slate-200 uppercase tracking-wider border-b border-[#d4af37]/10 pb-3">Real-time Visitor Logs</h3>
                {recentEvents.length > 0 ? (
                  <div className="space-y-3.5 max-h-96 overflow-y-auto pr-2">
                    {recentEvents.map((evt, idx) => {
                      let desc = 'Page visit';
                      let color = 'text-[#d4af37]';
                      if (evt.event_name === 'resume_download') {
                        desc = 'Downloaded resume PDF';
                        color = 'text-emerald-400';
                      } else if (evt.event_name === 'contact_submission') {
                        desc = 'Submitted contact message';
                        color = 'text-blue-400';
                      } else if (evt.event_name === 'project_click') {
                        desc = `Reviewed project: ${evt.details?.project_title || ''}`;
                        color = 'text-amber-400';
                      }

                      // Parse user agent basics
                      const ua = evt.details?.user_agent || '';
                      let os = 'Unknown Device';
                      if (ua.includes('Windows')) os = 'Windows PC';
                      else if (ua.includes('Macintosh')) os = 'macOS';
                      else if (ua.includes('Android')) os = 'Android Phone';
                      else if (ua.includes('iPhone')) os = 'iPhone';
                      else if (ua.includes('Linux')) os = 'Linux PC';

                      return (
                        <div key={idx} className="flex justify-between items-start gap-4 p-3 rounded-lg bg-[#070d1e]/50 border border-slate-900 text-[10px] font-sans">
                          <div>
                            <div className={`font-bold ${color} uppercase tracking-wider`}>{desc}</div>
                            <div className="text-slate-500 font-light mt-0.5">
                              Device: {os} · Screen: {evt.details?.screen || 'N/A'}
                            </div>
                          </div>
                          <span className="text-slate-600 font-mono flex-shrink-0 text-[9px] mt-0.5">
                            {new Date(evt.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 font-sans italic py-4">No visitor events recorded.</p>
                )}
              </div>

              {/* Recent Contact Messages */}
              <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
                <h3 className="font-serif text-lg font-bold text-slate-200 uppercase tracking-wider border-b border-[#d4af37]/10 pb-3">Recent Contact Inquiries</h3>
                {messages.length === 0 ? (
                  <p className="text-xs text-slate-500 font-sans italic py-4">No contact messages received yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs font-sans">
                      <thead>
                        <tr className="border-b border-[#d4af37]/15 text-[#d4af37] font-bold">
                          <th className="pb-3 pr-4">Sender</th>
                          <th className="pb-3 pr-4">Subject</th>
                          <th className="pb-3 text-center">View</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/60">
                        {messages.slice(0, 5).map((msg) => (
                          <tr key={msg.id} className="hover:bg-slate-900/35 transition-colors">
                            <td className="py-3.5 pr-4 font-semibold text-slate-200">
                              <div>{msg.name}</div>
                              <div className="text-[9px] text-slate-500 font-light">
                                {msg.email} {msg.phone && `· Phone: ${msg.phone}`}
                              </div>
                            </td>
                            <td className="py-3.5 pr-4 font-semibold text-[#d4af37]/90 truncate max-w-[120px]">{msg.subject}</td>
                            <td className="py-3.5 text-center">
                              <button
                                onClick={() => { setActiveTab('messages'); }}
                                className="text-[#d4af37] hover:text-white transition-colors"
                              >
                                <Eye className="w-4 h-4 mx-auto" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. HERO MANAGEMENT TAB */}
        {activeTab === 'hero' && heroData && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h2 className="font-serif text-3xl font-bold text-slate-100">Hero Section Management</h2>
              <p className="text-xs text-slate-400 font-sans font-light mt-1">Manage main title, badging, KPI achievements, and hero assets.</p>
            </div>

            <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Full Name</label>
                  <input
                    type="text"
                    value={heroData.name || ''}
                    onChange={(e) => setHeroData({ ...heroData, name: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/35 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Professional Designation</label>
                  <input
                    type="text"
                    value={heroData.designation || ''}
                    onChange={(e) => setHeroData({ ...heroData, designation: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/35 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Headline</label>
                <input
                  type="text"
                  value={heroData.headline || ''}
                  onChange={(e) => setHeroData({ ...heroData, headline: e.target.value })}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/35 transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Subheadline</label>
                <textarea
                  rows={3}
                  value={heroData.subheadline || ''}
                  onChange={(e) => setHeroData({ ...heroData, subheadline: e.target.value })}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/35 transition-colors resize-none"
                />
              </div>

              {/* Badges / Quick Highlights */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Credential Badges (One per line)</label>
                <textarea
                  rows={3}
                  value={heroData.badges?.join('\n') || ''}
                  onChange={(e) => setHeroData({ ...heroData, badges: e.target.value.split('\n').filter(b => b.trim() !== '') })}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none resize-none font-sans"
                  placeholder="✓ CMA (USA) Qualified"
                />
              </div>

              {/* CTA Buttons Configuration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#d4af37]/10">
                <div className="p-4 rounded-xl bg-[#070d1e]/40 border border-[#d4af37]/10 space-y-3">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Primary CTA Button</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Text Label</label>
                      <input
                        type="text"
                        value={heroData.cta_primary_text || ''}
                        onChange={(e) => setHeroData({ ...heroData, cta_primary_text: e.target.value })}
                        className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-1.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Link URL</label>
                      <input
                        type="text"
                        value={heroData.cta_primary_link || ''}
                        onChange={(e) => setHeroData({ ...heroData, cta_primary_link: e.target.value })}
                        className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-1.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#070d1e]/40 border border-[#d4af37]/10 space-y-3">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Secondary CTA Button</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Text Label</label>
                      <input
                        type="text"
                        value={heroData.cta_secondary_text || ''}
                        onChange={(e) => setHeroData({ ...heroData, cta_secondary_text: e.target.value })}
                        className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-1.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Link URL</label>
                      <input
                        type="text"
                        value={heroData.cta_secondary_link || heroData.resume_pdf || ''}
                        onChange={(e) => setHeroData({ ...heroData, cta_secondary_link: e.target.value, resume_pdf: e.target.value })}
                        className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-1.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Statistics / KPI Editor */}
              <div className="pt-6 border-t border-[#d4af37]/10 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs uppercase font-bold tracking-widest text-[#d4af37] font-sans">Statistics (KPI Counters)</h3>
                  <button
                    onClick={() => {
                      const newKpis = [...(heroData.kpis || [])];
                      newKpis.push({ target: '100', suffix: '+', label: 'New KPI Label', isNumeric: false });
                      setHeroData({ ...heroData, kpis: newKpis });
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#d4af37]/10 border border-[#d4af37]/25 text-[10px] uppercase font-bold tracking-wider text-[#d4af37] hover:bg-[#d4af37] hover:text-[#030712] transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add KPI Card
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(heroData.kpis || []).map((kpi: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-xl bg-[#070d1e]/80 border border-[#d4af37]/10 relative space-y-3">
                      <button
                        onClick={() => {
                          const newKpis = heroData.kpis.filter((_: any, i: number) => i !== idx);
                          setHeroData({ ...heroData, kpis: newKpis });
                        }}
                        className="absolute top-3 right-3 text-rose-400 hover:text-rose-300 transition-colors"
                        title="Delete KPI"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Target Value</label>
                          <input
                            type="text"
                            value={kpi.target}
                            onChange={(e) => {
                              const newKpis = [...heroData.kpis];
                              const val = e.target.value;
                              newKpis[idx] = { ...kpi, target: kpi.isNumeric ? (Number(val) || 0) : val };
                              setHeroData({ ...heroData, kpis: newKpis });
                            }}
                            className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-1.5 text-xs text-slate-200"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Suffix</label>
                          <input
                            type="text"
                            value={kpi.suffix || ''}
                            onChange={(e) => {
                              const newKpis = [...heroData.kpis];
                              newKpis[idx] = { ...kpi, suffix: e.target.value };
                              setHeroData({ ...heroData, kpis: newKpis });
                            }}
                            className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-1.5 text-xs text-slate-200"
                            placeholder="e.g. +, %"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Label Description</label>
                        <input
                          type="text"
                          value={kpi.label}
                          onChange={(e) => {
                            const newKpis = [...heroData.kpis];
                            newKpis[idx] = { ...kpi, label: e.target.value };
                            setHeroData({ ...heroData, kpis: newKpis });
                          }}
                          className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-1.5 text-xs text-slate-200"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`kpi-numeric-${idx}`}
                          checked={!!kpi.isNumeric}
                          onChange={(e) => {
                            const newKpis = [...heroData.kpis];
                            newKpis[idx] = { ...kpi, isNumeric: e.target.checked, target: e.target.checked ? 0 : String(kpi.target) };
                            setHeroData({ ...heroData, kpis: newKpis });
                          }}
                          className="rounded border-[#d4af37]/20 text-[#d4af37] focus:ring-0"
                        />
                        <label htmlFor={`kpi-numeric-${idx}`} className="text-[9px] uppercase tracking-wider text-slate-400 font-sans font-bold select-none">
                          Animate counter (Numeric value only)
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Uploads */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#d4af37]/10">
                <div className="space-y-3">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Hero Video Path / URL</label>
                  <input
                    type="text"
                    value={heroData.hero_video || ''}
                    onChange={(e) => setHeroData({ ...heroData, hero_video: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none mb-2"
                  />
                  <div className="relative">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => handleFileUpload(e, 'hero-assets', (url) => setHeroData({ ...heroData, hero_video: url }))}
                      className="hidden"
                      id="hero-video-upload"
                    />
                    <label htmlFor="hero-video-upload" className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg border border-dashed border-[#d4af37]/20 text-slate-400 hover:text-white hover:border-[#d4af37]/45 cursor-pointer text-xs transition-all">
                      <Upload className="w-4 h-4" /> Upload Hero Video
                    </label>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Hero Image Path / URL</label>
                  <input
                    type="text"
                    value={heroData.hero_image || ''}
                    onChange={(e) => setHeroData({ ...heroData, hero_image: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none mb-2"
                  />
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'hero-assets', (url) => setHeroData({ ...heroData, hero_image: url }))}
                      className="hidden"
                      id="hero-image-upload"
                    />
                    <label htmlFor="hero-image-upload" className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg border border-dashed border-[#d4af37]/20 text-slate-400 hover:text-white hover:border-[#d4af37]/45 cursor-pointer text-xs transition-all">
                      <Upload className="w-4 h-4" /> Upload Hero Image
                    </label>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                      Resume PDF (Curriculum Vitae)
                    </label>
                    {(heroData.resume_pdf || heroData.cta_secondary_link) && (
                      <button
                        type="button"
                        onClick={() => triggerResumeDownload(heroData.resume_pdf || heroData.cta_secondary_link)}
                        className="px-2.5 py-1 rounded bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#d4af37] hover:bg-[#d4af37] hover:text-[#030712] text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" /> Test Download
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Resume PDF URL or upload below"
                    value={heroData.resume_pdf || heroData.cta_secondary_link || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHeroData({ ...heroData, resume_pdf: val, cta_secondary_link: val });
                      if (val) localStorage.setItem('cms_uploaded_resume', val);
                    }}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none mb-2"
                  />
                  <div className="relative">
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => handleFileUpload(e, 'resume-files', async (url) => {
                        const updatedHero = { ...heroData, resume_pdf: url, cta_secondary_link: url };
                        setHeroData(updatedHero);
                        try {
                          localStorage.setItem('cms_uploaded_resume', url);
                        } catch {}
                        await saveSettings('hero', updatedHero);
                      })}
                      className="hidden"
                      id="resume-pdf-upload"
                    />
                    <label htmlFor="resume-pdf-upload" className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg border border-dashed border-[#d4af37]/30 text-slate-300 hover:text-white hover:border-[#d4af37]/60 cursor-pointer text-xs transition-all bg-[#0c1427]">
                      <Upload className="w-4 h-4 text-[#d4af37]" /> Upload New Resume PDF (Auto-Saves to Website)
                    </label>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <button
                onClick={() => saveSettings('hero', heroData)}
                className="px-6 py-3 rounded-lg text-xs uppercase font-bold tracking-wider bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all flex items-center gap-2 shadow-lg animate-pulse"
              >
                <Save className="w-4 h-4" /> Save Hero Section
              </button>
            </div>
          </div>
        )}

        {/* 3. ABOUT MANAGEMENT TAB */}
        {activeTab === 'about' && aboutData && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h2 className="font-serif text-3xl font-bold text-slate-100">About Details Management</h2>
              <p className="text-xs text-slate-400 font-sans font-light mt-1">Manage description, summary and list qualifications.</p>
            </div>

            <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Main Bio / Description</label>
                <textarea
                  rows={4}
                  value={aboutData.description || ''}
                  onChange={(e) => setAboutData({ ...aboutData, description: e.target.value })}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/35 transition-colors resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Professional Summary</label>
                <textarea
                  rows={3}
                  value={aboutData.summary || ''}
                  onChange={(e) => setAboutData({ ...aboutData, summary: e.target.value })}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/35 transition-colors resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Highlights / Keywords (One per line)</label>
                <textarea
                  rows={4}
                  value={aboutData.highlights?.join('\n') || ''}
                  onChange={(e) => setAboutData({ ...aboutData, highlights: e.target.value.split('\n').filter(h => h.trim() !== '') })}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none resize-none font-sans"
                  placeholder="CMA (USA) Qualified"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#d4af37]/10">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Current Location</label>
                  <input
                    type="text"
                    value={aboutData.location || ''}
                    onChange={(e) => setAboutData({ ...aboutData, location: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/35 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Current Active Role</label>
                  <input
                    type="text"
                    value={aboutData.current_role || ''}
                    onChange={(e) => setAboutData({ ...aboutData, current_role: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/35 transition-colors"
                  />
                </div>
              </div>

              {/* Qualifications / Credential Cards Editor */}
              <div className="pt-6 border-t border-[#d4af37]/10 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div>
                    <h3 className="text-xs uppercase font-bold tracking-widest text-[#d4af37] font-sans">
                      Academic & Professional Credentials / Highlights Cards
                    </h3>
                    <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                      Edit the 3 milestone cards shown on the About section (e.g. CMA Qualified, BCom, Accounting Operations).
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const newQuals = [...(aboutData.qualifications || [])];
                      newQuals.push({ title: 'New Milestone / Role', subtitle: 'Organization or Focus Area', description: 'Brief description of duties, qualifications or coursework.', icon: 'Building2' });
                      setAboutData({ ...aboutData, qualifications: newQuals });
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#d4af37]/10 border border-[#d4af37]/25 text-[10px] uppercase font-bold tracking-wider text-[#d4af37] hover:bg-[#d4af37] hover:text-[#030712] transition-all self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Credential Card
                  </button>
                </div>

                <div className="space-y-4">
                  {(aboutData.qualifications || []).map((q: any, idx: number) => (
                    <div key={idx} className="p-5 rounded-xl bg-[#070d1e]/80 border border-[#d4af37]/10 relative space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-[10px] font-mono text-[#d4af37] uppercase tracking-wider font-bold">
                          Card #{idx + 1}: {q.title || 'Untitled Card'}
                        </span>
                        <button
                          onClick={() => {
                            const newQuals = aboutData.qualifications.filter((_: any, i: number) => i !== idx);
                            setAboutData({ ...aboutData, qualifications: newQuals });
                          }}
                          className="text-rose-400 hover:text-rose-300 transition-colors p-1"
                          title="Delete Qualification Card"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Card Title</label>
                          <input
                            type="text"
                            placeholder="e.g. Accounting Operations"
                            value={q.title || ''}
                            onChange={(e) => {
                              const newQuals = [...aboutData.qualifications];
                              newQuals[idx] = { ...q, title: e.target.value };
                              setAboutData({ ...aboutData, qualifications: newQuals });
                            }}
                            className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/40"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Subtitle / Role Focus</label>
                          <input
                            type="text"
                            placeholder="e.g. Full-Cycle General Ledger & Closing"
                            value={q.subtitle || ''}
                            onChange={(e) => {
                              const newQuals = [...aboutData.qualifications];
                              newQuals[idx] = { ...q, subtitle: e.target.value };
                              setAboutData({ ...aboutData, qualifications: newQuals });
                            }}
                            className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/40"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Lucide Icon (optional)</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Award, Building2, GraduationCap..."
                              value={q.icon || ''}
                              onChange={(e) => {
                                const newQuals = [...aboutData.qualifications];
                                newQuals[idx] = { ...q, icon: e.target.value };
                                setAboutData({ ...aboutData, qualifications: newQuals });
                              }}
                              className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/40"
                            />
                            {q.icon && (
                              <div className="p-2 bg-slate-800 rounded text-[#d4af37]">
                                <LucideIcon name={q.icon} className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8px] uppercase tracking-wider text-slate-500 font-sans font-bold">Summary / Description</label>
                        <textarea
                          rows={2}
                          placeholder="e.g. Hands-on execution of daily postings, vendor/client reconciliations..."
                          value={q.description || ''}
                          onChange={(e) => {
                            const newQuals = [...aboutData.qualifications];
                            newQuals[idx] = { ...q, description: e.target.value };
                            setAboutData({ ...aboutData, qualifications: newQuals });
                          }}
                          className="w-full bg-[#030712] border border-[#d4af37]/10 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/40 resize-none font-sans"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <button
                onClick={() => saveSettings('about', aboutData)}
                className="px-6 py-3 rounded-lg text-xs uppercase font-bold tracking-wider bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all flex items-center gap-2 shadow-lg"
              >
                <Save className="w-4 h-4" /> Save About Details
              </button>
            </div>
          </div>
        )}

        {/* 4. EXPERIENCE MANAGEMENT TAB */}
        {activeTab === 'experience' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-serif text-3xl font-bold text-slate-100">Experience Management</h2>
                <p className="text-xs text-slate-400 font-sans font-light mt-1">Add, update, or remove timeline milestones.</p>
              </div>
              {!isAddingNew && !editingItem && (
                <button
                  onClick={() => {
                    setEditingItem({ company: '', position: '', duration: '', responsibilities: [], achievements: [] });
                    setIsAddingNew(true);
                  }}
                  className="px-4 py-2 rounded bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider shadow-md"
                >
                  <Plus className="w-4 h-4" /> Add Experience
                </button>
              )}
            </div>

            {/* List / Edit Table */}
            {isAddingNew || editingItem ? (
              <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
                <h3 className="font-serif text-lg font-bold text-slate-200 border-b border-[#d4af37]/10 pb-3 uppercase tracking-wider">
                  {editingItem.id ? 'Edit Experience' : 'Create New Experience'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Company Name</label>
                    <input
                      type="text"
                      value={editingItem.company}
                      onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Position / Title</label>
                    <input
                      type="text"
                      value={editingItem.position}
                      onChange={(e) => setEditingItem({ ...editingItem, position: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Duration</label>
                    <input
                      type="text"
                      placeholder="e.g. June 2025 – Present"
                      value={editingItem.duration}
                      onChange={(e) => setEditingItem({ ...editingItem, duration: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                      Key Responsibilities (One per line)
                    </label>
                    <textarea
                      rows={6}
                      value={editingItem.responsibilities?.join('\n') || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, responsibilities: e.target.value.split('\n').filter(l => l.trim() !== '') })}
                      placeholder="Recording and posting journal entries..."
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none resize-none font-sans"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 font-sans block">
                      Key Achievements (One per line)
                    </label>
                    <textarea
                      rows={6}
                      value={editingItem.achievements?.join('\n') || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, achievements: e.target.value.split('\n').filter(l => l.trim() !== '') })}
                      placeholder="Automated reporting using AI, saving 5 hours weekly..."
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none resize-none font-sans"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-[#d4af37]/10">
                  <button
                    onClick={() => saveTableItem('experiences', editingItem)}
                    className="px-5 py-2.5 rounded bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                  <button
                    onClick={() => { setEditingItem(null); setIsAddingNew(false); }}
                    className="px-5 py-2.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl overflow-hidden">
                {experiences.length === 0 ? (
                  <p className="text-xs text-slate-500 font-sans italic p-8 text-center">No experience entries found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs font-sans">
                      <thead>
                        <tr className="border-b border-[#d4af37]/15 text-[#d4af37] font-bold">
                          <th className="p-4">Company</th>
                          <th className="p-4">Position</th>
                          <th className="p-4">Duration</th>
                          <th className="p-4 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/60">
                        {experiences.map((exp) => (
                          <tr key={exp.id} className="hover:bg-slate-900/30 transition-colors">
                            <td className="p-4 font-semibold text-slate-200">{exp.company}</td>
                            <td className="p-4 text-slate-300">{exp.position}</td>
                            <td className="p-4 text-slate-400">{exp.duration}</td>
                            <td className="p-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => setEditingItem(exp)}
                                  className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-[#d4af37] transition-all"
                                  title="Edit"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => deleteTableItem('experiences', exp.id)}
                                  className="p-1.5 rounded bg-rose-950/20 text-rose-400 hover:bg-rose-950/45 hover:text-rose-300 transition-all"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 5. SKILLS MANAGEMENT TAB */}
        {activeTab === 'skills' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-serif text-3xl font-bold text-slate-100">Skills & Tools Management</h2>
                <p className="text-xs text-slate-400 font-sans font-light mt-1">
                  Manage capability sections, technical skills tags, and live icon visuals. Changes reflect immediately on the website homepage.
                </p>
              </div>
              {!isAddingNew && !editingItem && (
                <button
                  onClick={() => {
                    setEditingItem({ category: '', description: '', icon: 'BookOpen', skills: [] });
                    setSkillCommaText('');
                    setSkillTagInput('');
                    setIsAddingNew(true);
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#d4af37]/10"
                >
                  <Plus className="w-4 h-4" /> Add Skill Section
                </button>
              )}
            </div>

            {/* Create / Edit Form */}
            {isAddingNew || editingItem ? (
              <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6 border border-[#d4af37]/20">
                <div className="flex items-center justify-between border-b border-[#d4af37]/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-[#d4af37]/15 text-[#d4af37]">
                      <LucideIcon name={editingItem.icon || 'BookOpen'} className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-bold text-slate-200 uppercase tracking-wider">
                        {editingItem.id ? 'Edit Skill Section' : 'Create New Skill Section'}
                      </h3>
                      <p className="text-[11px] text-slate-400">Configure category header, icon, and comma-separated skills.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => { setEditingItem(null); setIsAddingNew(false); setSkillCommaText(''); setSkillTagInput(''); }}
                    className="p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                      Section / Category Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Accounting, Tax & Compliance, Tools"
                      value={editingItem.category || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/15 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/40"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                      Short Section Description
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Core accounting operations ensuring accurate records and reliable reporting."
                      value={editingItem.description || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/15 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/40"
                    />
                  </div>
                </div>

                {/* Icon Selection & Preview */}
                <div className="space-y-3 pt-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                    Section Icon (Select or Type Lucide Icon Name)
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#070d1e] border border-[#d4af37]/30 flex items-center justify-center text-[#d4af37] flex-shrink-0 shadow-inner">
                      <LucideIcon name={editingItem.icon || 'BookOpen'} className="w-5 h-5" />
                    </div>
                    <input
                      type="text"
                      value={editingItem.icon || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, icon: e.target.value })}
                      placeholder="e.g. BookOpen, ShieldCheck, TrendingUp, Settings, Database"
                      className="w-full max-w-xs bg-[#070d1e]/80 border border-[#d4af37]/15 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/40 font-mono"
                    />
                  </div>

                  {/* Preset Icon Selector Pills */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="text-[10px] text-slate-500 font-sans self-center mr-1">Quick Select:</span>
                    {[
                      'BookOpen', 'ShieldCheck', 'TrendingUp', 'Settings', 'Database',
                      'PieChart', 'FileText', 'Award', 'BarChart3', 'Zap', 'Briefcase', 'Layers', 'Cpu'
                    ].map((iconName) => (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => setEditingItem({ ...editingItem, icon: iconName })}
                        className={`px-2.5 py-1 rounded text-[11px] font-sans flex items-center gap-1.5 transition-all ${
                          (editingItem.icon || 'BookOpen') === iconName
                            ? 'bg-[#d4af37] text-[#030712] font-bold shadow-md shadow-[#d4af37]/20'
                            : 'bg-slate-900/80 border border-slate-800 text-slate-300 hover:border-[#d4af37]/40 hover:text-[#d4af37]'
                        }`}
                      >
                        <LucideIcon name={iconName} className="w-3.5 h-3.5" />
                        <span>{iconName}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comma-Wise Skills Input & Tag Manager */}
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                        Enter Skills (Comma-Wise / Separated by Comma) *
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {(editingItem.skills || []).length} skills detected
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={skillCommaText}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSkillCommaText(val);
                        const parsed = val.split(',').map((s) => s.trim()).filter(Boolean);
                        setEditingItem({ ...editingItem, skills: parsed });
                      }}
                      placeholder="e.g. Journal Entries, General Ledger, Trial Balance, Month-End Closing, Financial Statements, GST Returns"
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/20 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#d4af37]/50 font-sans leading-relaxed resize-none shadow-inner"
                    />
                    <p className="text-[11px] text-slate-400 font-sans font-light">
                      💡 Tip: Type or paste multiple skills separated by commas. Each skill will automatically appear as a separate pill below.
                    </p>
                  </div>

                  {/* Live Skill Badges Preview */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-sans block">
                        Live Preview Badges (Click &apos;×&apos; to remove)
                      </label>
                      {(editingItem.skills || []).length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem({ ...editingItem, skills: [] });
                            setSkillCommaText('');
                          }}
                          className="text-[10px] uppercase tracking-wider text-rose-400/80 hover:text-rose-300 transition-colors cursor-pointer"
                        >
                          Clear All
                        </button>
                      )}
                    </div>

                    <div className="p-3.5 bg-[#070d1e]/90 border border-[#d4af37]/15 rounded-xl min-h-[58px] flex flex-wrap gap-2 items-center">
                      {(editingItem.skills && editingItem.skills.length > 0) ? (
                        editingItem.skills.map((skill: string, sIdx: number) => (
                          <span
                            key={sIdx}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0c1427] border border-[#d4af37]/35 text-slate-100 shadow-sm animate-fadeIn"
                          >
                            <span>{skill}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const updatedSkills = (editingItem.skills || []).filter((_: any, idx: number) => idx !== sIdx);
                                setEditingItem({ ...editingItem, skills: updatedSkills });
                                setSkillCommaText(updatedSkills.join(', '));
                              }}
                              className="text-slate-400 hover:text-rose-400 transition-colors p-0.5 rounded cursor-pointer"
                              title="Remove skill"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500 italic">
                          No skills added yet. Type comma-separated skills above or add one below.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Optional Quick Single Skill Adder */}
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={skillTagInput}
                      onChange={(e) => setSkillTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (!skillTagInput.trim()) return;
                          const rawList = skillTagInput.split(',').map((s) => s.trim()).filter(Boolean);
                          const currentSkills = Array.isArray(editingItem.skills) ? editingItem.skills : [];
                          const merged = Array.from(new Set([...currentSkills, ...rawList]));
                          setEditingItem({ ...editingItem, skills: merged });
                          setSkillCommaText(merged.join(', '));
                          setSkillTagInput('');
                        }
                      }}
                      placeholder="Add another skill & press Enter..."
                      className="flex-1 bg-[#070d1e]/80 border border-[#d4af37]/15 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/40 font-sans"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!skillTagInput.trim()) return;
                        const rawList = skillTagInput.split(',').map((s) => s.trim()).filter(Boolean);
                        const currentSkills = Array.isArray(editingItem.skills) ? editingItem.skills : [];
                        const merged = Array.from(new Set([...currentSkills, ...rawList]));
                        setEditingItem({ ...editingItem, skills: merged });
                        setSkillCommaText(merged.join(', '));
                        setSkillTagInput('');
                      }}
                      className="px-5 py-2.5 rounded-lg bg-[#d4af37]/15 border border-[#d4af37]/35 text-[#d4af37] hover:bg-[#d4af37] hover:text-[#030712] font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex gap-3 pt-5 border-t border-[#d4af37]/10">
                  <button
                    onClick={() => {
                      if (!editingItem.category || !editingItem.category.trim()) {
                        alert('Please enter a Section Title before saving.');
                        return;
                      }
                      // Final parse from comma text if editingItem.skills is empty
                      const finalSkills = (editingItem.skills && editingItem.skills.length > 0)
                        ? editingItem.skills
                        : skillCommaText.split(',').map(s => s.trim()).filter(Boolean);
                      
                      saveTableItem('skills', { ...editingItem, skills: finalSkills });
                    }}
                    className="px-6 py-2.5 rounded-lg bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-[#d4af37]/20 cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> Save Skill Section
                  </button>
                  <button
                    onClick={() => { setEditingItem(null); setIsAddingNew(false); setSkillCommaText(''); setSkillTagInput(''); }}
                    className="px-5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider hover:bg-slate-800 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {skillsList.map((cat, idx) => {
                  const currentSkills = Array.isArray(cat.skills)
                    ? cat.skills
                    : typeof cat.skills === 'string'
                    ? (cat.skills as string).split(',').map((s: string) => s.trim()).filter(Boolean)
                    : [];

                  return (
                    <div
                      key={cat.id || idx}
                      className="glass-panel p-6 rounded-2xl relative flex flex-col justify-between group border border-[#d4af37]/10 hover:border-[#d4af37]/30 transition-all duration-300"
                    >
                      <div>
                        {/* Card Header */}
                        <div className="flex items-center justify-between mb-4 border-b border-[#d4af37]/10 pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-[#d4af37]/10 text-[#d4af37]">
                              <LucideIcon name={cat.icon || 'BookOpen'} className="w-4 h-4" />
                            </div>
                            <h3 className="font-serif text-lg font-bold text-slate-100">{cat.category}</h3>
                          </div>
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                            {cat.icon || 'BookOpen'}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-slate-400 mb-4 font-sans font-light leading-relaxed">
                          {cat.description || 'No description provided.'}
                        </p>

                        {/* Skill Badges */}
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
                          {currentSkills.length > 0 ? (
                            currentSkills.map((s: string, sIdx: number) => (
                              <span
                                key={sIdx}
                                className="px-2.5 py-1 rounded text-[11px] bg-[#0c1427] border border-slate-800 text-slate-200 font-sans"
                              >
                                {s}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-500 italic">No skills in this section</span>
                          )}
                        </div>
                      </div>

                      {/* Action Controls */}
                      <div className="flex items-center justify-between pt-5 border-t border-[#d4af37]/10 mt-6">
                        <span className="text-[10px] text-slate-500 font-mono">
                          {currentSkills.length} {currentSkills.length === 1 ? 'skill' : 'skills'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingItem({
                                ...cat,
                                skills: currentSkills,
                              });
                              setSkillCommaText(currentSkills.join(', '));
                              setSkillTagInput('');
                            }}
                            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-[#d4af37] hover:bg-slate-700 transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                            title="Edit section"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => deleteTableItem('skills', cat.id)}
                            className="p-2 rounded-lg bg-rose-950/20 text-rose-400 hover:bg-rose-950/45 hover:text-rose-300 transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                            title="Delete section"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 6. PROJECTS MANAGEMENT TAB */}
        {activeTab === 'projects' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-serif text-3xl font-bold text-slate-100">Project Management</h2>
                <p className="text-xs text-slate-400 font-sans font-light mt-1">Manage project case studies, metadata, and asset attachments.</p>
              </div>
              {!isAddingNew && !editingItem && (
                <button
                  onClick={() => {
                    setEditingItem({ title: '', category: '', description: '', features: [], tags: [], icon: 'FileText', images: [], pdf_attachments: [], project_link: '', github_link: '' });
                    setIsAddingNew(true);
                  }}
                  className="px-4 py-2 rounded bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider shadow-md"
                >
                  <Plus className="w-4 h-4" /> Add Project
                </button>
              )}
            </div>

            {/* Create / Edit Form */}
            {isAddingNew || editingItem ? (
              <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
                <h3 className="font-serif text-lg font-bold text-slate-200 border-b border-[#d4af37]/10 pb-3 uppercase tracking-wider">
                  {editingItem.id ? 'Edit Project' : 'Create New Project'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Project Title</label>
                    <input
                      type="text"
                      value={editingItem.title}
                      onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Category</label>
                    <input
                      type="text"
                      value={editingItem.category}
                      onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Description</label>
                  <textarea
                    rows={4}
                    value={editingItem.description}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none resize-none font-sans"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                      Features / Deliverables (One per line)
                    </label>
                    <textarea
                      rows={4}
                      value={editingItem.features?.join('\n') || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, features: e.target.value.split('\n').filter(l => l.trim() !== '') })}
                      placeholder="Accrual adjustment templates..."
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none resize-none font-sans"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                      Technologies / Tools (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={editingItem.tags?.join(', ') || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, tags: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '') })}
                      placeholder="Excel, Power BI, IFRS"
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Multi-Asset Managers */}
                <div className="space-y-6 pt-4 border-t border-[#d4af37]/10">
                  {/* Excel Screenshots */}
                  <div className="p-4 rounded-xl bg-[#070d1e]/40 border border-[#d4af37]/10 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Excel Screenshots</span>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'project-images', (url) => {
                            const newScreens = [...(editingItem.excel_screenshots || [])];
                            newScreens.push(url);
                            setEditingItem({ ...editingItem, excel_screenshots: newScreens });
                          })}
                          className="hidden"
                          id="excel-screenshot-upload"
                        />
                        <label htmlFor="excel-screenshot-upload" className="px-3 py-1.5 rounded border border-[#d4af37]/35 text-[#d4af37] hover:bg-[#d4af37]/10 text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1">
                          <Upload className="w-3 h-3" /> Upload Screenshot
                        </label>
                      </div>
                    </div>
                    {editingItem.excel_screenshots && editingItem.excel_screenshots.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {editingItem.excel_screenshots.map((url: string, index: number) => (
                          <div key={index} className="relative aspect-video rounded overflow-hidden border border-[#d4af37]/15 group">
                            <img src={url} className="w-full h-full object-cover" alt={`Excel Screenshot ${index + 1}`} />
                            <button
                              onClick={() => {
                                const newScreens = editingItem.excel_screenshots.filter((_: any, i: number) => i !== index);
                                setEditingItem({ ...editingItem, excel_screenshots: newScreens });
                              }}
                              className="absolute top-1 right-1 p-1 rounded bg-rose-950/80 text-rose-400 hover:text-rose-300 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-500 italic font-sans">No Excel screenshots uploaded yet.</p>
                    )}
                  </div>

                  {/* Dashboard Images */}
                  <div className="p-4 rounded-xl bg-[#070d1e]/40 border border-[#d4af37]/10 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Dashboard / Power BI Images</span>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'project-images', (url) => {
                            const newDash = [...(editingItem.dashboard_images || [])];
                            newDash.push(url);
                            setEditingItem({ ...editingItem, dashboard_images: newDash });
                          })}
                          className="hidden"
                          id="dashboard-image-upload"
                        />
                        <label htmlFor="dashboard-image-upload" className="px-3 py-1.5 rounded border border-[#d4af37]/35 text-[#d4af37] hover:bg-[#d4af37]/10 text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1">
                          <Upload className="w-3 h-3" /> Upload Image
                        </label>
                      </div>
                    </div>
                    {editingItem.dashboard_images && editingItem.dashboard_images.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {editingItem.dashboard_images.map((url: string, index: number) => (
                          <div key={index} className="relative aspect-video rounded overflow-hidden border border-[#d4af37]/15 group">
                            <img src={url} className="w-full h-full object-cover" alt={`Dashboard Image ${index + 1}`} />
                            <button
                              onClick={() => {
                                const newDash = editingItem.dashboard_images.filter((_: any, i: number) => i !== index);
                                setEditingItem({ ...editingItem, dashboard_images: newDash });
                              }}
                              className="absolute top-1 right-1 p-1 rounded bg-rose-950/80 text-rose-400 hover:text-rose-300 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-500 italic font-sans">No dashboard images uploaded yet.</p>
                    )}
                  </div>

                  {/* PDF Attachments */}
                  <div className="p-4 rounded-xl bg-[#070d1e]/40 border border-[#d4af37]/10 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">PDF Attachments</span>
                      <div className="relative">
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={(e) => handleFileUpload(e, 'resume-files', (url) => {
                            const newPdfs = [...(editingItem.pdf_attachments || [])];
                            newPdfs.push(url);
                            setEditingItem({ ...editingItem, pdf_attachments: newPdfs });
                          })}
                          className="hidden"
                          id="project-pdf-upload"
                        />
                        <label htmlFor="project-pdf-upload" className="px-3 py-1.5 rounded border border-[#d4af37]/35 text-[#d4af37] hover:bg-[#d4af37]/10 text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1">
                          <Upload className="w-3 h-3" /> Upload PDF Document
                        </label>
                      </div>
                    </div>
                    {editingItem.pdf_attachments && editingItem.pdf_attachments.length > 0 ? (
                      <div className="space-y-1.5">
                        {editingItem.pdf_attachments.map((url: string, index: number) => (
                          <div key={index} className="flex justify-between items-center p-2 rounded bg-[#030712] border border-slate-800 text-[10px] text-slate-300 font-sans">
                            <span className="truncate pr-4">{url.split('/').pop()}</span>
                            <button
                              onClick={() => {
                                const newPdfs = editingItem.pdf_attachments.filter((_: any, i: number) => i !== index);
                                setEditingItem({ ...editingItem, pdf_attachments: newPdfs });
                              }}
                              className="text-rose-400 hover:text-rose-300 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-500 italic font-sans">No PDF attachments uploaded yet.</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#d4af37]/10">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Lucide Icon Name</label>
                    <input
                      type="text"
                      value={editingItem.icon}
                      onChange={(e) => setEditingItem({ ...editingItem, icon: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Project Link (Live / Sheet)</label>
                    <input
                      type="text"
                      value={editingItem.project_link}
                      onChange={(e) => setEditingItem({ ...editingItem, project_link: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">GitHub Link</label>
                    <input
                      type="text"
                      value={editingItem.github_link}
                      onChange={(e) => setEditingItem({ ...editingItem, github_link: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-[#d4af37]/10">
                  <button
                    onClick={() => saveTableItem('projects', editingItem)}
                    className="px-5 py-2.5 rounded bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                  <button
                    onClick={() => { setEditingItem(null); setIsAddingNew(false); }}
                    className="px-5 py-2.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl overflow-hidden">
                {projectsList.length === 0 ? (
                  <p className="text-xs text-slate-500 font-sans italic p-8 text-center">No projects found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs font-sans">
                      <thead>
                        <tr className="border-b border-[#d4af37]/15 text-[#d4af37] font-bold">
                          <th className="p-4">Title</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Tech/Tools</th>
                          <th className="p-4 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/60">
                        {projectsList.map((project) => (
                          <tr key={project.id} className="hover:bg-slate-900/30 transition-colors">
                            <td className="p-4 font-semibold text-slate-200 max-w-[200px] truncate">{project.title}</td>
                            <td className="p-4 text-slate-300">{project.category}</td>
                            <td className="p-4 text-slate-400">{project.tags?.join(', ')}</td>
                            <td className="p-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => setEditingItem(project)}
                                  className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-[#d4af37] transition-all"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => deleteTableItem('projects', project.id)}
                                  className="p-1.5 rounded bg-rose-950/20 text-rose-400 hover:bg-rose-950/45 hover:text-rose-300 transition-all"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 7. CERTIFICATIONS MANAGEMENT TAB */}
        {activeTab === 'certifications' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-serif text-3xl font-bold text-slate-100">Certifications & Credentials</h2>
                <p className="text-xs text-slate-400 font-sans font-light mt-1">Manage official credentials and memberships.</p>
              </div>
              {!isAddingNew && !editingItem && (
                <button
                  onClick={() => {
                    setEditingItem({ name: '', subtitle: '', issuer: '', description: '', highlights: [], icon: 'Award', badge: 'Active', badge_color: 'emerald', credential_url: '' });
                    setIsAddingNew(true);
                  }}
                  className="px-4 py-2 rounded bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider shadow-md"
                >
                  <Plus className="w-4 h-4" /> Add Credential
                </button>
              )}
            </div>

            {/* Edit / New Form */}
            {isAddingNew || editingItem ? (
              <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
                <h3 className="font-serif text-lg font-bold text-slate-200 border-b border-[#d4af37]/10 pb-3 uppercase tracking-wider">
                  {editingItem.id ? 'Edit Certification' : 'Create New Certification'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Credential Name</label>
                    <input
                      type="text"
                      value={editingItem.name}
                      onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Subtitle</label>
                    <input
                      type="text"
                      value={editingItem.subtitle}
                      onChange={(e) => setEditingItem({ ...editingItem, subtitle: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Issuer</label>
                    <input
                      type="text"
                      value={editingItem.issuer}
                      onChange={(e) => setEditingItem({ ...editingItem, issuer: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Description</label>
                  <textarea
                    rows={3}
                    value={editingItem.description}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none resize-none font-sans"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                      Syllabus / Highlights (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={editingItem.highlights?.join(', ') || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, highlights: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '') })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Credential URL / Verification</label>
                    <input
                      type="text"
                      value={editingItem.credential_url}
                      onChange={(e) => setEditingItem({ ...editingItem, credential_url: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-900">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Certificate Image URL / Upload</label>
                    <input
                      type="text"
                      value={editingItem.certificate_image || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, certificate_image: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none mb-2"
                      placeholder="/certificate.jpg or upload below"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'certificates', (url) => setEditingItem({ ...editingItem, certificate_image: url }))}
                      className="hidden"
                      id="cert-img-upload"
                    />
                    <label htmlFor="cert-img-upload" className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg border border-dashed border-[#d4af37]/20 text-slate-400 hover:text-white hover:border-[#d4af37]/45 cursor-pointer text-xs transition-all">
                      <Upload className="w-4 h-4" /> Upload Certificate Copy
                    </label>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Issue Date</label>
                    <input
                      type="text"
                      value={editingItem.issue_date || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, issue_date: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                      placeholder="e.g. October 2025"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-[#d4af37]/10">
                  <button
                    onClick={() => saveTableItem('certifications', editingItem)}
                    className="px-5 py-2.5 rounded bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                  <button
                    onClick={() => { setEditingItem(null); setIsAddingNew(false); }}
                    className="px-5 py-2.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl overflow-hidden">
                {certificationsList.length === 0 ? (
                  <p className="text-xs text-slate-500 font-sans italic p-8 text-center">No certifications found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs font-sans">
                      <thead>
                        <tr className="border-b border-[#d4af37]/15 text-[#d4af37] font-bold">
                          <th className="p-4">Name</th>
                          <th className="p-4">Issuer</th>
                          <th className="p-4">Badge</th>
                          <th className="p-4 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/60">
                        {certificationsList.map((cert) => (
                          <tr key={cert.id} className="hover:bg-slate-900/30 transition-colors">
                            <td className="p-4 font-semibold text-slate-200">{cert.name}</td>
                            <td className="p-4 text-slate-300">{cert.issuer}</td>
                            <td className="p-4 text-slate-400">{cert.badge}</td>
                            <td className="p-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => setEditingItem(cert)}
                                  className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-[#d4af37] transition-all"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => deleteTableItem('certifications', cert.id)}
                                  className="p-1.5 rounded bg-rose-950/20 text-rose-400 hover:bg-rose-950/45 hover:text-rose-300 transition-all"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 8. EXPERTISE TAB */}
        {activeTab === 'expertise' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-serif text-3xl font-bold text-slate-100">Areas of Expertise</h2>
                <p className="text-xs text-slate-400 font-sans font-light mt-1">Manage focus fields and skill categories shown in the grids.</p>
              </div>
              {!isAddingNew && !editingItem && (
                <button
                  onClick={() => {
                    setEditingItem({ title: '', description: '', icon: 'FileText' });
                    setIsAddingNew(true);
                  }}
                  className="px-4 py-2 rounded bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider shadow-md"
                >
                  <Plus className="w-4 h-4" /> Add Card
                </button>
              )}
            </div>

            {/* Form */}
            {isAddingNew || editingItem ? (
              <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
                <h3 className="font-serif text-lg font-bold text-slate-200 border-b border-[#d4af37]/10 pb-3 uppercase tracking-wider">
                  {editingItem.id ? 'Edit Expertise Card' : 'Create Expertise Card'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Title</label>
                    <input
                      type="text"
                      value={editingItem.title}
                      onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Lucide Icon Name</label>
                    <input
                      type="text"
                      value={editingItem.icon}
                      onChange={(e) => setEditingItem({ ...editingItem, icon: e.target.value })}
                      className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Description</label>
                  <textarea
                    rows={3}
                    value={editingItem.description}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none resize-none font-sans"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-[#d4af37]/10">
                  <button
                    onClick={() => saveTableItem('expertise', editingItem)}
                    className="px-5 py-2.5 rounded bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                  <button
                    onClick={() => { setEditingItem(null); setIsAddingNew(false); }}
                    className="px-5 py-2.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {expertiseList.map((card) => (
                  <div key={card.id} className="glass-panel p-6 rounded-xl flex flex-col justify-between group">
                    <div>
                      <h3 className="font-serif text-base font-bold text-slate-100 mb-2">{card.title}</h3>
                      <p className="text-[11px] text-slate-400 font-light leading-relaxed">{card.description}</p>
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-[#d4af37]/8 mt-5">
                      <button
                        onClick={() => setEditingItem(card)}
                        className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-[#d4af37] transition-all"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteTableItem('expertise', card.id)}
                        className="p-1.5 rounded bg-rose-950/20 text-rose-400 hover:bg-rose-950/45 hover:text-rose-300 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 9. CONTACT MANAGEMENT TAB */}
        {activeTab === 'contact' && contactData && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h2 className="font-serif text-3xl font-bold text-slate-100">Contact Details</h2>
              <p className="text-xs text-slate-400 font-sans font-light mt-1">Manage active communication channels and networks.</p>
            </div>

            <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Primary Email</label>
                  <input
                    type="email"
                    value={contactData.email || ''}
                    onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">LinkedIn Profile Link</label>
                  <input
                    type="text"
                    value={contactData.linkedin || ''}
                    onChange={(e) => setContactData({ ...contactData, linkedin: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">GitHub URL</label>
                  <input
                    type="text"
                    value={contactData.github || ''}
                    onChange={(e) => setContactData({ ...contactData, github: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Phone Number (Optional)</label>
                  <input
                    type="text"
                    value={contactData.phone || ''}
                    onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Availability Status Note</label>
                <textarea
                  rows={2}
                  value={contactData.availability_note || 'Currently open to full-time, part-time, and hybrid accounting & finance roles, consulting engagements, or remote opportunities.'}
                  onChange={(e) => setContactData({ ...contactData, availability_note: e.target.value })}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/35 transition-colors resize-none font-sans"
                />
              </div>

              {/* Resume PDF File Management */}
              <div className="space-y-3 p-4 rounded-xl bg-[#070d1e]/70 border border-[#d4af37]/20">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">
                      Curriculum Vitae (Resume PDF Document)
                    </label>
                    <p className="text-[11px] text-slate-400">
                      The active CV file downloaded when visitors click &quot;Curriculum Vitae&quot; in the Contact section and navigation.
                    </p>
                  </div>
                  {(contactData.resume_file || heroData?.resume_pdf) && (
                    <button
                      type="button"
                      onClick={() => triggerResumeDownload(contactData.resume_file || heroData?.resume_pdf)}
                      className="px-2.5 py-1 rounded bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#d4af37] hover:bg-[#d4af37] hover:text-[#030712] text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" /> Test Download
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Resume PDF URL or upload below"
                  value={contactData.resume_file || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setContactData({ ...contactData, resume_file: val });
                    if (val) localStorage.setItem('cms_uploaded_resume', val);
                  }}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/15 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#d4af37]/40 font-mono"
                />
                <div className="relative">
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => handleFileUpload(e, 'resume-files', async (url) => {
                      const updatedContact = { ...contactData, resume_file: url };
                      setContactData(updatedContact);
                      try {
                        localStorage.setItem('cms_uploaded_resume', url);
                      } catch {}
                      await saveSettings('contact', updatedContact);
                    })}
                    className="hidden"
                    id="contact-resume-pdf-upload"
                  />
                  <label htmlFor="contact-resume-pdf-upload" className="w-full flex items-center justify-center gap-2 p-3 rounded-lg border border-dashed border-[#d4af37]/30 text-slate-300 hover:text-white hover:border-[#d4af37]/60 cursor-pointer text-xs transition-all bg-[#0c1427]">
                    <Upload className="w-4 h-4 text-[#d4af37]" /> Upload New Resume PDF (Auto-Saves to Website)
                  </label>
                </div>
              </div>

              {/* Save Button */}
              <button
                onClick={() => saveSettings('contact', contactData)}
                className="px-6 py-3 rounded-lg text-xs uppercase font-bold tracking-wider bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all flex items-center gap-2 shadow-lg"
              >
                <Save className="w-4 h-4" /> Save Contact Info
              </button>
            </div>
          </div>
        )}

        {/* 10. SEO CONFIGURATION TAB */}
        {activeTab === 'seo' && seoData && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h2 className="font-serif text-3xl font-bold text-slate-100">SEO Management</h2>
              <p className="text-xs text-slate-400 font-sans font-light mt-1">Configure search visibility and header meta tags.</p>
            </div>

            <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Meta Title</label>
                  <input
                    type="text"
                    value={seoData.title || ''}
                    onChange={(e) => setSeoData({ ...seoData, title: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Keywords (Comma-separated)</label>
                  <input
                    type="text"
                    value={seoData.keywords || ''}
                    onChange={(e) => setSeoData({ ...seoData, keywords: e.target.value })}
                    className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans">Meta Description</label>
                <textarea
                  rows={3}
                  value={seoData.description || ''}
                  onChange={(e) => setSeoData({ ...seoData, description: e.target.value })}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none resize-none font-sans"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#d4af37] font-sans block">Open Graph Image (Social Sharing Preview)</label>
                <input
                  type="text"
                  value={seoData.og_image || ''}
                  onChange={(e) => setSeoData({ ...seoData, og_image: e.target.value })}
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none mb-2"
                  placeholder="/og-image.jpg or external URL"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'hero-assets', (url) => setSeoData({ ...seoData, og_image: url }))}
                  className="hidden"
                  id="seo-og-upload"
                />
                <label htmlFor="seo-og-upload" className="w-fit flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#d4af37]/35 text-[#d4af37] hover:bg-[#d4af37]/10 cursor-pointer text-xs transition-colors">
                  <Upload className="w-4 h-4" /> Upload OG Image
                </label>
              </div>

              {/* Save Button */}
              <button
                onClick={() => saveSettings('seo', seoData)}
                className="px-6 py-3 rounded-lg text-xs uppercase font-bold tracking-wider bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] transition-all flex items-center gap-2 shadow-lg"
              >
                <Save className="w-4 h-4" /> Save SEO Settings
              </button>
            </div>
          </div>
        )}

        {/* 11. MESSAGES VIEWER TAB */}
        {activeTab === 'messages' && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h2 className="font-serif text-3xl font-bold text-slate-100">Contact Submissions</h2>
              <p className="text-xs text-slate-400 font-sans font-light mt-1">Review contact form inquiries sent from your portfolio website.</p>
            </div>

            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="glass-panel p-8 text-center rounded-2xl">
                  <p className="text-xs text-slate-500 font-sans italic">No messages found.</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="glass-panel p-6 rounded-2xl space-y-4 border border-[#d4af37]/10 relative">
                    <div className="absolute top-6 right-6 text-[10px] text-slate-500 font-sans">
                      {new Date(msg.created_at).toLocaleString()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#d4af37] uppercase tracking-wider">Subject: {msg.subject}</div>
                      <div className="text-sm font-serif font-bold text-slate-100 mt-1">{msg.name}</div>
                      <div className="text-[10px] text-slate-500 font-sans">
                        {msg.email} {msg.phone && `· Phone: ${msg.phone}`}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-wrap pt-2 border-t border-slate-900">
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminDashboard;
