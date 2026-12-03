import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/helpers';

const gradeColors = { 'A+':'text-emerald-700','A':'text-teal-700','B+':'text-cyan-700','B':'text-blue-700','C+':'text-amber-700','C':'text-orange-700','F':'text-rose-700' };

export default function ViewResults() {
  const { id: examId, studentId } = useParams();
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/examinations/${examId}/results/${studentId}`).then(r => setData(r.data.data))
      .catch(() => toast.error('Failed to load results')).finally(() => setLoading(false));
  }, [examId, studentId]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;
  if (!data) return null;

  const { exam, student, results, total, max_total, percentage, grade, rank } = data;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between no-print">
        <Link to={`/examinations/${examId}/results`} className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 font-medium"><ChevronLeft size={18}/>{t('common.back')}</Link>
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-medium transition-colors text-sm"><Printer size={16}/>{t('common.print')}</button>
      </div>

      {/* Report Card */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden print:shadow-none print:rounded-none">
        {/* School Header */}
        <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white px-8 py-6 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-black mx-auto mb-3">DA</div>
          <h1 className="text-2xl font-black tracking-wide">DUGSI ACADEMY</h1>
          <p className="text-indigo-200 text-sm mt-1">Mogadishu, Somalia · info@dugsi.edu.so</p>
          <div className="mt-4 inline-block bg-white/20 backdrop-blur rounded-xl px-6 py-2">
            <p className="font-bold text-lg">{t('examinations.reportCard')}</p>
          </div>
        </div>

        <div className="px-8 py-6">
          {/* Exam + Student Info */}
          <div className="grid grid-cols-2 gap-6 mb-6 pb-6 border-b border-slate-100">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Student Information</h3>
              <div className="space-y-1">
                <p className="font-bold text-slate-800 text-lg">{student?.first_name} {student?.last_name}</p>
                <p className="text-sm text-indigo-600 font-mono">{student?.admission_no}</p>
                <p className="text-sm text-slate-500">{exam?.class_name}</p>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Exam Information</h3>
              <div className="space-y-1">
                <p className="font-semibold text-slate-800">{exam?.exam_name}</p>
                <p className="text-sm text-slate-500">{exam?.exam_type}</p>
                <p className="text-sm text-slate-500">{formatDate(exam?.start_date)}</p>
              </div>
            </div>
          </div>

          {/* Results Table */}
          <table className="w-full mb-6">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Subject','Marks Obtained','Max Marks','%','Grade'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results?.map((r, i) => (
                <tr key={i} className="border-b border-slate-50">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">{r.subject_name}</td>
                  <td className="px-4 py-3 text-sm text-center font-bold text-slate-700">{r.marks_obtained}</td>
                  <td className="px-4 py-3 text-sm text-center text-slate-500">{r.max_marks}</td>
                  <td className="px-4 py-3 text-sm text-center text-slate-600">{r.max_marks > 0 ? Math.round((r.marks_obtained/r.max_marks)*100) : 0}%</td>
                  <td className="px-4 py-3 text-sm text-center font-bold"><span className={gradeColors[r.grade] || 'text-slate-600'}>{r.grade}</span></td>
                </tr>
              ))}
              {/* Total Row */}
              <tr className="bg-slate-800 text-white">
                <td className="px-4 py-3 font-bold">Total</td>
                <td className="px-4 py-3 text-center font-black text-lg">{total}</td>
                <td className="px-4 py-3 text-center text-slate-300">{max_total}</td>
                <td className="px-4 py-3 text-center font-bold">{percentage}%</td>
                <td className="px-4 py-3 text-center font-black text-yellow-300">{grade}</td>
              </tr>
            </tbody>
          </table>

          {/* Summary */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl mb-8">
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Overall Grade</p><p className={`text-3xl font-black mt-1 ${gradeColors[grade] || 'text-slate-800'}`}>{grade}</p></div>
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Percentage</p><p className="text-3xl font-black text-slate-800 mt-1">{percentage}%</p></div>
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Class Rank</p><p className="text-3xl font-black text-indigo-600 mt-1">#{rank}</p></div>
          </div>

          {/* Signature */}
          <div className="flex justify-between pt-4 border-t border-slate-100 text-sm text-slate-500">
            <div className="text-center"><div className="h-12 border-b border-slate-300 w-32 mb-1"/><p>Class Teacher</p></div>
            <div className="text-center"><div className="h-12 border-b border-slate-300 w-32 mb-1"/><p>Principal</p></div>
          </div>
          <p className="text-center text-xs text-slate-400 mt-4">Computer generated report card — Dugsi Academy</p>
        </div>
      </div>
    </div>
  );
}
