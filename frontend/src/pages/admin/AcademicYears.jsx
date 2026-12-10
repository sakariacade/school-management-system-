import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarRange, Plus, CheckCircle2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/helpers';

export default function AcademicYears() {
  const { i18n } = useTranslation();
  const isSo = i18n.language?.startsWith('so');
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', start_date: '', end_date: '', description: '', is_current: false });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/academic-years');
      setYears(data.data || []);
    } catch {
      toast.error('Failed to load academic years');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.start_date || !form.end_date) {
      toast.error('Name, start date and end date are required');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/academic-years', form);
      toast.success('Academic year created');
      setForm({ name: '', start_date: '', end_date: '', description: '', is_current: false });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add academic year');
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivate = async (id) => {
    try {
      await api.put(`/academic-years/${id}/activate`);
      toast.success(isSo ? 'Sanad dugsiyeedka waa la hawlgeliyay!' : 'Active academic year updated');
      load();
    } catch {
      toast.error('Activation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/academic-years/${id}`);
      toast.success('Deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete active year');
    }
  };

  const inp = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{isSo ? 'Maamulka Sanad Dugsiyeedka (Academic Years)' : 'Academic Year Management'}</h1>
        <p className="text-slate-500 text-sm mt-1">
          {isSo ? 'Abuur oo maamul sanadaha waxbarashada iyo kan hadda furan' : 'Create academic sessions and switch the active school year'}
        </p>
      </div>

      {/* Add Form */}
      <form onSubmit={handleAdd} className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6 space-y-4">
        <h2 className="font-bold text-slate-800 flex items-center gap-2"><Plus size={18} className="text-indigo-600" /> {isSo ? 'Ku dar Sanad Dugsiyeed Cusub' : 'Add Academic Year'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. 2027-2028" className={inp} />
          <input type="date" value={form.start_date} onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))} className={inp} />
          <input type="date" value={form.end_date} onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))} className={inp} />
          <input type="text" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Description" className={inp} />
        </div>
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" checked={form.is_current} onChange={(e) => setForm((f) => ({ ...f, is_current: e.target.checked }))} className="rounded text-indigo-600" />
            <span>{isSo ? 'Ka dhig sanadka hadda socda' : 'Set as current active year'}</span>
          </label>
          <button type="submit" disabled={submitting} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm">
            {submitting ? 'Adding...' : 'Add Year'}
          </button>
        </div>
      </form>

      {/* Years Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-3 py-12 text-center text-slate-400">Loading...</div>
        ) : (
          years.map((y) => (
            <div key={y.id} className={`bg-white rounded-2xl p-6 border-2 transition-all ${y.is_current ? 'border-emerald-500 shadow-md' : 'border-slate-200/70 shadow-sm'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2.5 rounded-xl ${y.is_current ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'}`}>
                    <CalendarRange size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">{y.name}</h3>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${y.is_current ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {y.is_current ? 'Current Active' : y.status || 'Archived'}
                    </span>
                  </div>
                </div>
                {!y.is_current && (
                  <button onClick={() => handleDelete(y.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500 mb-2">{formatDate(y.start_date)} — {formatDate(y.end_date)}</p>
              {y.description && <p className="text-sm text-slate-600 mb-4">{y.description}</p>}
              {!y.is_current ? (
                <button onClick={() => handleActivate(y.id)} className="w-full inline-flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold py-2 rounded-xl text-sm transition-colors">
                  <CheckCircle2 size={15} /> {isSo ? 'Hawlgeli Sanadkan' : 'Set as Current'}
                </button>
              ) : (
                <div className="w-full text-center text-xs font-semibold text-emerald-600 py-2 bg-emerald-50 rounded-xl">
                  ✓ {isSo ? 'Hadda Shaqaynaya' : 'Currently Active'}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
