import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Save, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function TeacherForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [form, setForm] = useState({
    first_name:'', last_name:'', gender:'', dob:'', qualification:'',
    experience:'', phone:'', email:'', address:'', salary:'', join_date:'', employee_id:''
  });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      api.get(`/teachers/${id}`).then(r => {
        const tc = r.data.data;
        setForm({
          first_name: tc.first_name||'', last_name: tc.last_name||'', gender: tc.gender||'',
          dob: tc.dob ? tc.dob.split('T')[0] : '', qualification: tc.qualification||'',
          experience: tc.experience||'', phone: tc.phone||'', email: tc.email||'',
          address: tc.address||'', salary: tc.salary||'',
          join_date: tc.join_date ? tc.join_date.split('T')[0] : '', employee_id: tc.employee_id||''
        });
      }).catch(() => toast.error('Failed to load teacher')).finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const validate = () => {
    const e = {};
    if (!form.first_name) e.first_name = 'Required';
    if (!form.last_name) e.last_name = 'Required';
    if (!form.gender) e.gender = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isEdit) { await api.put(`/teachers/${id}`, form); toast.success('Teacher updated'); }
      else { await api.post('/teachers', form); toast.success('Teacher added successfully'); }
      navigate('/teachers');
    } catch (err) { toast.error(err.response?.data?.message || 'An error occurred'); }
    finally { setSubmitting(false); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inp = (field) => `w-full px-4 py-2.5 rounded-xl border ${errors[field] ? 'border-rose-400' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all`;

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/teachers" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isEdit ? t('teachers.editTeacher') : t('teachers.addTeacher')}</h1>
          <p className="text-slate-500 text-sm mt-0.5">{isEdit ? 'Update teacher information' : 'Add a new teacher to the system'}</p>
        </div>
      </div>

      {!isEdit && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-start gap-3">
          <Info size={18} className="text-indigo-500 mt-0.5 flex-shrink-0"/>
          <p className="text-sm text-indigo-700">A login account will be automatically created for this teacher. Username will be <strong>firstname.lastname</strong> and default password: <strong>teacher123</strong></p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-base font-semibold text-slate-700 mb-4 pb-3 border-b border-slate-100">{t('teachers.personalInfo')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.gender')} <span className="text-rose-500">*</span></label>
              <select value={form.gender} onChange={e => set('gender', e.target.value)} className={inp('gender')}>
                <option value="">Select Gender</option>
                <option value="Male">{t('common.male')}</option>
                <option value="Female">{t('common.female')}</option>
              </select>
              {errors.gender && <p className="text-rose-500 text-xs mt-1">{errors.gender}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Date of Birth</label>
              <input type="date" value={form.dob} onChange={e => set('dob', e.target.value)} className={inp('dob')}/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.phone')}</label>
              <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} className={inp('phone')} placeholder="+252 61 234 5678"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.email')}</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={inp('email')} placeholder="teacher@school.edu"/>
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.address')}</label>
              <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={2} className={inp('address')} placeholder="Enter address..."/>
            </div>
          </div>
        </div>

        {/* Professional */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-base font-semibold text-slate-700 mb-4 pb-3 border-b border-slate-100">{t('teachers.professionalInfo')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {isEdit && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Employee ID</label>
                <input type="text" value={form.employee_id} readOnly className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm"/>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('teachers.qualification')}</label>
              <input type="text" value={form.qualification} onChange={e => set('qualification', e.target.value)} className={inp('qualification')} placeholder="e.g. B.Ed, M.Ed"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('teachers.experience')}</label>
              <input type="number" min="0" value={form.experience} onChange={e => set('experience', e.target.value)} className={inp('experience')} placeholder="Years"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('teachers.salary')}</label>
              <input type="number" min="0" step="0.01" value={form.salary} onChange={e => set('salary', e.target.value)} className={inp('salary')} placeholder="0.00"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('teachers.joinDate')}</label>
              <input type="date" value={form.join_date} onChange={e => set('join_date', e.target.value)} className={inp('join_date')}/>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Link to="/teachers" className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition-colors">{t('common.cancel')}</Link>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
            {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <Save size={16}/>}
            {t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
