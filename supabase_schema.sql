-- PORTFOLIO CMS DATABASE SCHEMA
-- Copy and run this in your Supabase SQL Editor (https://supabase.com/dashboard)

-- 1. Create Portfolio Settings table (for Hero, About, Contact, SEO details)
CREATE TABLE IF NOT EXISTS portfolio_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz DEFAULT now()
);

-- Populate default values for settings
INSERT INTO portfolio_settings (key, value) VALUES
('hero', '{
  "name": "SALMANUL FARIS MK",
  "designation": "CMA (USA) Qualified Accounts & Finance Professional",
  "headline": "CMA (USA) Qualified Accounts & Finance Professional",
  "subheadline": "Specializing in Financial Reporting, Bookkeeping, Reconciliation, GST Compliance, Audit Support, Management Accounting, and AI-Assisted Financial Analytics.",
  "hero_video": "/mp4.mp4",
  "hero_image": "",
  "resume_pdf": "/SALMANUL FARIS MK.pdf",
  "cta_primary_text": "View Projects",
  "cta_primary_link": "#portfolio",
  "cta_secondary_text": "Download CV",
  "cta_secondary_link": "/SALMANUL FARIS MK.pdf",
  "badges": [
    "✓  CMA (USA) Qualified",
    "✓  BCom Finance Graduate",
    "✓  Finance & Accounting Professional"
  ],
  "kpis": [
    {"target": 100, "suffix": "+", "label": "Journal Entries Processed Monthly", "isNumeric": true},
    {"target": 100, "suffix": "%", "label": "Commitment to Accuracy", "isNumeric": true},
    {"target": 1, "suffix": "+", "label": "Years Practical Finance Experience", "isNumeric": true},
    {"target": "CMA", "suffix": "", "label": "USA Qualified", "isNumeric": false}
  ]
}'),
('about', '{
  "description": "Detail-oriented Accounts & Finance Professional with expertise in accounting operations, bookkeeping, financial statement preparation, GST compliance, reconciliation processes, audit support, and AI-assisted financial analytics.",
  "summary": "Passionate about converting financial information into meaningful business insights that support effective decision-making and sustainable growth.",
  "location": "India · Available Globally",
  "current_role": "Junior Accountant · CODO AI Innovations",
  "highlights": [
    "CMA (USA) Qualified",
    "BCom Finance Graduate",
    "Accounting Operations",
    "Financial Reporting",
    "Compliance & Reconciliation",
    "AI-Assisted Analytics"
  ],
  "qualifications": [
    {
      "title": "CMA (USA)",
      "subtitle": "Certified Management Accountant",
      "description": "Globally recognized credential demonstrating expertise in financial planning, analysis, decision support, and professional ethics."
    },
    {
      "title": "BCom",
      "subtitle": "Finance Graduate",
      "description": "Academic foundation in financial accounting, corporate law, taxation, and commercial operations."
    },
    {
      "title": "Junior Accountant",
      "subtitle": "CODO AI Innovations",
      "description": "Handling journal entries, GL maintenance, bank reconciliations, financial statements, KPI reporting, and AI-based financial automation."
    }
  ]
}'),
('contact', '{
  "email": "salmanulfarismk@outlook.com",
  "linkedin": "https://www.linkedin.com/in/salmanulfarismk",
  "github": "https://github.com/salmanulfaris",
  "phone": "",
  "resume_file": "/SALMANUL FARIS MK.pdf"
}'),
('seo', '{
  "title": "Salmanul Faris MK | CMA (USA) Qualified Accounts & Finance Professional",
  "description": "Portfolio of Salmanul Faris MK, a CMA (USA) Qualified Accounts & Finance Professional specializing in financial reporting, bookkeeping, GST compliance, reconciliation, audit support, and AI-assisted financial analytics.",
  "keywords": "CMA USA, Salmanul Faris MK, Accountant, Finance Professional, CODO AI, Financial Analyst",
  "og_image": ""
}')
ON CONFLICT (key) DO NOTHING;


-- 2. Create Experience table
CREATE TABLE IF NOT EXISTS experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company text NOT NULL,
  position text NOT NULL,
  duration text NOT NULL,
  responsibilities text[] NOT NULL,
  achievements text[] DEFAULT '{}'::text[],
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Insert initial experience
INSERT INTO experiences (company, position, duration, responsibilities, order_index) VALUES
('CODO AI Innovations', 'Junior Accountant', 'June 2025 – Present', ARRAY[
  'Recording and posting journal entries with accuracy and timeliness',
  'General ledger maintenance and month-end closing procedures',
  'Accounts payable and receivable management',
  'Bank reconciliation and cash flow monitoring',
  'Financial statement preparation (P&L, Balance Sheet, Cash Flow)',
  'Variance analysis and budget-vs-actual reporting',
  'KPI reporting and management dashboards',
  'Audit support and working paper preparation',
  'Financial reporting automation using AI tools and analytics platforms'
], 0)
ON CONFLICT DO NOTHING;


-- 3. Create Skills table
CREATE TABLE IF NOT EXISTS skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL, -- Name of Lucide icon
  skills text[] NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Insert initial skills
