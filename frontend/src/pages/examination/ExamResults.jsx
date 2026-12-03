import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Plus, Printer, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/helpers';

const gradeColors = { 'A+': 'bg-emerald-100 text-emerald-700', A: 'bg-teal-100 text-teal-700', 'B+': 'bg-cyan-100 text-cyan-700', B: 'bg-blue-100 text-blue-700', 'C+': 'bg-amber-100 text-amber-700', C: 'bg-orange-100 text-orange-700', F: 'bg-rose-100 text-rose-700' };

export default function ExamResults() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/examinations/${id}/results`).then(r => setData(r.data.data)).catch(() => { toast.error('Failed to load results'); navigate('/examinations'); }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;
  if (!data) return null;

  const { exam, subjects, students } = data;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <Link to="/examinations" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{exam.exam_name}</h1>
            <p className="text-slate-500 text-sm mt-0.5">{exam.class_name} · {exam.exam_type} · {formatDate(exam.start_date)}</p>
          </div>
        </div>
        <div className="flex gap-3 no-print">
          <Link to={`/examinations/${id}/results/add`} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors text-sm">
            <Plus size={16}/> {t('examinations.addResults')}
          </Link>
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-medium transition-colors text-sm">
            <Printer size={16}/> {t('common.print')}
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">Rank</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">Student</th>
                {subjects.map(s => (
                  <th key={s.id} className="text-center px-3 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{s.subject_name}</th>
                ))}
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Total</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">%</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Grade</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr><td colSpan={subjects.length+5} className="text-center py-16 text-slate-400">No results entered yet. <Link to={`/examinations/${id}/results/add`} className="text-indigo-600 hover:underline">Add results</Link></td></tr>
              ) : students.map((st) => (
                <tr key={st.id} className={`border-b border-slate-50 hover:bg-slate-50/50 ${st.rank <= 3 ? 'bg-amber-50/30' : ''}`}>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${st.rank === 1 ? 'bg-amber-400 text-white' : st.rank === 2 ? 'bg-slate-300 text-slate-700' : st.rank === 3 ? 'bg-amber-600 text-white' : 'text-slate-500'}`}>
                      {st.rank <= 3 ? <Trophy size={12}/> : st.rank}
                    </span>
                    {st.rank > 3 && <span className="text-slate-500 ml-1">{st.rank}</span>}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{st.name}</td>
                  {subjects.map(s => {
                    const r = st.results[s.id];
                    return <td key={s.id} className="px-3 py-3 text-center text-slate-600">{r ? `${r.marks_obtained}/${r.max_marks}` : '-'}</td>;
                  })}
                  <td className="px-4 py-3 text-center font-bold text-slate-800">{st.total}</td>
                  <td className="px-4 py-3 text-center font-medium text-slate-700">{st.percentage}%</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${gradeColors[st.grade] || 'bg-slate-100 text-slate-700'}`}>{st.grade}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
