import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const subjectColors = ['bg-indigo-100 text-indigo-800','bg-emerald-100 text-emerald-800','bg-amber-100 text-amber-800','bg-rose-100 text-rose-800','bg-cyan-100 text-cyan-800','bg-violet-100 text-violet-800'];

function hashColor(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return subjectColors[Math.abs(h) % subjectColors.length];
}

export default function TimetableIndex() {
  const { t } = useTranslation();
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [filters, setFilters] = useState({ class_id: '', section_id: '' });
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('class');

  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {});
    api.get('/teachers', { params: { limit: 200 } }).then(r => setTeachers(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (filters.class_id) api.get(`/classes/sections/by-class/${filters.class_id}`).then(r => setSections(r.data.data || [])).catch(() => setSections([]));
    else setSections([]);
  }, [filters.class_id]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/timetable', { params: filters });
      setEntries(data.data || []);
    } catch { toast.error('Failed to load timetable'); } finally { setLoading(false); }
  };

  useEffect(() => { if (filters.class_id || filters.teacher_id) load(); }, [filters]);

  // Build grid: { day: { time_slot: entry } }
  const timeSlots = [...new Set(entries.map(e => `${e.start_time}-${e.end_time}`))].sort();
  const grid = {};
  DAYS.forEach(d => {
    grid[d] = {};
    timeSlots.forEach(ts => {
      const [start, end] = ts.split('-');
      grid[d][ts] = entries.find(e => e.day === d && e.start_time === start && e.end_time === end) || null;
    });
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('timetable.title')}</h1>
          <p className="text-slate-500 text-sm mt-1">View and manage class schedules</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-medium transition-colors text-sm no-print">
            <Printer size={16}/> Print
          </button>
          <Link to="/timetable/add" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors text-sm no-print">
            <Plus size={18}/> {t('timetable.addEntry')}
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-md p-5 flex flex-wrap gap-4 no-print">
        <div className="flex gap-2">
          <button onClick={() => setViewMode('class')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${viewMode === 'class' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>Class View</button>
          <button onClick={() => setViewMode('teacher')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${viewMode === 'teacher' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>Teacher View</button>
        </div>
        {viewMode === 'class' ? (
          <>
            <select value={filters.class_id} onChange={e => setFilters(f => ({ ...f, class_id: e.target.value, section_id: '' }))}
              className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
              <option value="">{t('common.selectClass')}</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
            </select>
            <select value={filters.section_id} onChange={e => setFilters(f => ({ ...f, section_id: e.target.value }))}
              className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white" disabled={!filters.class_id}>
              <option value="">All Sections</option>
              {sections.map(s => <option key={s.id} value={s.id}>{s.section_name}</option>)}
            </select>
          </>
        ) : (
          <select value={filters.teacher_id} onChange={e => setFilters(f => ({ ...f, teacher_id: e.target.value, class_id: '', section_id: '' }))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">Select Teacher</option>
            {teachers.map(tc => <option key={tc.id} value={tc.id}>{tc.first_name} {tc.last_name}</option>)}
          </select>
        )}
      </div>

      {/* Grid */}
      {entries.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider w-24">Time</th>
                  {DAYS.map(d => <th key={d} className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider">{d}</th>)}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map(ts => (
                  <tr key={ts} className="border-b border-slate-100">
                    <td className="px-4 py-3 text-xs text-slate-500 font-medium whitespace-nowrap">{ts.replace('-', '\n–\n')}</td>
                    {DAYS.map(d => {
                      const entry = grid[d][ts];
                      return (
                        <td key={d} className="px-2 py-2">
                          {entry ? (
                            <div className={`${hashColor(entry.subject_name)} rounded-xl px-3 py-2 text-center`}>
                              <p className="font-semibold text-xs">{entry.subject_name}</p>
                              <p className="text-xs opacity-70 mt-0.5">{entry.teacher_name}</p>
                              {entry.room && <p className="text-xs opacity-60">Room {entry.room}</p>}
                            </div>
                          ) : <div className="h-12"/>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-md p-16 text-center text-slate-400">
          <p className="text-lg font-medium">Select a class or teacher to view timetable</p>
        </div>
      )}
    </div>
  );
}