INSERT INTO skills (category, description, icon, skills, order_index) VALUES
('Accounting', 'Core accounting operations ensuring accurate records and reliable reporting.', 'BookOpen', ARRAY['Journal Entries', 'General Ledger', 'Trial Balance', 'Month-End Closing', 'Financial Statements'], 0),
('Tax & Compliance', 'Statutory compliance and tax management to meet regulatory requirements.', 'ShieldCheck', ARRAY['GST Returns', 'GST Reconciliation', 'Input Tax Credit Verification', 'TDS Compliance'], 1),
('Finance', 'Analytical frameworks for business performance evaluation and financial planning.', 'TrendingUp', ARRAY['Variance Analysis', 'Budget Analysis', 'KPI Reporting', 'Forecasting'], 2),
('Tools & Systems', 'Proficiency across industry-standard accounting, reporting, and analytics platforms.', 'Settings', ARRAY['Microsoft Excel', 'Tally ERP', 'Zoho Books', 'Google Sheets', 'Power Query', 'Power BI'], 3)
ON CONFLICT DO NOTHING;


-- 4. Create Projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  features text[] NOT NULL,
  tags text[] NOT NULL,
  icon text NOT NULL, -- Name of Lucide icon
  images text[] DEFAULT '{}'::text[], -- Main/General Screenshots
  excel_screenshots text[] DEFAULT '{}'::text[], -- Excel Workbooks Screenshots
  dashboard_images text[] DEFAULT '{}'::text[], -- Power BI / Management Dashboards
  pdf_attachments text[] DEFAULT '{}'::text[],
  project_link text DEFAULT '',
  github_link text DEFAULT '',
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Insert initial projects
INSERT INTO projects (title, category, description, features, tags, icon, order_index) VALUES
('Corporate Financial Analysis & Budgeting Workbook', 'Financial Reporting & Compliance', 'Developed a comprehensive Excel-based financial management system serving as the single source of truth for tracking P&L performance, departmental budgets, tax reconciliations, and compliance across multiple cost centres.', ARRAY['Profit & Loss Statement Analysis', 'Annual Budgeting & Allocation', 'Variance Analysis Reports', 'GST Reconciliation Templates', 'TDS Tracking & Compliance Logs', 'KPI Monitoring Dashboards'], ARRAY['Excel', 'GST', 'TDS', 'Budgeting', 'P&L', 'KPI'], 'FileText', 0),
('Audit Simulation – Financial Statements with Adjustments & Working Papers', 'Audit Support & Compliance', 'Prepared a complete set of audit simulation working papers including adjusted financial statements, ledger validations, and supporting schedules. Documented accruals, prepayments, and depreciation adjustments in full audit trail format.', ARRAY['Adjusted Trial Balance Preparation', 'Audit Working Papers & Lead Schedules', 'Ledger Validation Checklists', 'Depreciation Adjustment Schedules', 'Accrual & Prepayment Entries', 'Supporting Financial Statements'], ARRAY['Audit', 'Working Papers', 'Accruals', 'Depreciation', 'IFRS'], 'Search', 1),
('Financial Reporting Dashboard', 'Business Intelligence & FP&A', 'Designed an interactive Power BI dashboard that transforms monthly accounting data into executive-level reporting views. Integrates live ledger summaries, divisional P&L splits, and cash flow monitoring panels.', ARRAY['Monthly P&L Summary Panels', 'Budget vs Actual Variance Charts', 'Cash Flow Monitoring Gauges', 'Divisional Cost Breakdown Views', 'Dynamic Date Filter Controls', 'Auto-Refreshing Data Models'], ARRAY['Power BI', 'Power Query', 'DAX', 'Cash Flow', 'Management Reporting'], 'BarChart3', 2),
('Business Performance Analysis Framework', 'Management Accounting', 'Built a structured management accounting framework to identify overhead inefficiencies and margin performance. Combines standard costing, activity analysis, and KPI scorecards to support strategic review meetings.', ARRAY['Standard vs Actual Cost Variance', 'Sales-Mix Profitability Analysis', 'Overhead Cost Reduction Matrix', 'Departmental KPI Scorecard', 'Month-End Closing Checklists', 'Performance Benchmark Reports'], ARRAY['Cost Accounting', 'KPI', 'Variance', 'Management Reporting', 'Forecasting'], 'TrendingUp', 3)
ON CONFLICT DO NOTHING;


