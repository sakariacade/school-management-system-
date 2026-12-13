import React, { Fragment, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Transition } from '@headlessui/react';
import { useTranslation } from 'react-i18next';
import {
  Menu as MenuIcon,
  Bell,
  ChevronDown,
  LogOut,
  User,
  KeyRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/helpers';
import api from '../../services/api';
import Modal from '../common/Modal';

const ROUTE_TITLES = {
  dashboard: { en: 'Dashboard', so: 'Guddiga Maamulka' },
  students: { en: 'Students', so: 'Ardayda' },
  teachers: { en: 'Teachers', so: 'Macallimiinta' },
  classes: { en: 'Classes & Sections', so: 'Fasallada & Qaybaha' },
  attendance: { en: 'Attendance', so: 'Xaadirinta' },
  examinations: { en: 'Examinations', so: 'Imtixaannada' },
  fees: { en: 'Fee Management', so: 'Maamulka Lacagaha' },
  parents: { en: 'Parents', so: 'Waalidiinta' },
  timetable: { en: 'Timetable', so: 'Jadwalka Fasalada' },
  reports: { en: 'Reports & Analytics', so: 'Warbixinnada' },
  notifications: { en: 'Notifications', so: 'Ogeysiisyada' },
  'academic-years': { en: 'Academic Years', so: 'Sanad Dugsiyeedka' },
  settings: { en: 'School Settings', so: 'Dejinta Iskuulka' },
  permissions: { en: 'User Permissions', so: 'Ogolaanshaha (RBAC)' },
  'audit-logs': { en: 'Audit Logs', so: 'Diiwaanka Isbeddelada' },
  backup: { en: 'Backup & Restore', so: 'Backup & Restore' },
  migrations: { en: 'DB Migrations', so: 'DB Migrations' },
};

const Header = ({ onOpenSidebar }) => {
  const { t, i18n } = useTranslation();
  const { user, logout, role } = useAuth();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    api.get('/notifications')
      .then((r) => setUnreadCount(r.data?.unreadCount || 0))
      .catch(() => {});
  }, []);

  const toggleLanguage = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('i18nextLng', lang);
  };

  const currentLang = i18n.language?.startsWith('so') ? 'so' : 'en';
  const seg = location.pathname.split('/').filter(Boolean)[0] || 'dashboard';
  const activeTitle = ROUTE_TITLES[seg]?.[currentLang] || 'Dugsi Academy';

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!pwForm.current_password || !pwForm.new_password) {
      toast.error('Please fill all password fields');
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPw(true);
    try {
      await api.post('/auth/change-password', {
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      });
      toast.success(currentLang === 'so' ? 'Password-ka waa la beddelay!' : 'Password changed successfully!');
      setPwOpen(false);
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-xl border-b border-slate-200/75 shadow-[0_1px_16px_rgba(15,23,42,0.03)] px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-colors">
        <div className="flex items-center gap-3.5">
          <button
            onClick={onOpenSidebar}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Toggle navigation"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex items-center gap-2.5">
            <span className="text-xs font-bold tracking-wider uppercase text-indigo-700 bg-gradient-to-r from-indigo-50 to-cyan-50 px-3 py-1 rounded-full border border-indigo-200/60">
              {activeTitle}
            </span>
            {user?.must_change_password && (
              <button
                onClick={() => setPwOpen(true)}
                className="text-[11px] font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-full border border-amber-200 transition-colors"
              >
                ⚠ {currentLang === 'so' ? 'Beddel Password-ka Hore' : 'Change Initial Password'}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => toggleLanguage('en')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                currentLang === 'en' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>🇬🇧</span>
              <span className="hidden md:inline">EN</span>
            </button>
            <button
              type="button"
              onClick={() => toggleLanguage('so')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                currentLang === 'so' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>🇸🇴</span>
              <span className="hidden md:inline">SO</span>
            </button>
          </div>

          <div className="relative">
            <Link
              to="/notifications"
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/70 rounded-xl transition-colors relative inline-flex"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>

          <Menu as="div" className="relative ml-2">
            <Menu.Button className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-100/80 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-500 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-1 ring-black/5">
                {getInitials(user?.name || user?.username || 'User')}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-slate-800 leading-tight">
                  {user?.name || user?.username || 'Admin User'}
                </p>
                <p className="text-[11px] font-medium text-slate-500 capitalize">
                  {role || 'Administrator'}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 hidden md:block" />
            </Menu.Button>

            <Transition
              as={Fragment}
              enter="transition ease-out duration-100"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
            >
              <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 focus:outline-none z-50">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <p className="text-xs text-slate-500">Signed in as</p>
                  <p className="text-sm font-semibold text-slate-800 truncate">
                    {user?.email || user?.username || 'admin@dugsi.edu'}
                  </p>
                  <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-50 text-indigo-700 capitalize border border-indigo-100">
                    {role || 'Administrator'}
                  </span>
                </div>

                <div className="py-1">
                  <Menu.Item>
                    {({ active }) => (
                      <div
                        className={`flex items-center gap-2.5 px-4 py-2 text-xs font-medium ${
                          active ? 'bg-slate-50 text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        <span>{t('nav.profile')}</span>
                      </div>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={() => setPwOpen(true)}
                        className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium ${
                          active ? 'bg-slate-50 text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        <KeyRound className="w-4 h-4 text-indigo-500" />
                        <span>{currentLang === 'so' ? 'Beddel Password-ka' : 'Change Password'}</span>
                      </button>
                    )}
                  </Menu.Item>
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={logout}
                        className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 ${
                          active ? 'bg-rose-50' : ''
                        }`}
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    )}
                  </Menu.Item>
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
      </header>

      <Modal isOpen={pwOpen} onClose={() => setPwOpen(false)} title={currentLang === 'so' ? 'Beddel Furaha Sirta ah' : 'Change Password'}>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Current Password</label>
            <input
              type="password"
              value={pwForm.current_password}
              onChange={(e) => setPwForm((f) => ({ ...f, current_password: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">New Password (min 8 chars, letters + numbers)</label>
            <input
              type="password"
              value={pwForm.new_password}
              onChange={(e) => setPwForm((f) => ({ ...f, new_password: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm New Password</label>
            <input
              type="password"
              value={pwForm.confirm_password}
              onChange={(e) => setPwForm((f) => ({ ...f, confirm_password: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setPwOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600">
              {t('common.cancel')}
            </button>
            <button type="submit" disabled={savingPw} className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">
              {savingPw ? 'Saving...' : t('common.save')}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Header;
