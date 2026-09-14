import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://hblxlnxylomgbgktjoky.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_SoEDSLaobHW3eP6wne8JoA_IaxPz5Cj';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- Universal Resume Download Trigger ---
export const triggerResumeDownload = async (customUrl?: string, fileName: string = 'Salmanul_Faris_MK_CV.pdf') => {
  logEvent('resume_download');
  let targetUrl = customUrl;
  
  // If no URL or default placeholder is supplied, resolve the latest uploaded CV from storage/settings
  if (!targetUrl || targetUrl === '/SALMANUL FARIS MK.pdf' || targetUrl.includes('SALMANUL FARIS MK.pdf')) {
    const cachedResume = typeof window !== 'undefined' ? localStorage.getItem('cms_uploaded_resume') : null;
    if (cachedResume) {
      targetUrl = cachedResume;
    } else {
      const heroSettings = await fetchPortfolioSettings('hero');
      const contactSettings = await fetchPortfolioSettings('contact');
      targetUrl = heroSettings?.resume_pdf || heroSettings?.cta_secondary_link || contactSettings?.resume_file || '/SALMANUL FARIS MK.pdf';
    }
  }

  if (!targetUrl) targetUrl = '/SALMANUL FARIS MK.pdf';

  try {
    if (targetUrl.startsWith('data:')) {
      // Base64 data URL direct download
      const link = document.createElement('a');
      link.href = targetUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    // Try fetching blob to bypass cross-origin browser download restrictions
    const response = await fetch(targetUrl);
    if (!response.ok) throw new Error('Fetch failed');
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10000);
  } catch {
    // Fallback: standard anchor trigger
    const link = document.createElement('a');
    link.href = targetUrl;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

// --- Analytics Helper ---
export const logEvent = async (eventName: 'visit' | 'resume_download' | 'contact_submission' | 'project_click', details: Record<string, any> = {}) => {
  try {
    await supabase.from('analytics_events').insert({
      event_name: eventName,
      details: { ...details, user_agent: navigator.userAgent, screen: `${window.innerWidth}x${window.innerHeight}` }
    });
  } catch (error) {
    console.warn('Analytics event log failed:', error);
  }
};

// --- Fallback Data in case Supabase tables aren't created yet or offline ---
export const FALLBACK_DATA = {
  hero: {
    name: 'SALMANUL FARIS MK',
    designation: 'CMA (USA) Qualified Accounts & Finance Professional',
    headline: 'CMA (USA) Qualified Accounts & Finance Professional',
    subheadline: 'Specializing in Financial Reporting, Bookkeeping, Reconciliation, GST Compliance, Audit Support, Management Accounting, and AI-Assisted Financial Analytics.',
    hero_video: '/mp4.mp4',
    hero_image: '',
    resume_pdf: '/SALMANUL FARIS MK.pdf',
    cta_primary_text: 'View Projects',
    cta_primary_link: '#portfolio',
    cta_secondary_text: 'Download CV',
    cta_secondary_link: '/SALMANUL FARIS MK.pdf',
    badges: [
      '✓  CMA (USA) Qualified',
      '✓  BCom Finance Graduate',
      '✓  Finance & Accounting Professional'
    ],
    kpis: [
      { target: 100, suffix: '+', label: 'Journal Entries Processed Monthly', isNumeric: true },
      { target: 100, suffix: '%', label: 'Commitment to Accuracy', isNumeric: true },
      { target: 1, suffix: '+', label: 'Years Practical Finance Experience', isNumeric: true },
      { target: 'CMA', suffix: '', label: 'USA Qualified', isNumeric: false }
    ]
  },
  about: {
    description: 'Detail-oriented Accounts & Finance Professional with expertise in accounting operations, bookkeeping, financial statement preparation, GST compliance, reconciliation processes, audit support, and AI-assisted financial analytics.',
    summary: 'Passionate about converting financial information into meaningful business insights that support effective decision-making and sustainable growth.',
    location: 'India · Available Globally',
    current_role: 'Junior Accountant · CODO AI Innovations',
    highlights: [
      'CMA (USA) Qualified',
      'BCom Finance Graduate',
      'Accounting Operations',
      'Financial Reporting',
      'Compliance & Reconciliation',
      'AI-Assisted Analytics'
    ],
    qualifications: [
      {
        title: 'CMA (USA) Qualified',
        subtitle: 'Institute of Management Accountants (IMA)',
        description: 'Globally recognized credential demonstrating advanced expertise in financial planning, performance analysis, cost management, and decision ethics.',
        icon: 'Award'
      },
      {
        title: 'Bachelor of Commerce (Finance)',
        subtitle: 'Specialization in Corporate Finance & Accounting',
        description: 'Rigorous academic grounding in double-entry financial accounting, corporate taxation, commercial law, and auditing principles.',
        icon: 'GraduationCap'
      },
      {
        title: 'Accounting Operations',
        subtitle: 'Full-Cycle General Ledger & Closing',
        description: 'Hands-on execution of daily postings, vendor/client reconciliations, monthly closings, statutory tax filings, and management reporting packs.',
        icon: 'Building2'
      }
    ]
  },
  contact: {
    email: 'salmanulfarismk@outlook.com',
    linkedin: 'https://www.linkedin.com/in/salmanulfarismk',
    github: 'https://github.com/salmanulfaris',
    phone: '',
    resume_file: '/SALMANUL FARIS MK.pdf',
    availability_note: 'Currently open to full-time, part-time, and hybrid accounting & finance roles, consulting engagements, or remote opportunities.'
  },
  seo: {
    title: 'Salmanul Faris MK | CMA (USA) Qualified Accounts & Finance Professional',
    description: 'Portfolio of Salmanul Faris MK, a CMA (USA) Qualified Accounts & Finance Professional specializing in financial reporting, bookkeeping, GST compliance, reconciliation, audit support, and AI-assisted financial analytics.',
    keywords: 'CMA USA, Salmanul Faris MK, Accountant, Finance Professional, CODO AI, Financial Analyst',
    og_image: ''
  },
  experiences: [
    {
      id: '1',
      company: 'CODO AI Innovations',
      position: 'Junior Accountant',
      duration: 'June 2025 – Present',
      responsibilities: [
        'Recording and posting journal entries with accuracy and timeliness',
        'General ledger maintenance and month-end closing procedures',
        'Accounts payable and receivable management',
        'Bank reconciliation and cash flow monitoring',
        'Financial statement preparation (P&L, Balance Sheet, Cash Flow)',
        'Variance analysis and budget-vs-actual reporting',
        'KPI reporting and management dashboards',
        'Audit support and working paper preparation',
        'Financial reporting automation using AI tools and analytics platforms'
      ],
      achievements: []
    }
  ],
  skills: [
    {
      id: '1',
      category: 'Accounting',
      description: 'Core accounting operations ensuring accurate records and reliable reporting.',
      icon: 'BookOpen',
      skills: ['Journal Entries', 'General Ledger', 'Trial Balance', 'Month-End Closing', 'Financial Statements']
    },
    {
      id: '2',
      category: 'Tax & Compliance',
      description: 'Statutory compliance and tax management to meet regulatory requirements.',
      icon: 'ShieldCheck',
      skills: ['GST Returns', 'GST Reconciliation', 'Input Tax Credit Verification', 'TDS Compliance']
    },
    {
      id: '3',
      category: 'Finance',
      description: 'Analytical frameworks for business performance evaluation and financial planning.',
      icon: 'TrendingUp',
      skills: ['Variance Analysis', 'Budget Analysis', 'KPI Reporting', 'Forecasting']
    },
    {
      id: '4',
      category: 'Tools & Systems',
      description: 'Proficiency across industry-standard accounting, reporting, and analytics platforms.',
      icon: 'Settings',
      skills: ['Microsoft Excel', 'Tally ERP', 'Zoho Books', 'Google Sheets', 'Power Query', 'Power BI']
    }
  ],
  projects: [
    {
      id: '1',
      title: 'Corporate Financial Analysis & Budgeting Workbook',
      category: 'Financial Reporting & Compliance',
      description: 'Developed a comprehensive Excel-based financial management system serving as the single source of truth for tracking P&L performance, departmental budgets, tax reconciliations, and compliance across multiple cost centres.',
      features: ['Profit & Loss Statement Analysis', 'Annual Budgeting & Allocation', 'Variance Analysis Reports', 'GST Reconciliation Templates', 'TDS Tracking & Compliance Logs', 'KPI Monitoring Dashboards'],
      tags: ['Excel', 'GST', 'TDS', 'Budgeting', 'P&L', 'KPI'],
      icon: 'FileText',
      images: [],
      excel_screenshots: [],
      dashboard_images: [],
      pdf_attachments: [],
      project_link: '',
      github_link: ''
    },
    {
      id: '2',
      title: 'Audit Simulation – Financial Statements with Adjustments & Working Papers',
      category: 'Audit Support & Compliance',
      description: 'Prepared a complete set of audit simulation working papers including adjusted financial statements, ledger validations, and supporting schedules. Documented accruals, prepayments, and depreciation adjustments in full audit trail format.',
      features: ['Adjusted Trial Balance Preparation', 'Audit Working Papers & Lead Schedules', 'Ledger Validation Checklists', 'Depreciation Adjustment Schedules', 'Accrual & Prepayment Entries', 'Supporting Financial Statements'],
      tags: ['Audit', 'Working Papers', 'Accruals', 'Depreciation', 'IFRS'],
      icon: 'Search',
      images: [],
      excel_screenshots: [],
      dashboard_images: [],
      pdf_attachments: [],
      project_link: '',
      github_link: ''
    },
    {
      id: '3',
      title: 'Financial Reporting Dashboard',
      category: 'Business Intelligence & FP&A',
      description: 'Designed an interactive Power BI dashboard that transforms monthly accounting data into executive-level reporting views. Integrates live ledger summaries, divisional P&L splits, and cash flow monitoring panels.',
      features: ['Monthly P&L Summary Panels', 'Budget vs Actual Variance Charts', 'Cash Flow Monitoring Gauges', 'Divisional Cost Breakdown Views', 'Dynamic Date Filter Controls', 'Auto-Refreshing Data Models'],
      tags: ['Power BI', 'Power Query', 'DAX', 'Cash Flow', 'Management Reporting'],
      icon: 'BarChart3',
      images: [],
      excel_screenshots: [],
      dashboard_images: [],
      pdf_attachments: [],
      project_link: '',
      github_link: ''
    },
    {
      id: '4',
      title: 'Business Performance Analysis Framework',
      category: 'Management Accounting',
      description: 'Built a structured management accounting framework to identify overhead inefficiencies and margin performance. Combines standard costing, activity analysis, and KPI scorecards to support strategic review meetings.',
      features: ['Standard vs Actual Cost Variance', 'Sales-Mix Profitability Analysis', 'Overhead Cost Reduction Matrix', 'Departmental KPI Scorecard', 'Month-End Closing Checklists', 'Performance Benchmark Reports'],
      tags: ['Cost Accounting', 'KPI', 'Variance', 'Management Reporting', 'Forecasting'],
      icon: 'TrendingUp',
      images: [],
      excel_screenshots: [],
      dashboard_images: [],
      pdf_attachments: [],
      project_link: '',
      github_link: ''
    }
  ],
  certifications: [
    {
      id: '1',
      name: 'CMA (USA) Qualified',
      subtitle: 'Certified Management Accountant',
      issuer: 'Institute of Management Accountants (IMA)',
      description: 'Globally recognized management accounting qualification demonstrating expertise in financial planning, analysis, control, decision support, and professional ethics.',
      highlights: ['Financial Planning & Analysis', 'Cost Management', 'Decision Analysis', 'Risk Management', 'Investment Decisions', 'Professional Ethics'],
      icon: 'Award',
      badge: 'Active',
      badge_color: 'emerald',
      credential_url: '',
      certificate_image: '',
      issue_date: ''
    },
    {
      id: '2',
      name: 'IMA Membership',
      subtitle: 'Institute of Management Accountants',
      issuer: 'Institute of Management Accountants',
      description: 'Active member of the world\'s leading association for management accounting and finance professionals, with access to global networks, CPE resources, and industry research.',
      highlights: ['Global Finance Network Access', 'CPE Continuing Education', 'Industry Research & Insights', 'Professional Standards', 'Peer Networking', 'Career Resources'],
      icon: 'Users',
      badge: 'Active Member',
      badge_color: 'blue',
      credential_url: '',
      certificate_image: '',
      issue_date: ''
    }
  ],
  expertise: [
    { id: '1', title: 'Financial Reporting', description: 'Preparation of accurate P&L statements, balance sheets, and cash flow statements aligned with accounting standards.', icon: 'FileText' },
    { id: '2', title: 'Bookkeeping & Accounting', description: 'End-to-end bookkeeping including journal entries, general ledger maintenance, and trial balance reconciliation.', icon: 'BookOpen' },
    { id: '3', title: 'GST & TDS Compliance', description: 'GST return filing, input tax credit verification, reconciliation, and TDS compliance tracking.', icon: 'ShieldCheck' },
    { id: '4', title: 'Bank Reconciliation', description: 'Systematic matching of bank statements against ledger records to identify and resolve discrepancies.', icon: 'RefreshCw' },
    { id: '5', title: 'Management Accounting', description: 'Cost analysis, KPI reporting, variance analysis, and budgeting frameworks for executive decision support.', icon: 'BarChart3' },
    { id: '6', title: 'Business Performance Analysis', description: 'Comprehensive evaluation of business metrics, overhead analysis, and strategic financial assessments.', icon: 'TrendingUp' },
    { id: '7', title: 'Audit Support', description: 'Preparing working papers, adjusted trial balances, audit schedules, and compliance documentation.', icon: 'Search' },
    { id: '8', title: 'AI-Assisted Financial Analytics', description: 'Leveraging AI tools to automate financial data processing, generate insights, and enhance reporting efficiency.', icon: 'Zap' }
  ]
};

// --- Experience Chronological Sorting Helper ---
export const sortExperiencesChronologically = (experiences: any[]) => {
  if (!experiences || !Array.isArray(experiences)) return [];

  const monthMap: Record<string, number> = {
    jan: 1, january: 1,
    feb: 2, february: 2,
    mar: 3, march: 3,
    apr: 4, april: 4,
    may: 5,
    jun: 6, june: 6,
    jul: 7, july: 7,
    aug: 8, august: 8,
    sep: 9, sept: 9, september: 9,
    oct: 10, october: 10,
    nov: 11, november: 11,
    dec: 12, december: 12
  };

  const getScore = (exp: any) => {
    const duration = (exp.duration || '').toLowerCase();
    const isPresent = duration.includes('present') || duration.includes('current');

    // Extract all 4-digit years (e.g. 2025, 2026)
    const years = (duration.match(/\b(19\d\d|20\d\d)\b/g) || []).map((y: string) => parseInt(y, 10));
    
    // Extract months
    const months = duration.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\b/g) || [];

    const startYear = years.length > 0 ? years[0] : 0;
    const startMonth = months.length > 0 ? (monthMap[months[0]] || 0) : 0;

    const endYear = years.length > 1 ? years[years.length - 1] : startYear;
    const endMonth = months.length > 1 ? (monthMap[months[months.length - 1]] || 0) : startMonth;

    // Highest priority for active / Present roles: base score 1,000,000 + startYear * 100 + startMonth
    if (isPresent) {
      return 100000000 + (startYear * 100) + startMonth;
    }

    // For completed roles, sort by endYear & endMonth, then startYear
    return (endYear * 10000) + (endMonth * 100) + startMonth;
  };

  return [...experiences].sort((a, b) => getScore(b) - getScore(a));
};

// --- Data Fetching APIs with Multi-Layer Cache Sync ---
export const fetchPortfolioSettings = async (key: string) => {
  try {
    const { data, error } = await supabase.from('portfolio_settings').select('value').eq('key', key).single();
    if (!error && data && data.value) {
      try {
        localStorage.setItem(`cms_settings_${key}`, JSON.stringify(data.value));
      } catch {}
      return data.value;
    }
  } catch (error) {
    // Silent catch, try cache
  }

  try {
    const cached = localStorage.getItem(`cms_settings_${key}`);
    if (cached) return JSON.parse(cached);
  } catch {}

  return (FALLBACK_DATA as any)[key];
};

export const fetchTableData = async (tableName: string) => {
  try {
    const { data, error } = await supabase.from(tableName).select('*').order('order_index', { ascending: true });
    if (!error && data && Array.isArray(data) && data.length > 0) {
      try {
        localStorage.setItem(`cms_${tableName}`, JSON.stringify(data));
      } catch {}
      if (tableName === 'experiences') {
        return sortExperiencesChronologically(data);
      }
      return data;
    }
  } catch (error) {
    // Silent catch, try cache
  }

  // Fallback to localStorage cache
  try {
    const cached = localStorage.getItem(`cms_${tableName}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (tableName === 'experiences') {
          return sortExperiencesChronologically(parsed);
        }
        return parsed;
      }
    }
  } catch {}

  // Fallback to default constants
  const fallback = (FALLBACK_DATA as any)[tableName] || [];
  if (tableName === 'experiences') {
    return sortExperiencesChronologically(fallback);
  }
  return fallback;
};

// --- Storage Upload Helpers ---
export const uploadFile = async (bucketName: string, path: string, file: File): Promise<string> => {
  // 1. Try ensuring bucket exists (auto-create if permission allows)
  try {
    await supabase.storage.createBucket(bucketName, { public: true });
  } catch {
    // Ignore if already exists or restricted
  }

  // 2. Try uploading to Supabase Storage
  try {
    const cleanFileName = path.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${Date.now()}_${cleanFileName}`;
    const { data, error } = await supabase.storage.from(bucketName).upload(filePath, file, {
      cacheControl: '3600',
      upsert: true
    });

    if (error) throw error;
    if (data?.path) {
      const { data: publicUrlData } = supabase.storage.from(bucketName).getPublicUrl(data.path);
      if (publicUrlData?.publicUrl) {
        return publicUrlData.publicUrl;
      }
    }
  } catch (storageError) {
    console.warn(`Supabase Storage upload to bucket "${bucketName}" failed, using inline Data URL fallback:`, storageError);
    // 3. Resilient Fallback: Convert to Base64 Data URL so the user is NEVER blocked and the file stores directly in database
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(storageError);
        }
      };
      reader.onerror = () => reject(storageError);
      reader.readAsDataURL(file);
    });
  }

  throw new Error('Upload failed');
};
