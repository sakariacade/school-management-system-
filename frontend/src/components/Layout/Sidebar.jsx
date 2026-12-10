import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  School,
  ClipboardCheck,
  FileText,
  DollarSign,
  Users2,
  Calendar,
  BarChart3,
  X,
  BookOpen,
  CreditCard,
  Database,
  Shield,
  Settings,
  CalendarRange,
  Lock,
  Bell,
  GitBranch,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation();
  const { hasPermission, isAdmin } = useAuth();
  const isSo = i18n.language?.startsWith('so');

  const navItems = [
    { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard, module: null },
    { to: '/students', label: t('nav.students'), icon: GraduationCap, module: 'students' },
    { to: '/students/id-card', label: isSo ? 'Kaarka Ardayga (ID)' : 'Student ID Card', icon: CreditCard, module: 'students' },
    { to: '/teachers', label: t('nav.teachers'), icon: Users, module: 'teachers' },
    { to: '/classes', label: t('nav.classes'), icon: School, module: 'classes' },
    { to: '/attendance', label: t('nav.attendance'), icon: ClipboardCheck, module: 'attendance' },
    { to: '/examinations', label: t('nav.examinations'), icon: FileText, module: 'examinations' },
    { to: '/fees', label: t('nav.fees'), icon: DollarSign, module: 'fees' },
    { to: '/parents', label: t('nav.parents'), icon: Users2, module: 'parents' },
    { to: '/timetable', label: t('nav.timetable'), icon: Calendar, module: 'timetable' },
    { to: '/reports', label: t('nav.reports'), icon: BarChart3, module: 'reports' },
  ].filter((item) => !item.module || hasPermission(item.module, 'view'));

  const adminItems = [
    { to: '/notifications', label: isSo ? 'Ogeysiisyada' : 'Notifications', icon: Bell, allow: true },
    { to: '/academic-years', label: isSo ? 'Sanad Dugsiyeedka' : 'Academic Years', icon: CalendarRange, allow: hasPermission('settings', 'view') },
    { to: '/settings', label: isSo ? 'Dejinta Iskuulka' : 'School Settings', icon: Settings, allow: hasPermission('settings', 'view') },
    { to: '/permissions', label: isSo ? 'Ogolaanshaha (RBAC)' : 'User Permissions', icon: Lock, allow: isAdmin },
    { to: '/audit-logs', label: isSo ? 'Diiwaanka Isbeddelada' : 'Audit Logs', icon: Shield, allow: hasPermission('settings', 'view') },
    { to: '/backup', label: isSo ? 'Backup & Restore' : 'Backup & Restore', icon: Database, allow: hasPermission('settings', 'view') },
    { to: '/migrations', label: isSo ? 'DB Migrations' : 'DB Migrations', icon: GitBranch, allow: hasPermission('settings', 'view') },
  ].filter((item) => item.allow);

  const renderLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={() => {
          if (window.innerWidth < 1024) onClose();
        }}
        className={({ isActive }) =>
          `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
            isActive
              ? 'bg-gradient-to-r from-indigo-500/25 via-blue-500/15 to-transparent text-white font-semibold shadow-sm border-l-4 border-cyan-400'
              : 'text-slate-300/80 hover:text-white hover:bg-white/[0.06]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <Icon
              className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-300'
              }`}
            />
            <span className="truncate">{item.label}</span>
            {isActive && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]" />
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-[#0b1120] via-[#111936] to-[#090d18] text-slate-300 flex flex-col border-r border-indigo-950/60 shadow-2xl transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-20 px-6 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-blue-500 to-cyan-400 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-indigo-500/30 ring-2 ring-cyan-400/20">
              DA
            </div>
            <div>
              <h1 className="font-bold text-white text-base tracking-wide flex items-center gap-1.5">
                Dugsi Academy
              </h1>
              <span className="text-[11px] font-semibold text-cyan-400 tracking-wider uppercase">
                Management System
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
          <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-400/80 uppercase">
            {isSo ? 'Qaybaha Muhiimka ah' : 'Academic Modules'}
          </div>
          {navItems.map(renderLink)}

          <div className="px-3 pt-5 pb-2 text-[11px] font-semibold tracking-wider text-cyan-400/80 uppercase">
            {isSo ? 'Maamulka & Ammaanka' : 'System & Administration'}
          </div>
          {adminItems.map(renderLink)}
        </div>

        <div className="p-4 border-t border-slate-800/80 bg-slate-950/30">
          <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/50 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="text-xs">
              <p className="font-medium text-slate-200">Academic Year</p>
              <p className="text-slate-400">2026 - 2027 Term 1</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
