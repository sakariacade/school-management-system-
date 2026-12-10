import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Settings, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function SchoolSettings() {
  const { i18n } = useTranslation();
  const isSo = i18n.language?.startsWith('so');
  const [form, setForm] = useState({
    school_name: 'Dugsi Academy',
    school_motto: '',
    phone: '',
    email: '',
    address: '',
    currency: 'USD',
    currency_symbol: '$',
    logo_text: 'DA',
    attendance_pass_rate: 75,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/settings')
      .then((r) => { if (r.data?.data) setForm((f) => ({ ...f, ...r.data.data })); })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', form);
      toast.success(isSo ? 'Dejinta waa la kaydiyay!' : 'School settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm';

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600" /></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{isSo ? 'Dejinta Iskuulka (School Settings)' : 'School Settings'}</h1>
        <p className="text-slate-500 text-sm mt-1">
          {isSo ? 'Maamul magaca iskuulka, cinwaanka, lacagta, iyo heerka xaadirinta' : 'Configure school identity, contact details, currency, and grading/attendance rules'}
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white font-extrabold flex items-center justify-center text-lg">
            {form.logo_text || 'DA'}
          </div>
          <div>
            <h2 className="font-bold text-slate-800">{form.school_name}</h2>
            <p className="text-xs text-slate-500">{form.school_motto}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">School Name</label>
            <input type="text" value={form.school_name} onChange={(e) => set('school_name', e.target.value)} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">School Motto</label>
            <input type="text" value={form.school_motto} onChange={(e) => set('school_motto', e.target.value)} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
            <input type="text" value={form.phone} onChange={(e) => set('phone', e.target.value)} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inp} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Address</label>
            <input type="text" value={form.address} onChange={(e) => set('address', e.target.value)} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Currency</label>
            <select value={form.currency} onChange={(e) => set('currency', e.target.value)} className={inp + ' bg-white'}>
              <option value="USD">USD ($)</option>
              <option value="SOS">SOS (Sh.So)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Logo Initials (2-3 chars)</label>
            <input type="text" maxLength={4} value={form.logo_text} onChange={(e) => set('logo_text', e.target.value.toUpperCase())} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Minimum Attendance Pass Rate (%)</label>
            <input type="number" min="1" max="100" value={form.attendance_pass_rate} onChange={(e) => set('attendance_pass_rate', Number(e.target.value))} className={inp} />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-semibold transition-colors">
            <Save size={16} />
            {saving ? 'Saving...' : isSo ? 'Kaydi Dejinta' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
