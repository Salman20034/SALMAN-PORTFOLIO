import React, { useState } from 'react';
import { supabase } from '../../supabase';
import { Lock, Mail, Loader2, AlertCircle } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;
      onLoginSuccess();
    } catch (err: any) {
      console.error('Login failed:', err);
      setError(err.message || 'Invalid login credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#030712] px-6 relative">
      {/* Background glow blobs */}
      <div className="absolute top-[20%] left-[10%] w-[35vw] h-[35vw] rounded-full pointer-events-none"
        style={{ filter: 'blur(120px)', background: 'radial-gradient(circle, rgba(212,175,55,0.08) 0%, transparent 70%)' }} />
      <div className="absolute bottom-[20%] right-[10%] w-[35vw] h-[35vw] rounded-full pointer-events-none"
        style={{ filter: 'blur(120px)', background: 'radial-gradient(circle, rgba(30,58,138,0.1) 0%, transparent 70%)' }} />

      <div className="w-full max-w-md z-10">
        {/* Brand */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-12 h-12 rounded bg-gradient-to-br from-[#e3be41] via-[#d4af37] to-[#b89047] flex items-center justify-center shadow-lg shadow-[#d4af37]/20 mb-3">
            <Lock className="w-5 h-5 text-[#030712]" />
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-wider text-slate-100">CMS Control Panel</h1>
          <p className="text-[10px] uppercase font-sans tracking-[0.25em] text-[#d4af37] font-semibold mt-1">
            SALMANUL FARIS MK · PORTFOLIO
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-panel p-8 rounded-2xl border border-[#d4af37]/15">
          <h2 className="text-sm font-serif font-semibold text-slate-200 mb-6 uppercase tracking-wider text-center">
            Security Authentication
          </h2>

          {error && (
            <div className="mb-5 p-3.5 rounded-lg bg-rose-950/30 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-[9px] uppercase tracking-widest text-slate-400 font-sans font-bold">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#d4af37]/35 transition-colors font-sans"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="text-[9px] uppercase tracking-widest text-slate-400 font-sans font-bold">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#070d1e]/80 border border-[#d4af37]/10 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#d4af37]/35 transition-colors font-sans"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg text-xs uppercase font-bold tracking-[0.18em] bg-[#d4af37] text-[#030712] hover:bg-[#e3be41] disabled:bg-[#d4af37]/50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Verifying...
                </>
              ) : (
                'Access Control Panel'
              )}
            </button>
          </form>
        </div>

        {/* Back to Site */}
        <div className="text-center mt-6">
          <a
            href="/"
            className="text-[10px] uppercase font-semibold tracking-wider text-[#d4af37]/70 hover:text-[#d4af37] transition-colors"
          >
            ← Return to Portfolio Website
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
