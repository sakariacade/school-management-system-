import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Printer, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const gradeColors = { 'A+':'bg-emerald-100 text-emerald-700','A':'bg-teal-100 text-teal-700','B+':'bg-cyan-100 text-cyan-700','B':'bg-blue-100 text-blue-700','C+':'bg-amber-100 text-amber-700','C':'bg-orange-100 text-orange-700','F':'bg-rose-100 text-rose-700' };

export default function ExamReport() {
  const { t } = useTranslation();
  const [exams, setExams] = useState([]);
  const [filters, setFilters] = useState({ exam_id: '' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/examinations', { params: { limit: 100 } }).then(r => setExams(r.data.data || [])).catch(() => {}); }, []);

  const generate = async () => {
    if (!filters.exam_id) { toast.error('Please select an exam'); return; }
    setLoading(true);
    try {
      const { data: res } = await api.get('/reports/examination', { params: filters });
      setData(res.data);
    } catch { toast.error('Failed to generate'); } finally { setLoading(false); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('reports.examReport')}</h1>
          <p className="text-slate-500 text-sm mt-1">Detailed examination analysis</p>
        </div>
        {data && <button onClick={() => window.print()} className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-medium transition-colors text-sm no-print"><Printer size={16}/> Print</button>}
      </div>

      <div className="bg-white rounded-2xl shadow-md p-5 no-print flex flex-wrap gap-4">
        <select value={filters.exam_id} onChange={e => setFilters({ exam_id: e.target.value })} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">Select Exam</option>
          {exams.map(e => <option key={e.id} value={e.id}>{e.exam_name} — {e.class_name} ({e.exam_type})</option>)}
        </select>
        <button onClick={generate} disabled={loading} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-medium transition-colors">{loading ? 'Generating...' : 'Generate'}</button>
      </div>

      {data && (
        <>
          {/* Exam Info */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-lg font-bold text-slate-800">{data.exam.exam_name}</h2>
            <p className="text-slate-500 text-sm mt-1">{data.exam.class_name} · {data.exam.exam_type}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="bg-indigo-50 rounded-xl p-4 text-center"><p className="text-xs text-indigo-600 uppercase tracking-wide">Students</p><p className="text-2xl font-black text-indigo-700 mt-1">{data.students.length}</p></div>
              <div className="bg-emerald-50 rounded-xl p-4 text-center"><p className="text-xs text-emerald-600 uppercase tracking-wide">Pass Rate</p><p className="text-2xl font-black text-emerald-700 mt-1">{data.students.length > 0 ? Math.round((data.students.filter(s => s.grade !== 'F').length / data.students.length) * 100) : 0}%</p></div>
              <div className="bg-amber-50 rounded-xl p-4 text-center"><p className="text-xs text-amber-600 uppercase tracking-wide">Top Grade</p><p className="text-2xl font-black text-amber-700 mt-1">{data.students[0]?.grade || '-'}</p></div>
              <div className="bg-cyan-50 rounded-xl p-4 text-center"><p className="text-xs text-cyan-600 uppercase tracking-wide">Avg %</p><p className="text-2xl font-black text-cyan-700 mt-1">{data.students.length > 0 ? Math.round(data.students.reduce((s, st) => s + st.percentage, 0) / data.students.length) : 0}%</p></div>
            </div>
          </div>

          {/* Top 5 */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-base font-semibold text-slate-700 mb-4 flex items-center gap-2"><Trophy size={18} className="text-amber-500"/> Top Students</h3>
            <div className="space-y-2">
              {data.students.slice(0, 5).map((s, i) => (
                <div key={s.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-amber-400 text-white' : i === 1 ? 'bg-slate-300 text-slate-700' : i === 2 ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{i+1}</span>
                  <span className="flex-1 font-medium text-slate-800">{s.name}</span>
                  <span className="text-slate-600 text-sm">{s.total} pts</span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${gradeColors[s.grade] || 'bg-slate-100 text-slate-700'}`}>{s.grade}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Grade Distribution */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-base font-semibold text-slate-700 mb-4">Grade Distribution</h3>
            <div className="flex flex-wrap gap-3">
              {Object.entries(data.gradeDistribution || {}).map(([grade, count]) => (
                <div key={grade} className={`px-4 py-3 rounded-xl text-center ${gradeColors[grade] || 'bg-slate-100 text-slate-700'}`}>
                  <p className="text-2xl font-black">{count}</p>
                  <p className="text-xs font-semibold mt-0.5">{grade}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
