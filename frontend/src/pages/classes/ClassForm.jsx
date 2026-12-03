import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Save, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function ClassForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [form, setForm] = useState({ class_name: '', numeric_name: '', description: '' });
  const [sections, setSections] = useState([{ section_name: 'A', capacity: 40 }, { section_name: 'B', capacity: 40 }]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      api.get(`/classes`).then(r => {
        const cls = (r.data.data || []).find(c => c.id === parseInt(id));
        if (cls) setForm({ class_name: cls.class_name, numeric_name: cls.numeric_name || '', description: cls.description || '' });
      }).catch(() => toast.error('Failed to load class')).finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.class_name || !form.numeric_name) { toast.error('Class name and numeric name are required'); return; }
    setSubmitting(true);
    try {
      const payload = { ...form, sections: isEdit ? undefined : sections.filter(s => s.section_name.trim()) };
      if (isEdit) { await api.put(`/classes/${id}`, payload); toast.success('Class updated'); }
      else { await api.post('/classes', payload); toast.success('Class created'); }
      navigate('/classes');
    } catch (err) { toast.error(err.response?.data?.message || 'An error occurred'); }
    finally { setSubmitting(false); }
  };

  const addSection = () => setSections(s => [...s, { section_name: '', capacity: 40 }]);
  const removeSection = (i) => setSections(s => s.filter((_, idx) => idx !== i));
  const updateSection = (i, field, val) => setSections(s => s.map((sec, idx) => idx === i ? { ...sec, [field]: val } : sec));

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/classes" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isEdit ? t('classes.editClass') : t('classes.addClass')}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl shadow-md p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('classes.className')} <span className="text-rose-500">*</span></label>
            <input type="text" value={form.class_name} onChange={e => setForm(f => ({ ...f, class_name: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              placeholder="e.g. Grade 1"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('classes.numericName')} <span className="text-rose-500">*</span></label>
            <input type="number" min="1" max="12" value={form.numeric_name} onChange={e => setForm(f => ({ ...f, numeric_name: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              placeholder="1"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.description')}</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none"
              placeholder="Optional description..."/>
          </div>
        </div>

        {!isEdit && (
          <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-700">Initial Sections</h2>
              <button type="button" onClick={addSection} className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                <Plus size={15}/> Add Section
              </button>
            </div>
            <div className="space-y-3">
              {sections.map((sec, i) => (
                <div key={i} className="flex items-center gap-3">
                  <input type="text" value={sec.section_name} onChange={e => updateSection(i, 'section_name', e.target.value)}
                    placeholder="Section Name (e.g. A)"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
                  <input type="number" value={sec.capacity} onChange={e => updateSection(i, 'capacity', e.target.value)}
                    placeholder="Capacity" min="1"
                    className="w-28 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
                  <button type="button" onClick={() => removeSection(i)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"><Trash2 size={16}/></button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-end">
          <Link to="/classes" className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium">{t('common.cancel')}</Link>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
            {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <Save size={16}/>}
            {t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
