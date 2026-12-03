import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Save, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function ParentForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [form, setForm] = useState({ first_name: '', last_name: '', relation: 'Father', phone: '', email: '', address: '', occupation: '', create_account: false });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      api.get(`/parents/${id}`).then(r => {
        const p = r.data.data;
        setForm({ first_name: p.first_name||'', last_name: p.last_name||'', relation: p.relation||'Father', phone: p.phone||'', email: p.email||'', address: p.address||'', occupation: p.occupation||'', create_account: false });
      }).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const validate = () => {
    const e = {};
    if (!form.first_name) e.first_name = 'Required';
    if (!form.last_name) e.last_name = 'Required';
    if (!form.phone) e.phone = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isEdit) { await api.put(`/parents/${id}`, form); toast.success('Parent updated'); }
      else { await api.post('/parents', form); toast.success('Parent added'); }
      navigate('/parents');
    } catch (err) { toast.error(err.response?.data?.message || 'An error occurred'); }
    finally { setSubmitting(false); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inp = (field) => `w-full px-4 py-2.5 rounded-xl border ${errors[field] ? 'border-rose-400' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm`;

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/parents" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
        <h1 className="text-2xl font-bold text-slate-800">{isEdit ? t('parents.editParent') : t('parents.addParent')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl shadow-md p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.firstName')} <span className="text-rose-500">*</span></label>
              <input type="text" value={form.first_name} onChange={e => set('first_name', e.target.value)} className={inp('first_name')} placeholder="First name"/>
              {errors.first_name && <p className="text-rose-500 text-xs mt-1">{errors.first_name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.lastName')} <span className="text-rose-500">*</span></label>
              <input type="text" value={form.last_name} onChange={e => set('last_name', e.target.value)} className={inp('last_name')} placeholder="Last name"/>
              {errors.last_name && <p className="text-rose-500 text-xs mt-1">{errors.last_name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('parents.relation')} <span className="text-rose-500">*</span></label>
              <select value={form.relation} onChange={e => set('relation', e.target.value)} className={inp('relation')}>
                <option value="Father">{t('parents.father')}</option>
                <option value="Mother">{t('parents.mother')}</option>
                <option value="Guardian">{t('parents.guardian')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.phone')} <span className="text-rose-500">*</span></label>
              <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} className={inp('phone')} placeholder="+252 61 234 5678"/>
              {errors.phone && <p className="text-rose-500 text-xs mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.email')}</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={inp('email')} placeholder="parent@email.com"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('parents.occupation')}</label>
              <input type="text" value={form.occupation} onChange={e => set('occupation', e.target.value)} className={inp('occupation')} placeholder="e.g. Engineer"/>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.address')}</label>
              <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={2} className={inp('address') + ' resize-none'} placeholder="Enter address..."/>
            </div>
          </div>
        </div>

        {!isEdit && (
          <div className="bg-white rounded-2xl shadow-md p-6">
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" checked={form.create_account} onChange={e => set('create_account', e.target.checked)} className="mt-0.5 w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"/>
              <div>
                <p className="font-medium text-slate-700">{t('parents.createAccount')}</p>
                <p className="text-sm text-slate-500 mt-0.5">Creates a login account so this parent can access the parent portal to view their children's progress</p>
              </div>
            </label>
            {form.create_account && (
              <div className="mt-4 bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-start gap-3">
                <Info size={16} className="text-indigo-500 mt-0.5 flex-shrink-0"/>
                <p className="text-sm text-indigo-700">Username: <strong>{form.first_name.toLowerCase() || 'firstname'}.{form.last_name.toLowerCase() || 'lastname'}</strong> · Default password: <strong>parent123</strong></p>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 justify-end">
          <Link to="/parents" className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium">{t('common.cancel')}</Link>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
            {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <Save size={16}/>}
            {t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
