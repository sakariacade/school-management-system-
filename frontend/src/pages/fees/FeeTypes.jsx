import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatCurrency } from '../../utils/helpers';

export default function FeeTypes() {
  const { t } = useTranslation();
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', amount: '', description: '' });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTypes = async () => {
    setLoading(true);
    try { const { data } = await api.get('/fee-types'); setTypes(data.data || []); }
    catch { toast.error('Failed to load fee types'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchTypes(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.amount) { toast.error('Name and amount are required'); return; }
    setSubmitting(true);
    try { await api.post('/fee-types', form); toast.success('Fee type added'); setForm({ name: '', amount: '', description: '' }); fetchTypes(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleEdit = async (id) => {
    try { await api.put(`/fee-types/${id}`, editForm); toast.success('Updated'); setEditId(null); fetchTypes(); }
    catch { toast.error('Update failed'); }
  };

  const handleDelete = async () => {
    try { await api.delete(`/fee-types/${deleteId}`); toast.success('Deleted'); setDeleteId(null); fetchTypes(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{t('fees.feeTypes')}</h1>
        <p className="text-slate-500 text-sm mt-1">Manage fee categories and amounts</p>
      </div>

      {/* Add Form */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4">Add New Fee Type</h2>
        <form onSubmit={handleAdd} className="flex flex-wrap gap-3">
          <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Fee Type Name*" className="flex-1 min-w-36 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
          <input type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            placeholder="Amount*" className="w-28 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
          <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Description" className="flex-1 min-w-36 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-medium transition-colors text-sm">
            <Plus size={16}/> Add
          </button>
        </form>
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['#','Name','Amount','Description','Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array(4).fill(0).map((_,i) => (
                <tr key={i} className="border-b border-slate-50">{Array(5).fill(0).map((_,j) => (
                  <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-200 rounded animate-pulse w-20"/></td>
                ))}</tr>
              )) : types.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-slate-400 text-sm">No fee types yet</td></tr>
              ) : types.map((ft, i) => (
                <tr key={ft.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="px-5 py-3 text-sm text-slate-500">{i+1}</td>
                  <td className="px-5 py-3">
                    {editId === ft.id
                      ? <input type="text" value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} className="px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm w-36"/>
                      : <span className="font-semibold text-slate-700">{ft.name}</span>}
                  </td>
                  <td className="px-5 py-3">
                    {editId === ft.id
                      ? <input type="number" value={editForm.amount} onChange={e => setEditForm(f => ({ ...f, amount: e.target.value }))} className="px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm w-24"/>
                      : <span className="text-emerald-600 font-semibold">{formatCurrency(ft.amount)}</span>}
                  </td>
                  <td className="px-5 py-3">
                    {editId === ft.id
                      ? <input type="text" value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} className="px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm w-36"/>
                      : <span className="text-sm text-slate-500">{ft.description || '-'}</span>}
                  </td>
                  <td className="px-5 py-3">
                    {editId === ft.id ? (
                      <div className="flex gap-1.5">
                        <button onClick={() => handleEdit(ft.id)} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"><Save size={14}/></button>
                        <button onClick={() => setEditId(null)} className="p-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100"><X size={14}/></button>
                      </div>
                    ) : (
                      <div className="flex gap-1.5">
                        <button onClick={() => { setEditId(ft.id); setEditForm({ name: ft.name, amount: ft.amount, description: ft.description || '' }); }} className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"><Pencil size={14}/></button>
                        <button onClick={() => setDeleteId(ft.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 size={14}/></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ConfirmDialog isOpen={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} title="Delete Fee Type" message="Are you sure you want to delete this fee type?" type="danger"/>
    </div>
  );
}