-- 5. Create Certifications table
CREATE TABLE IF NOT EXISTS certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subtitle text NOT NULL,
  issuer text NOT NULL,
  description text NOT NULL,
  highlights text[] NOT NULL,
  icon text NOT NULL, -- Name of Lucide icon
  badge text DEFAULT 'Active',
  badge_color text DEFAULT 'emerald',
  credential_url text DEFAULT '',
  certificate_image text DEFAULT '', -- Path to uploaded certificate image
  issue_date text DEFAULT '', -- Month and Year of issue
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Insert initial certifications
INSERT INTO certifications (name, subtitle, issuer, description, highlights, icon, badge, badge_color, order_index) VALUES
('CMA (USA) Qualified', 'Certified Management Accountant', 'Institute of Management Accountants (IMA)', 'Globally recognized management accounting qualification demonstrating expertise in financial planning, analysis, control, decision support, and professional ethics.', ARRAY['Financial Planning & Analysis', 'Cost Management', 'Decision Analysis', 'Risk Management', 'Investment Decisions', 'Professional Ethics'], 'Award', 'Active', 'emerald', 0),
('IMA Membership', 'Institute of Management Accountants', 'Institute of Management Accountants', 'Active member of the world''s leading association for management accounting and finance professionals, with access to global networks, CPE resources, and industry research.', ARRAY['Global Finance Network Access', 'CPE Continuing Education', 'Industry Research & Insights', 'Professional Standards', 'Peer Networking', 'Career Resources'], 'Users', 'Active Member', 'blue', 1)
ON CONFLICT DO NOTHING;


-- 6. Create Expertise table (renamed from Services)
CREATE TABLE IF NOT EXISTS expertise (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL, -- Name of Lucide icon
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Insert initial expertise
INSERT INTO expertise (title, description, icon, order_index) VALUES
('Financial Reporting', 'Preparation of accurate P&L statements, balance sheets, and cash flow statements aligned with accounting standards.', 'FileText', 0),
('Bookkeeping & Accounting', 'End-to-end bookkeeping including journal entries, general ledger maintenance, and trial balance reconciliation.', 'BookOpen', 1),
('GST & TDS Compliance', 'GST return filing, input tax credit verification, reconciliation, and TDS compliance tracking.', 'ShieldCheck', 2),
('Bank Reconciliation', 'Systematic matching of bank statements against ledger records to identify and resolve discrepancies.', 'RefreshCw', 3),
('Management Accounting', 'Cost analysis, KPI reporting, variance analysis, and budgeting frameworks for executive decision support.', 'BarChart3', 4),
('Business Performance Analysis', 'Comprehensive evaluation of business metrics, overhead analysis, and strategic financial assessments.', 'TrendingUp', 5),
('Audit Support', 'Preparing working papers, adjusted trial balances, audit schedules, and compliance documentation.', 'Search', 6),
('AI-Assisted Financial Analytics', 'Leveraging AI tools to automate financial data processing, generate insights, and enhance reporting efficiency.', 'Zap', 7)
ON CONFLICT DO NOTHING;


-- 7. Create Analytics Events table
CREATE TABLE IF NOT EXISTS analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name text NOT NULL, -- 'visit', 'resume_download', 'contact_submission', 'project_click'
  details jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);


-- 8. Create Contact Submissions table
CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text DEFAULT '',
  subject text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Set up Row Level Security (RLS) to allow public anonymous read and write on contact submissions/analytics,
-- and restrict writing/updating portfolio items to authenticated admin.
-- Note: For simplicity in development, you can disable RLS or create simple rules.
-- Here we enable RLS and create public-read policies.

ALTER TABLE portfolio_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE expertise ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Select policies (Allow Anyone to Read)
CREATE POLICY "Allow public read of settings" ON portfolio_settings FOR SELECT USING (true);
CREATE POLICY "Allow public read of experiences" ON experiences FOR SELECT USING (true);
CREATE POLICY "Allow public read of skills" ON skills FOR SELECT USING (true);
CREATE POLICY "Allow public read of projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Allow public read of certifications" ON certifications FOR SELECT USING (true);
CREATE POLICY "Allow public read of expertise" ON expertise FOR SELECT USING (true);

-- Insert policies (Allow Anyone to Insert for Analytics and Contacts)
CREATE POLICY "Allow public insert of analytics" ON analytics_events FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert of contact messages" ON contact_submissions FOR INSERT WITH CHECK (true);

-- Authenticated Admin Policies (Write/Update)
CREATE POLICY "Allow admin write of settings" ON portfolio_settings FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow admin write of experiences" ON experiences FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow admin write of skills" ON skills FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow admin write of projects" ON projects FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow admin write of certifications" ON certifications FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow admin write of expertise" ON expertise FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow admin read of analytics" ON analytics_events FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow admin read of contact messages" ON contact_submissions FOR SELECT TO authenticated USING (true);

-- Migration Alter Table Helper (in case table already exists without column)
ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS phone text DEFAULT '';

-- 9. Create Supabase Storage Buckets & Policies
INSERT INTO storage.buckets (id, name, public) VALUES 
('resume-files', 'resume-files', true),
('hero-assets', 'hero-assets', true),
('project-images', 'project-images', true),
('certificates', 'certificates', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Allow public read and authenticated write to storage
CREATE POLICY "Public Read Storage" ON storage.objects FOR SELECT USING (true);
CREATE POLICY "Public / Authenticated Insert Storage" ON storage.objects FOR INSERT WITH CHECK (true);
CREATE POLICY "Public / Authenticated Update Storage" ON storage.objects FOR UPDATE USING (true);
CREATE POLICY "Public / Authenticated Delete Storage" ON storage.objects FOR DELETE USING (true);

