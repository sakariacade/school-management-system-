import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/helpers';

export default function StudentReport() {
  const { t } = useTranslation();
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [filters, setFilters] = useState({ class_id: '', section_id: '', status: '', gender: '' });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  useEffect(() => { api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {}); }, []);
  useEffect(() => {
    if (filters.class_id) api.get(`/classes/sections/by-class/${filters.class_id}`).then(r => setSections(r.data.data || [])).catch(() => setSections([]));
    else setSections([]);
  }, [filters.class_id]);

  const generate = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/reports/students', { params: filters });
      setData(res.data || []); setGenerated(true);
    } catch { toast.error('Failed to generate report'); } finally { setLoading(false); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('reports.studentReport')}</h1>
          <p className="text-slate-500 text-sm mt-1">Generate a filtered student list</p>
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
          <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">All Status</option>{['Active','Inactive','Graduated','Transferred'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filters.gender} onChange={e => setFilters(f => ({ ...f, gender: e.target.value }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">All Genders</option><option value="Male">Male</option><option value="Female">Female</option>
          </select>
          <button onClick={generate} disabled={loading} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-medium transition-colors">{loading ? 'Generating...' : 'Generate'}</button>
        </div>
      </div>

      {generated && (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 print-header">
            <p className="text-xs text-slate-500 uppercase tracking-wide print:block hidden">DUGSI ACADEMY — Student Report</p>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-700">Students ({data.length})</h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['#','Admission No','Name','Class','Section','Gender','DOB','Phone',t('common.status')].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? <tr><td colSpan={9} className="text-center py-10 text-slate-400 text-sm">No students found</td></tr>
                : data.map((s, i) => (
                  <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="px-4 py-3 text-slate-500">{i+1}</td>
                    <td className="px-4 py-3 font-mono text-indigo-600">{s.admission_no}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{s.first_name} {s.last_name}</td>
                    <td className="px-4 py-3 text-slate-600">{s.class_name}</td>
                    <td className="px-4 py-3 text-slate-600">{s.section_name||'-'}</td>
                    <td className="px-4 py-3 text-slate-600">{s.gender}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{s.dob ? formatDate(s.dob) : '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{s.phone||'-'}</td>
                    <td className="px-4 py-3"><StatusBadge status={s.status}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
