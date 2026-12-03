import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const subjectColors = ['bg-indigo-100 text-indigo-800','bg-emerald-100 text-emerald-800','bg-amber-100 text-amber-800','bg-rose-100 text-rose-800','bg-cyan-100 text-cyan-800','bg-violet-100 text-violet-800'];
function hashColor(str) { let h = 0; for (let i=0;i<str.length;i++) h=str.charCodeAt(i)+((h<<5)-h); return subjectColors[Math.abs(h)%subjectColors.length]; }

export default function TimetableView() {
  const { t } = useTranslation();
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [filters, setFilters] = useState({ class_id: '', section_id: '' });
  const [entries, setEntries] = useState([]);
  const [className, setClassName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {}); }, []);
  useEffect(() => {
    if (filters.class_id) {
      api.get(`/classes/sections/by-class/${filters.class_id}`).then(r => setSections(r.data.data || [])).catch(() => setSections([]));
      const c = classes.find(c => c.id == filters.class_id);
      if (c) setClassName(c.class_name);
      api.get('/timetable', { params: filters }).then(r => setEntries(r.data.data || [])).catch(() => {});
    }
  }, [filters]);

  const timeSlots = [...new Set(entries.map(e => `${e.start_time}-${e.end_time}`))].sort();
  const grid = {};
  DAYS.forEach(d => { grid[d] = {}; timeSlots.forEach(ts => { const [s,e] = ts.split('-'); grid[d][ts] = entries.find(en => en.day===d && en.start_time===s && en.end_time===e) || null; }); });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <h1 className="text-2xl font-bold text-slate-800">{t('timetable.viewTimetable')}</h1>
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-medium transition-colors text-sm">Print</button>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-5 no-print flex flex-wrap gap-4">
        <select value={filters.class_id} onChange={e => setFilters(f => ({ ...f, class_id: e.target.value, section_id: '' }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">Select Class</option>{classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
        </select>
        <select value={filters.section_id} onChange={e => setFilters(f => ({ ...f, section_id: e.target.value }))} disabled={!filters.class_id} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">All Sections</option>{sections.map(s => <option key={s.id} value={s.id}>{s.section_name}</option>)}
        </select>
      </div>

      {/* Print Header */}
      <div className="hidden print:block text-center mb-4">
        <h1 className="text-2xl font-black">DUGSI ACADEMY</h1>
        <p className="text-sm">Class Timetable — {className}</p>
      </div>

      {entries.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden print:shadow-none">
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
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono whitespace-nowrap">{ts.replace('-',' – ')}</td>
                    {DAYS.map(d => {
                      const entry = grid[d][ts];
                      return (
                        <td key={d} className="px-2 py-2">
                          {entry ? (
                            <div className={`${hashColor(entry.subject_name)} rounded-xl px-3 py-2.5 text-center`}>
                              <p className="font-semibold text-xs">{entry.subject_name}</p>
                              <p className="text-xs opacity-60 mt-0.5">{entry.teacher_name}</p>
                              {entry.room && <p className="text-xs opacity-50">Rm {entry.room}</p>}
                            </div>
                          ) : <div className="h-14 border border-dashed border-slate-100 rounded-xl"/>}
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
          <p>{filters.class_id ? 'No timetable entries found for this class' : 'Select a class to view timetable'}</p>
        </div>
      )}
    </div>
  );
}
