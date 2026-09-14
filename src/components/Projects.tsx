import React, { useState, useEffect } from 'react';
import { BarChart3, FileText, CheckCircle2, Download, ExternalLink } from 'lucide-react';
import { fetchTableData, FALLBACK_DATA, logEvent } from '../supabase';
import { LucideIcon } from './LucideIcon';

interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  features: string[];
  tags: string[];
  icon: string;
  images?: string[];
  excel_screenshots?: string[];
  dashboard_images?: string[];
  pdf_attachments?: string[];
  project_link?: string;
  github_link?: string;
}

export const Projects: React.FC = () => {
  const [list, setList] = useState<Project[] | null>(null);
  const [activeTabs, setActiveTabs] = useState<Record<string, 'excel' | 'dashboard'>>({});

  const loadProjects = React.useCallback(() => {
    fetchTableData('projects').then((res) => {
      if (res && Array.isArray(res) && res.length > 0) {
        setList(res);
      } else {
        setList(FALLBACK_DATA.projects);
      }
    });
  }, []);

  useEffect(() => {
    loadProjects();

    const handleUpdate = (e: any) => {
      if (!e.detail || e.detail.tableName === 'projects') {
        loadProjects();
      }
    };

    window.addEventListener('cms_data_updated', handleUpdate as EventListener);
    window.addEventListener('storage', loadProjects);

    return () => {
      window.removeEventListener('cms_data_updated', handleUpdate as EventListener);
      window.removeEventListener('storage', loadProjects);
    };
  }, [loadProjects]);

  const projects = list !== null && list.length > 0 ? list : FALLBACK_DATA.projects;

  const handleProjectClick = (title: string) => {
    logEvent('project_click', { project_title: title });
  };

  return (
    <section id="portfolio" className="relative py-24 w-full bg-[#030712] overflow-hidden border-t border-slate-800/60">
      {/* Glow */}
      <div className="absolute top-[10%] left-[-8%] w-[35vw] h-[35vw] rounded-full pointer-events-none blue-glow-blob" />
      <div className="absolute bottom-[10%] right-[-8%] w-[32vw] h-[32vw] rounded-full pointer-events-none gold-glow-blob" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-2">
          <span className="text-xs uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold">
            Applied Practice & Case Studies
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-100">
            Featured Financial Projects
          </h2>
          <div className="w-12 h-[1.5px] bg-[#d4af37]/60 mt-2" />
        </div>

        {/* Projects List */}
        <div className="space-y-10 max-w-5xl mx-auto">
          {projects.map((project, idx) => (
            <div
              key={project.id || idx}
              onClick={() => handleProjectClick(project.title)}
              className="card-editorial rounded-xl p-6 sm:p-8 lg:p-10 transition-all duration-300"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* Left: Project Details */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d4af37]">
                        <LucideIcon name={project.icon} className="w-4 h-4" />
                        <span>{project.category}</span>
                      </div>
                      <span className="text-2xl font-serif text-slate-600 font-bold select-none">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-100 leading-snug">
                      {project.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-300 font-sans font-light leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {/* Features & Deliverables */}
                  <div className="space-y-2.5 pt-2">
                    <h4 className="text-xs uppercase font-sans tracking-widest text-[#d4af37] font-semibold">
                      Deliverables & Methodologies
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-sans text-slate-300">
                      {project.features?.map((f: string, fi: number) => (
                        <li key={fi} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Links & Attachments */}
                  <div className="flex flex-wrap items-center gap-3 pt-3">
                    {project.project_link && (
                      <a
                        href={project.project_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d4af37] hover:text-[#e3be41] transition-colors"
                      >
                        <span>Live Dashboard</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.github_link && (
                      <a
                        href={project.github_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        <span>Repository</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.pdf_attachments && project.pdf_attachments.length > 0 && (
                      project.pdf_attachments.map((pdf, pIdx) => (
                        <a
                          key={pIdx}
                          href={pdf}
                          download={`Project_Report_${pIdx + 1}.pdf`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d4af37] hover:underline"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Report {project.pdf_attachments!.length > 1 ? `#${pIdx + 1}` : ''}</span>
                        </a>
                      ))
                    )}
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-800/80">
                    {project.tags?.map((tag: string, ti: number) => (
                      <span
                        key={ti}
                        className="px-2.5 py-1 rounded text-[11px] font-medium text-slate-300 bg-[#0c1427] border border-slate-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right: Financial Model / Preview Box */}
                <div className="lg:col-span-5 w-full flex flex-col p-5 rounded-lg bg-[#040813] border border-slate-800/80 space-y-4">
                  
                  {/* Selector Tabs */}
                  <div className="flex gap-2 border-b border-slate-800 pb-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTabs({ ...activeTabs, [project.id]: 'excel' });
                      }}
                      className={`text-xs font-semibold px-3 py-1 rounded transition-colors ${
                        (activeTabs[project.id] || 'excel') === 'excel'
                          ? 'bg-[#d4af37] text-[#030712]'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Financial Statement
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTabs({ ...activeTabs, [project.id]: 'dashboard' });
                      }}
                      className={`text-xs font-semibold px-3 py-1 rounded transition-colors ${
                        (activeTabs[project.id] || 'excel') === 'dashboard'
                          ? 'bg-[#d4af37] text-[#030712]'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      KPI Analytics
                    </button>
                  </div>

                  {/* Tab View */}
                  <div>
                    {(activeTabs[project.id] || 'excel') === 'excel' ? (
                      project.excel_screenshots && project.excel_screenshots.length > 0 ? (
                        <div className="space-y-2">
                          {project.excel_screenshots.slice(0, 2).map((img, i) => (
                            <img
                              key={i}
                              src={img}
                              alt="Excel Workbook Schedule"
                              className="w-full h-auto max-h-[190px] object-cover rounded border border-slate-800"
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-3 font-mono text-xs select-none">
                          <div className="flex justify-between items-center text-[11px] text-slate-400 pb-1.5 border-b border-slate-800">
                            <span className="flex items-center gap-1.5 text-[#d4af37] font-semibold">
                              <FileText className="w-3.5 h-3.5" /> P&L Variance Schedule
                            </span>
                            <span className="text-slate-500">FY 2025</span>
                          </div>

                          <div className="grid grid-cols-4 text-[#d4af37] font-semibold text-[11px] pb-1 border-b border-slate-800">
                            <span>Line Item</span>
                            <span className="text-right">Actual</span>
                            <span className="text-right">Budget</span>
                            <span className="text-right">Variance</span>
                          </div>

                          {[
                            ['Gross Revenue', '₹4,20,000', '₹4,00,000', '+5.0%', 'text-emerald-400'],
                            ['Cost of Sales', '₹1,80,000', '₹1,90,000', '-5.3%', 'text-emerald-400'],
                            ['Gross Profit', '₹2,40,000', '₹2,10,000', '+14.3%', 'text-emerald-400'],
                            ['Operating Ex', '₹1,10,000', '₹1,00,000', '+10.0%', 'text-amber-400'],
                            ['EBITDA', '₹1,30,000', '₹1,10,000', '+18.2%', 'text-emerald-400'],
                          ].map(([item, act, bud, varVal, color], ri) => (
                            <div key={ri} className={`grid grid-cols-4 text-slate-300 py-1 ${ri === 4 ? 'font-bold text-slate-100 border-t border-slate-800 pt-1.5' : 'border-b border-slate-900/50'}`}>
                              <span className="truncate">{item}</span>
                              <span className="text-right">{act}</span>
                              <span className="text-right">{bud}</span>
                              <span className={`text-right ${color}`}>{varVal}</span>
                            </div>
                          ))}
                        </div>
                      )
                    ) : (
                      project.dashboard_images && project.dashboard_images.length > 0 ? (
                        <div className="space-y-2">
                          {project.dashboard_images.slice(0, 2).map((img, i) => (
                            <img
                              key={i}
                              src={img}
                              alt="Dashboard Report"
                              className="w-full h-auto max-h-[190px] object-cover rounded border border-slate-800"
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-3 select-none">
                          <div className="flex items-center justify-between text-xs text-slate-300 pb-2 border-b border-slate-800">
                            <span className="flex items-center gap-1.5 text-[#d4af37] font-semibold">
                              <BarChart3 className="w-3.5 h-3.5" /> Monthly EBITDA Margin Trend
                            </span>
                            <span className="text-[11px] text-emerald-400 font-medium">+18.2% YoY</span>
                          </div>

                          <div className="h-24 flex items-end gap-1.5 pt-2 pb-1">
                            {[35, 42, 48, 52, 60, 68, 75, 70, 82, 88, 85, 94].map((val, bi) => (
                              <div
                                key={bi}
                                className={`flex-1 rounded-t-sm transition-all duration-300 ${
                                  bi === 11 ? 'bg-[#d4af37]' : bi > 7 ? 'bg-[#d4af37]/50' : 'bg-slate-700/60'
                                }`}
                                style={{ height: `${val}%` }}
                              />
                            ))}
                          </div>

                          <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase tracking-wider pt-1 border-t border-slate-800">
                            <span>Q1</span>
                            <span>Q2</span>
                            <span>Q3</span>
                            <span>Q4</span>
                          </div>
                        </div>
                      )
                    )}
                  </div>

                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
export default Projects;
