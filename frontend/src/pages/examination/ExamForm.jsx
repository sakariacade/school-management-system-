import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function ExamForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [form, setForm] = useState({ exam_name: '', exam_type: '', class_id: '', start_date: '', end_date: '', status: 'Upcoming' });
  const [classes, setClasses] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {});
    if (isEdit) {
      api.get('/examinations').then(r => {
        const ex = (r.data.data || []).find(e => e.id === parseInt(id));
        if (ex) setForm({ exam_name: ex.exam_name, exam_type: ex.exam_type, class_id: ex.class_id, start_date: ex.start_date?.split('T')[0]||'', end_date: ex.end_date?.split('T')[0]||'', status: ex.status });
      }).catch(() => {});
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.exam_name || !form.exam_type || !form.class_id) { toast.error('Please fill required fields'); return; }
    setSubmitting(true);
    try {
      if (isEdit) { await api.put(`/examinations/${id}`, form); toast.success('Exam updated'); }
      else { await api.post('/examinations', form); toast.success('Exam created'); }
      navigate('/examinations');
    } catch (err) { toast.error(err.response?.data?.message || 'An error occurred'); }
    finally { setSubmitting(false); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inp = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm';

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/examinations" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
        <h1 className="text-2xl font-bold text-slate-800">{isEdit ? t('examinations.editExam') : t('examinations.addExam')}</h1>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-2xl shadow-md p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('examinations.examName')} <span className="text-rose-500">*</span></label>
            <input type="text" value={form.exam_name} onChange={e => set('exam_name', e.target.value)} className={inp} placeholder="e.g. First Term Final Exam"/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('examinations.examType')} <span className="text-rose-500">*</span></label>
              <select value={form.exam_type} onChange={e => set('exam_type', e.target.value)} className={inp}>
                <option value="">Select Type</option>
                {['Monthly','Mid-Term','Final','Quiz'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Class <span className="text-rose-500">*</span></label>
              <select value={form.class_id} onChange={e => set('class_id', e.target.value)} className={inp}>
                <option value="">{t('common.selectClass')}</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('examinations.startDate')} <span className="text-rose-500">*</span></label>
              <input type="date" value={form.start_date} onChange={e => set('start_date', e.target.value)} className={inp}/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('examinations.endDate')}</label>
              <input type="date" value={form.end_date} onChange={e => set('end_date', e.target.value)} className={inp}/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.status')}</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className={inp}>
                {['Upcoming','Ongoing','Completed'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-6">
          <Link to="/examinations" className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium">{t('common.cancel')}</Link>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
            {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <Save size={16}/>}
            {t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
