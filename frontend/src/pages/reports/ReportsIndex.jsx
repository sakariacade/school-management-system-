import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { GraduationCap, ClipboardCheck, FileText, DollarSign, Users, ArrowRight, BarChart3 } from 'lucide-react';

const reports = [
  { key: 'studentReport', link: '/reports/students', Icon: GraduationCap, color: 'from-indigo-500 to-purple-600', bg: 'bg-indigo-50', text: 'text-indigo-700', desc: 'View and filter student enrollment data' },
  { key: 'attendanceReport', link: '/reports/attendance', Icon: ClipboardCheck, color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-50', text: 'text-emerald-700', desc: 'Track attendance rates and patterns' },
  { key: 'examReport', link: '/reports/examination', Icon: FileText, color: 'from-amber-500 to-orange-600', bg: 'bg-amber-50', text: 'text-amber-700', desc: 'Analyze exam results and performance' },
  { key: 'feeReport', link: '/reports/fees', Icon: DollarSign, color: 'from-violet-500 to-purple-600', bg: 'bg-violet-50', text: 'text-violet-700', desc: 'Monitor fee collection and outstanding payments' },
  { key: 'teacherReport', link: '/reports/students', Icon: Users, color: 'from-cyan-500 to-blue-600', bg: 'bg-cyan-50', text: 'text-cyan-700', desc: 'View teacher workload and assignments' },
  { key: 'advancedReport', titleFallback: 'Advanced Analytics', link: '/reports/advanced', Icon: BarChart3, color: 'from-slate-800 to-indigo-700', bg: 'bg-slate-100', text: 'text-slate-800', desc: 'Executive cross-module analytics & CSV export' },
];

export default function ReportsIndex() {
  const { t } = useTranslation();
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{t('reports.title')}</h1>
        <p className="text-slate-500 text-sm mt-1">Generate and export school reports</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {reports.map(r => (
          <Link key={r.key} to={r.link} className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all group overflow-hidden">
            <div className={`bg-gradient-to-r ${r.color} p-6`}>
              <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center">
                <r.Icon size={24} className="text-white"/>
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-base font-bold text-slate-800 group-hover:text-indigo-700 transition-colors">{r.titleFallback || t(`reports.${r.key}`)}</h3>
              <p className="text-sm text-slate-500 mt-1">{r.desc}</p>
              <div className="flex items-center gap-1.5 mt-4 text-indigo-600 text-sm font-medium">
                {t('reports.generateReport')} <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform"/>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
