import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, GraduationCap, BarChart3, Globe } from 'lucide-react';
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
    <div className="min-h-screen bg-gradient-to-br from-[#070b16] via-[#111936] to-[#0b1120] flex items-center justify-center p-4 sm:p-6">
      {/* Ambient Background Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[460px] h-[460px] bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[460px] h-[460px] bg-cyan-500/15 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-4xl relative z-10">
        {/* Top Language Switcher */}
        <div className="flex justify-end gap-2 mb-5">
          <button
            type="button"
            onClick={() => toggleLanguage('en')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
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
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              currentLang === 'so'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                : 'bg-white/10 text-white/75 hover:bg-white/20'
            }`}
          >
            🇸🇴 Soomaali
          </button>
        </div>

        {/* Split Modern Card */}
        <div className={`grid grid-cols-1 lg:grid-cols-5 bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/10 ${hasError ? 'animate-shake' : ''}`}>
          {/* Left Showcase Panel */}
          <div className="lg:col-span-2 bg-gradient-to-br from-[#1e1b4b] via-indigo-800 to-blue-700 p-8 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-cyan-400/20 rounded-full blur-2xl pointer-events-none" />
            <div>
              <div className="w-14 h-14 bg-gradient-to-tr from-white/25 to-cyan-300/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white text-xl font-black mb-5 shadow-lg ring-1 ring-white/30">
                DA
              </div>
              <h1 className="text-2xl font-black tracking-tight">Dugsi Academy</h1>
              <p className="text-indigo-100/85 text-sm mt-2 leading-relaxed">
                {t('login.welcomeNote')}
              </p>
            </div>

            <div className="space-y-3 mt-8 relative z-10">
              {[
                { icon: GraduationCap, label: currentLang === 'so' ? 'Ardayda, Macallimiinta & Fasallada' : 'Students, Teachers & Classes' },
                { icon: BarChart3, label: currentLang === 'so' ? 'Imtixaannada, Lacagaha & Warbixinnada' : 'Exams, Fees & Advanced Analytics' },
                { icon: Globe, label: currentLang === 'so' ? 'Luuqadaha Ingiriis & Soomaali' : 'Bilingual English & Somali' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 text-xs bg-white/10 backdrop-blur-sm px-3.5 py-2.5 rounded-xl border border-white/10">
                  <item.icon size={16} className="text-cyan-300 flex-shrink-0" />
                  <span className="font-medium text-indigo-50">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-3 p-8 sm:p-10 flex flex-col justify-center">
            <div className="mb-7">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold uppercase tracking-wider mb-3">
                <ShieldCheck size={13} className="text-indigo-600" />
                <span>{currentLang === 'so' ? 'Gelitaan Ammaan ah' : 'Secure Portal'}</span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">{t('login.title')}</h2>
              <p className="text-sm text-slate-500 mt-1">{t('login.subtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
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
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all"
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
                    className="w-full pl-11 pr-12 py-3 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all"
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
                className="w-full saas-btn-primary py-3.5 text-sm"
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

            <p className="text-center text-xs text-slate-400 mt-6">
              {currentLang === 'so'
                ? 'Waxaa ilaaliya Bcrypt, Rate-Limiting & RBAC Permissions.'
                : 'Protected by Bcrypt hashing, Rate Limiting & RBAC.'}
            </p>
          </div>
        </div>

        <p className="text-center text-slate-400 text-xs mt-6">© 2026 Dugsi Academy · School Management System</p>
      </div>
    </div>
  );
};

export default Login;
