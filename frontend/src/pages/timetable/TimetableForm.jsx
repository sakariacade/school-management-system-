import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export default function TimetableForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [form, setForm] = useState({ class_id:'', section_id:'', subject_id:'', teacher_id:'', day:'Monday', start_time:'', end_time:'', room:'' });
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {});
    api.get('/teachers', { params: { limit: 200 } }).then(r => setTeachers(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (form.class_id) {
      api.get(`/classes/sections/by-class/${form.class_id}`).then(r => setSections(r.data.data || [])).catch(() => setSections([]));
      // Load subjects for this class (you may need an endpoint or use the examinations endpoint)
      setSections([]);
      api.get(`/classes/sections/by-class/${form.class_id}`).then(r => setSections(r.data.data || [])).catch(() => {});
    }
  }, [form.class_id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.class_id || !form.subject_id || !form.teacher_id || !form.day || !form.start_time || !form.end_time) {
      toast.error('Please fill all required fields'); return;
    }
    setSubmitting(true);
    try {
      if (isEdit) { await api.put(`/timetable/${id}`, form); toast.success('Entry updated'); }
      else { await api.post('/timetable', form); toast.success('Entry added'); }
      navigate('/timetable');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed — check for schedule conflicts'); }
    finally { setSubmitting(false); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inp = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm';

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/timetable" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
        <h1 className="text-2xl font-bold text-slate-800">{isEdit ? t('timetable.editEntry') : t('timetable.addEntry')}</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-2xl shadow-md p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Class <span className="text-rose-500">*</span></label>
              <select value={form.class_id} onChange={e => { set('class_id', e.target.value); set('section_id',''); set('subject_id',''); }} className={inp}>
                <option value="">{t('common.selectClass')}</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Section</label>
              <select value={form.section_id} onChange={e => set('section_id', e.target.value)} className={inp} disabled={!form.class_id}>
                <option value="">All Sections</option>
                {sections.map(s => <option key={s.id} value={s.id}>{s.section_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('timetable.subject')} <span className="text-rose-500">*</span></label>
              <input type="text" value={form.subject_id} onChange={e => set('subject_id', e.target.value)} className={inp} placeholder="Subject ID (e.g. 1)"/>
              <p className="text-xs text-slate-400 mt-1">Enter subject ID from the database</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('timetable.teacher')} <span className="text-rose-500">*</span></label>
              <select value={form.teacher_id} onChange={e => set('teacher_id', e.target.value)} className={inp}>
                <option value="">Select Teacher</option>
                {teachers.map(tc => <option key={tc.id} value={tc.id}>{tc.first_name} {tc.last_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('timetable.day')} <span className="text-rose-500">*</span></label>
              <select value={form.day} onChange={e => set('day', e.target.value)} className={inp}>
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('timetable.room')}</label>
              <input type="text" value={form.room} onChange={e => set('room', e.target.value)} className={inp} placeholder="e.g. 101"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('timetable.startTime')} <span className="text-rose-500">*</span></label>
              <input type="time" value={form.start_time} onChange={e => set('start_time', e.target.value)} className={inp}/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('timetable.endTime')} <span className="text-rose-500">*</span></label>
              <input type="time" value={form.end_time} onChange={e => set('end_time', e.target.value)} className={inp}/>
            </div>
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-6">
          <Link to="/timetable" className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium">{t('common.cancel')}</Link>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
            {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <Save size={16}/>}
            {t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
