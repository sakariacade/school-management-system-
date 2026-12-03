import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function AttendanceReportPage() {
  const { t } = useTranslation();
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [filters, setFilters] = useState({ class_id:'', section_id:'', from_date:'', to_date:'' });
  const [data, setData] = useState([]);
  const [avgRate, setAvgRate] = useState(0);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  useEffect(() => { api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {}); }, []);
  useEffect(() => {
    if (filters.class_id) api.get(`/classes/sections/by-class/${filters.class_id}`).then(r => setSections(r.data.data || [])).catch(() => setSections([]));
    else setSections([]);
  }, [filters.class_id]);

  const generate = async () => {
    if (!filters.from_date || !filters.to_date) { toast.error('Please select date range'); return; }
    setLoading(true);
    try {
      const { data: res } = await api.get('/reports/attendance', { params: filters });
      setData(res.data || []); setAvgRate(res.averageRate || 0); setGenerated(true);
    } catch { toast.error('Failed to generate'); } finally { setLoading(false); }
  };

  const getColor = (pct) => pct >= 90 ? 'text-emerald-600 bg-emerald-50' : pct >= 75 ? 'text-amber-600 bg-amber-50' : 'text-rose-600 bg-rose-50';

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('reports.attendanceReport')}</h1>
          <p className="text-slate-500 text-sm mt-1">Attendance summary by class and date range</p>
        </div>
        {generated && <button onClick={() => window.print()} className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-medium transition-colors text-sm no-print"><Printer size={16}/> Print</button>}
      </div>

      <div className="bg-white rounded-2xl shadow-md p-5 no-print">
        <div className="flex flex-wrap gap-4">
          <select value={filters.class_id} onChange={e => setFilters(f => ({ ...f, class_id: e.target.value, section_id: '' }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">All Classes</option>{classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
          </select>
          <select value={filters.section_id} onChange={e => setFilters(f => ({ ...f, section_id: e.target.value }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white" disabled={!filters.class_id}>
            <option value="">All Sections</option>{sections.map(s => <option key={s.id} value={s.id}>{s.section_name}</option>)}
          </select>
          <input type="date" value={filters.from_date} onChange={e => setFilters(f => ({ ...f, from_date: e.target.value }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
          <input type="date" value={filters.to_date} onChange={e => setFilters(f => ({ ...f, to_date: e.target.value }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
          <button onClick={generate} disabled={loading} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-medium transition-colors">{loading ? 'Generating...' : 'Generate'}</button>
        </div>
      </div>

      {generated && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5">
              <p className="text-sm text-indigo-600">Average Attendance Rate</p>
              <p className="text-4xl font-black text-indigo-700 mt-1">{avgRate}%</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <p className="text-sm text-slate-600">Total Students</p>
              <p className="text-4xl font-black text-slate-700 mt-1">{data.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    {['#','Name','Class','Days','Present','Absent','Late','Excused','Rate'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((r, i) => (
                    <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="px-4 py-3 text-slate-500">{i+1}</td>
                      <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{r.student_name}</td>
                      <td className="px-4 py-3 text-slate-600">{r.class_name}</td>
                      <td className="px-4 py-3 text-center font-semibold">{r.total_days}</td>
                      <td className="px-4 py-3 text-center text-emerald-600 font-medium">{r.present}</td>
                      <td className="px-4 py-3 text-center text-rose-600 font-medium">{r.absent}</td>
                      <td className="px-4 py-3 text-center text-amber-600 font-medium">{r.late}</td>
                      <td className="px-4 py-3 text-center text-slate-600">{r.excused}</td>
                      <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getColor(r.percentage)}`}>{r.percentage}%</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
