import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, XCircle, Clock, AlertCircle, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const statuses = [
  { value: 'Present', icon: <CheckCircle2 size={16}/>, color: 'text-emerald-600 bg-emerald-50 border-emerald-300' },
  { value: 'Absent', icon: <XCircle size={16}/>, color: 'text-rose-600 bg-rose-50 border-rose-300' },
  { value: 'Late', icon: <Clock size={16}/>, color: 'text-amber-600 bg-amber-50 border-amber-300' },
  { value: 'Excused', icon: <AlertCircle size={16}/>, color: 'text-slate-600 bg-slate-50 border-slate-300' },
];

export default function TakeAttendance() {
  const { t } = useTranslation();
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [filters, setFilters] = useState({ class_id: '', section_id: '', date: new Date().toISOString().split('T')[0] });
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => { api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {}); }, []);
  useEffect(() => {
    if (filters.class_id) {
      api.get(`/classes/sections/by-class/${filters.class_id}`).then(r => setSections(r.data.data || [])).catch(() => setSections([]));
    } else setSections([]);
  }, [filters.class_id]);

  const loadStudents = async () => {
    if (!filters.class_id) { toast.error('Please select a class'); return; }
    setLoading(true);
    try {
      const { data } = await api.get('/attendance', { params: filters });
      const records = data.data || [];
      setStudents(records);
      const initAtt = {};
      records.forEach(r => {
        initAtt[r.student_id] = { status: r.status || 'Present', remarks: r.remarks || '' };
      });
      setAttendance(initAtt);
      setLoaded(true);
    } catch { toast.error('Failed to load students'); } finally { setLoading(false); }
  };

  const markAllPresent = () => {
    const updated = {};
    students.forEach(s => { updated[s.student_id] = { status: 'Present', remarks: attendance[s.student_id]?.remarks || '' }; });
    setAttendance(updated);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const records = students.map(s => ({
        student_id: s.student_id,
        status: attendance[s.student_id]?.status || 'Present',
        remarks: attendance[s.student_id]?.remarks || ''
      }));
      await api.post('/attendance', { ...filters, records });
      toast.success(t('attendance.saveAttendance') + ' - Saved!');
    } catch { toast.error('Failed to save attendance'); } finally { setSubmitting(false); }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{t('attendance.takeAttendance')}</h1>
        <p className="text-slate-500 text-sm mt-1">Mark student attendance for a class</p>
      </div>

      {/* Selection */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-wrap gap-4">
          <select value={filters.class_id} onChange={e => setFilters(f => ({ ...f, class_id: e.target.value, section_id: '' }))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white flex-1 min-w-36">
            <option value="">{t('common.selectClass')}</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
          </select>
          <select value={filters.section_id} onChange={e => setFilters(f => ({ ...f, section_id: e.target.value }))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white flex-1 min-w-36" disabled={!filters.class_id}>
            <option value="">All Sections</option>
            {sections.map(s => <option key={s.id} value={s.id}>{s.section_name}</option>)}
          </select>
          <input type="date" value={filters.date} onChange={e => setFilters(f => ({ ...f, date: e.target.value }))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
          <button onClick={loadStudents} disabled={loading} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-medium transition-colors">
            {loading ? 'Loading...' : 'Load Students'}
          </button>
        </div>
      </div>

      {/* Attendance Table */}
      {loaded && (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-base font-semibold text-slate-700">{students.length} Students</h2>
            <div className="flex gap-3">
              <button onClick={markAllPresent} className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5">
                <CheckCircle2 size={15}/> {t('attendance.markAll')}
              </button>
              <button onClick={handleSubmit} disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
                {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <Save size={15}/>}
                {t('attendance.saveAttendance')}
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['#','Admission No','Student Name','Status','Remarks'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => {
                  const att = attendance[s.student_id] || { status: 'Present', remarks: '' };
                  return (
                    <tr key={s.student_id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-3 text-sm text-slate-500">{i+1}</td>
                      <td className="px-5 py-3 text-sm font-mono text-indigo-600">{s.admission_no}</td>
                      <td className="px-5 py-3 text-sm font-medium text-slate-800">{s.first_name} {s.last_name}</td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1.5 flex-wrap">
                          {statuses.map(st => (
                            <label key={st.value} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border cursor-pointer text-xs font-medium transition-all ${att.status === st.value ? st.color + ' font-semibold' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                              <input type="radio" name={`att-${s.student_id}`} value={st.value} checked={att.status === st.value}
                                onChange={() => setAttendance(prev => ({ ...prev, [s.student_id]: { ...prev[s.student_id], status: st.value } }))}
                                className="sr-only"/>
                              {st.icon} {st.value}
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <input type="text" value={att.remarks} placeholder="Remarks..."
                          onChange={e => setAttendance(prev => ({ ...prev, [s.student_id]: { ...prev[s.student_id], remarks: e.target.value } }))}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-slate-100 flex justify-end">
            <button onClick={handleSubmit} disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
              {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <Save size={16}/>}
              {t('attendance.saveAttendance')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
