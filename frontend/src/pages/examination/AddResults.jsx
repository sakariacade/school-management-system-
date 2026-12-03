import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function AddResults() {
  const { t } = useTranslation();
  const { id: examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/examinations/${examId}/results`).then(r => {
      const d = r.data.data;
      setExam(d.exam); setSubjects(d.subjects || []); setStudents(d.students || []);
    }).catch(() => { toast.error('Failed to load'); navigate('/examinations'); }).finally(() => setLoading(false));
  }, [examId]);

  useEffect(() => {
    if (selectedSubject && students.length > 0) {
      const initMarks = {};
      students.forEach(s => {
        const r = s.results[selectedSubject];
        initMarks[s.id] = { marks_obtained: r ? r.marks_obtained : '', max_marks: r ? r.max_marks : 100 };
      });
      setMarks(initMarks);
    }
  }, [selectedSubject, students]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSubject) { toast.error('Select a subject'); return; }
    setSubmitting(true);
    try {
      const results = students.map(s => ({ student_id: s.id, marks_obtained: parseFloat(marks[s.id]?.marks_obtained) || 0, max_marks: parseFloat(marks[s.id]?.max_marks) || 100 }));
      await api.post(`/examinations/${examId}/results`, { subject_id: selectedSubject, results });
      toast.success('Results saved successfully');
      navigate(`/examinations/${examId}/results`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to={`/examinations/${examId}/results`} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('examinations.addResults')}</h1>
          <p className="text-slate-500 text-sm mt-0.5">{exam?.exam_name} · {exam?.class_name}</p>
        </div>
      </div>

      {/* Subject Select */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <label className="block text-sm font-medium text-slate-700 mb-2">{t('examinations.selectSubject')}</label>
        <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}
          className="w-full md:w-80 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">-- Select Subject --</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.subject_name} ({s.subject_code})</option>)}
        </select>
      </div>

      {selectedSubject && (
        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-700">{subjects.find(s => s.id == selectedSubject)?.subject_name} - Marks Entry</h2>
              <span className="text-sm text-slate-500">{students.length} students</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    {['#','Student Name',t('examinations.marksObtained'),t('examinations.maxMarks')].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="px-5 py-3 text-sm text-slate-500">{i+1}</td>
                      <td className="px-5 py-3 text-sm font-medium text-slate-800">{s.name}</td>
                      <td className="px-5 py-3">
                        <input type="number" min="0" max={marks[s.id]?.max_marks || 100} step="0.5"
                          value={marks[s.id]?.marks_obtained || ''} placeholder="0"
                          onChange={e => setMarks(prev => ({ ...prev, [s.id]: { ...prev[s.id], marks_obtained: e.target.value } }))}
                          className="w-24 px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-center"/>
                      </td>
                      <td className="px-5 py-3">
                        <input type="number" min="1" value={marks[s.id]?.max_marks || 100}
                          onChange={e => setMarks(prev => ({ ...prev, [s.id]: { ...prev[s.id], max_marks: e.target.value } }))}
                          className="w-24 px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-center"/>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end">
              <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
                {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <Save size={16}/>}
                Save Results
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
