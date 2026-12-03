import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const bloodGroups = ['A+','A-','B+','B-','O+','O-','AB+','AB-'];
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export default function StudentForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [form, setForm] = useState({
    first_name: '', last_name: '', dob: '', gender: '', blood_group: '',
    class_id: '', section_id: '', parent_id: '', email: '', phone: '',
    address: '', admission_date: new Date().toISOString().split('T')[0], admission_no: ''
  });
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const [cRes, pRes] = await Promise.all([api.get('/classes'), api.get('/parents', { params: { limit: 200 } })]);
        setClasses(cRes.data.data || []);
        setParents(pRes.data.data || []);
        if (isEdit) {
          const { data } = await api.get(`/students/${id}`);
          const s = data.data;
          setForm({
            first_name: s.first_name || '', last_name: s.last_name || '',
            dob: s.dob ? s.dob.split('T')[0] : '', gender: s.gender || '',
            blood_group: s.blood_group || '', class_id: s.class_id || '',
            section_id: s.section_id || '', parent_id: s.parent_id || '',
            email: s.email || '', phone: s.phone || '', address: s.address || '',
            admission_date: s.admission_date ? s.admission_date.split('T')[0] : '',
            admission_no: s.admission_no || ''
          });
          if (s.class_id) {
            const sRes = await api.get(`/classes/sections/by-class/${s.class_id}`);
            setSections(sRes.data.data || []);
          }
        }
      } catch { toast.error('Failed to load data'); }
      finally { setLoading(false); }
    };
    init();
  }, [id, isEdit]);

  useEffect(() => {
    if (form.class_id) {
      api.get(`/classes/sections/by-class/${form.class_id}`).then(r => setSections(r.data.data || [])).catch(() => setSections([]));
    } else setSections([]);
  }, [form.class_id]);

  const validate = () => {
    const e = {};
    if (!form.first_name) e.first_name = 'Required';
    if (!form.last_name) e.last_name = 'Required';
    if (!form.gender) e.gender = 'Required';
    if (!form.class_id) e.class_id = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/students/${id}`, form);
        toast.success('Student updated successfully');
      } else {
        await api.post('/students', form);
        toast.success('Student added successfully');
      }
      navigate('/students');
    } catch (err) {
      toast.error(err.response?.data?.message || 'An error occurred');
    } finally { setSubmitting(false); }
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const inputClass = (field) => `w-full px-4 py-2.5 rounded-xl border ${errors[field] ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-200 focus:ring-indigo-500'} focus:ring-2 focus:border-transparent outline-none text-sm transition-all`;

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600" /></div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/students" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20} /></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isEdit ? t('students.editStudent') : t('students.addStudent')}</h1>
          <p className="text-slate-500 text-sm mt-0.5">{isEdit ? 'Update student information' : 'Add a new student to the system'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-base font-semibold text-slate-700 mb-4 pb-3 border-b border-slate-100">{t('students.personalInfo')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.firstName')} <span className="text-rose-500">*</span></label>
              <input type="text" value={form.first_name} onChange={e => set('first_name', e.target.value)} className={inputClass('first_name')} placeholder="Enter first name" />
              {errors.first_name && <p className="text-rose-500 text-xs mt-1">{errors.first_name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.lastName')} <span className="text-rose-500">*</span></label>
              <input type="text" value={form.last_name} onChange={e => set('last_name', e.target.value)} className={inputClass('last_name')} placeholder="Enter last name" />
              {errors.last_name && <p className="text-rose-500 text-xs mt-1">{errors.last_name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Date of Birth</label>
              <input type="date" value={form.dob} onChange={e => set('dob', e.target.value)} className={inputClass('dob')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.gender')} <span className="text-rose-500">*</span></label>
              <select value={form.gender} onChange={e => set('gender', e.target.value)} className={inputClass('gender')}>
                <option value="">Select Gender</option>
                <option value="Male">{t('common.male')}</option>
                <option value="Female">{t('common.female')}</option>
              </select>
              {errors.gender && <p className="text-rose-500 text-xs mt-1">{errors.gender}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('students.bloodGroup')}</label>
              <select value={form.blood_group} onChange={e => set('blood_group', e.target.value)} className={inputClass('blood_group')}>
                <option value="">Select Blood Group</option>
                {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Academic Information */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-base font-semibold text-slate-700 mb-4 pb-3 border-b border-slate-100">{t('students.academicInfo')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {isEdit && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('students.admissionNo')}</label>
                <input type="text" value={form.admission_no} readOnly className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm" />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('students.class')} <span className="text-rose-500">*</span></label>
              <select value={form.class_id} onChange={e => { set('class_id', e.target.value); set('section_id', ''); }} className={inputClass('class_id')}>
                <option value="">{t('common.selectClass')}</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
              </select>
              {errors.class_id && <p className="text-rose-500 text-xs mt-1">{errors.class_id}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('students.section')}</label>
              <select value={form.section_id} onChange={e => set('section_id', e.target.value)} className={inputClass('section_id')} disabled={!form.class_id}>
                <option value="">{t('common.selectSection')}</option>
                {sections.map(s => <option key={s.id} value={s.id}>{s.section_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('students.admissionDate')}</label>
              <input type="date" value={form.admission_date} onChange={e => set('admission_date', e.target.value)} className={inputClass('admission_date')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('parents.title')}</label>
              <select value={form.parent_id} onChange={e => set('parent_id', e.target.value)} className={inputClass('parent_id')}>
                <option value="">Select Parent</option>
                {parents.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name} ({p.relation})</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-base font-semibold text-slate-700 mb-4 pb-3 border-b border-slate-100">Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.email')}</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={inputClass('email')} placeholder="student@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.phone')}</label>
              <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} className={inputClass('phone')} placeholder="+252 61 234 5678" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.address')}</label>
              <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={3} className={inputClass('address')} placeholder="Enter address..." />
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Link to="/students" className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition-colors">{t('common.cancel')}</Link>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
            {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" /> : <Save size={16} />}
            {t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
