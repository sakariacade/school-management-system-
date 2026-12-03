import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ClipboardCheck, UserCheck, UserX, Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';

export default function AttendanceIndex() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({ present: 0, absent: 0, late: 0, not_marked: 0 });
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [filters, setFilters] = useState({ class_id: '', section_id: '', date: new Date().toISOString().split('T')[0] });
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    api.get('/attendance/today-stats').then(r => setStats(r.data.data || {})).catch(() => {}).finally(() => setStatsLoading(false));
    api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (filters.class_id) {
      api.get(`/classes/sections/by-class/${filters.class_id}`).then(r => setSections(r.data.data || [])).catch(() => setSections([]));
    } else setSections([]);
  }, [filters.class_id]);

  const handleFilter = async () => {
    if (!filters.class_id) { toast.error('Please select a class'); return; }
    setLoading(true);
    try {
      const { data } = await api.get('/attendance', { params: filters });
      setRecords(data.data || []);
    } catch { toast.error('Failed to load attendance'); } finally { setLoading(false); }
  };

  const statCards = [
    { label: t('common.present'), value: stats.present, icon: <UserCheck size={22}/>, color: 'bg-emerald-500', bg: 'bg-emerald-50 border-emerald-200' },
    { label: t('common.absent'), value: stats.absent, icon: <UserX size={22}/>, color: 'bg-rose-500', bg: 'bg-rose-50 border-rose-200' },
    { label: t('common.late'), value: stats.late, icon: <Clock size={22}/>, color: 'bg-amber-500', bg: 'bg-amber-50 border-amber-200' },
    { label: t('attendance.notMarked'), value: stats.not_marked, icon: <AlertCircle size={22}/>, color: 'bg-slate-500', bg: 'bg-slate-50 border-slate-200' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('attendance.title')}</h1>
          <p className="text-slate-500 text-sm mt-1">Today's attendance overview</p>
        </div>
        <Link to="/attendance/take" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
          <ClipboardCheck size={18}/> {t('attendance.takeAttendance')}
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => (
          <div key={card.label} className={`${card.bg} border rounded-2xl p-5`}>
            {statsLoading ? <div className="animate-pulse"><div className="h-8 bg-slate-200 rounded w-12 mb-2"/><div className="h-4 bg-slate-200 rounded w-20"/></div> : (
              <div className="flex items-center gap-4">
                <div className={`${card.color} text-white p-2.5 rounded-xl`}>{card.icon}</div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{card.value}</p>
                  <p className="text-sm text-slate-600">{card.label}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4">View Attendance</h2>
        <div className="flex flex-wrap gap-4">
          <select value={filters.class_id} onChange={e => setFilters(f => ({ ...f, class_id: e.target.value, section_id: '' }))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white flex-1 min-w-36">
            <option value="">{t('common.selectClass')}</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
          </select>
          <select value={filters.section_id} onChange={e => setFilters(f => ({ ...f, section_id: e.target.value }))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white flex-1 min-w-36" disabled={!filters.class_id}>
            <option value="">{t('common.selectSection')}</option>
            {sections.map(s => <option key={s.id} value={s.id}>{s.section_name}</option>)}
          </select>
          <input type="date" value={filters.date} onChange={e => setFilters(f => ({ ...f, date: e.target.value }))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
          <button onClick={handleFilter} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors">
            View
          </button>
        </div>
      </div>

      {/* Results */}
      {records.length > 0 && (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-700">Attendance Records</h2>
            <span className="text-sm text-slate-500">{records.length} students</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['#','Admission No','Name',t('common.status'),'Remarks'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={r.student_id || i} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="px-5 py-3 text-sm text-slate-500">{i+1}</td>
                    <td className="px-5 py-3 text-sm font-mono text-indigo-600">{r.admission_no}</td>
                    <td className="px-5 py-3 text-sm font-medium text-slate-800">{r.first_name} {r.last_name}</td>
                    <td className="px-5 py-3"><StatusBadge status={r.status || 'Not Marked'}/></td>
                    <td className="px-5 py-3 text-sm text-slate-500">{r.remarks || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Links */}
      <div className="flex gap-4">
        <Link to="/attendance/take" className="flex-1 bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-shadow text-center group">
          <ClipboardCheck size={28} className="mx-auto text-indigo-500 group-hover:scale-110 transition-transform mb-2"/>
          <p className="font-semibold text-slate-700">{t('attendance.takeAttendance')}</p>
          <p className="text-sm text-slate-400 mt-0.5">Mark today's attendance</p>
        </Link>
        <Link to="/attendance/report" className="flex-1 bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-shadow text-center group">
          <ClipboardCheck size={28} className="mx-auto text-emerald-500 group-hover:scale-110 transition-transform mb-2"/>
          <p className="font-semibold text-slate-700">{t('attendance.attendanceReport')}</p>
          <p className="text-sm text-slate-400 mt-0.5">View attendance reports</p>
        </Link>
      </div>
    </div>
  );
}
