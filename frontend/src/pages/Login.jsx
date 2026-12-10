import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const toggleLanguage = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('i18nextLng', lang);
  };
  const currentLang = i18n.language?.startsWith('so') ? 'so' : 'en';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setHasError(true);
      setTimeout(() => setHasError(false), 500);
      toast.error(
        currentLang === 'so'
          ? 'Fadlan geli magaca isticmaalaha iyo furaha sirta ah'
          : 'Please enter username and password'
      );
      return;
    }

    setLoading(true);
    try {
      const res = await login(username.trim(), password);
      if (res?.success) {
        toast.success(currentLang === 'so' ? 'Ku soo dhawoow Dugsi Academy!' : 'Welcome to Dugsi Academy!');
        navigate(res.user?.role === 'parent' ? '/parents/portal' : '/dashboard');
      } else {
        setHasError(true);
        setTimeout(() => setHasError(false), 500);
        toast.error(
          res?.message || (currentLang === 'so' ? 'Magaca ama password-ka waa khalad' : 'Invalid username or password')
        );
      }
    } catch (err) {
      setHasError(true);
      setTimeout(() => setHasError(false), 500);
      toast.error(err?.response?.data?.message || 'Connection failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1120] via-[#172042] to-[#0f172a] flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="flex justify-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => toggleLanguage('en')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              currentLang === 'en'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                : 'bg-white/10 text-white/75 hover:bg-white/20'
            }`}
          >
            🇬🇧 English
          </button>
          <button
            type="button"
            onClick={() => toggleLanguage('so')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              currentLang === 'so'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                : 'bg-white/10 text-white/75 hover:bg-white/20'
            }`}
          >
            🇸🇴 Soomaali
          </button>
        </div>

        <div className={`bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/10 ${hasError ? 'animate-shake' : ''}`}>
          <div className="bg-gradient-to-r from-[#1e1b4b] via-indigo-700 to-blue-700 px-8 py-8 text-center relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-cyan-400/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
            <div className="w-16 h-16 bg-gradient-to-tr from-white/25 to-cyan-300/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white text-2xl font-black mx-auto mb-3 shadow-lg ring-1 ring-white/30">
              DA
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Dugsi Academy</h1>
            <p className="text-indigo-100/90 text-sm mt-1 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-cyan-300" />
              <span>{t('login.title')}</span>
            </p>
          </div>

          <div className="px-8 py-7 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  {t('login.username')}
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all"
                    placeholder={currentLang === 'so' ? 'Geli magaca isticmaalaha' : 'Enter username'}
                    autoComplete="username"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  {t('login.password')}
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-3.5 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-12 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all"
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:opacity-60 text-white py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-500/25"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
                    <span>{currentLang === 'so' ? 'Soo galaya...' : 'Signing in...'}</span>
                  </>
                ) : (
                  <>
                    <span>{t('login.signIn')}</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-slate-400 pt-1">
              {currentLang === 'so'
                ? 'Akoonkaaga waxaa ka ilaaliya Rate-Limiting & Bcrypt Security.'
                : 'Protected by Bcrypt hashing & brute-force rate limiting.'}
            </p>
          </div>
        </div>

        <p className="text-center text-slate-400 text-xs mt-6">© 2026 Dugsi Academy · School Management System</p>
      </div>
    </div>
  );
};

export default Login;
