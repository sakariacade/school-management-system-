import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Plus, Save, Pencil, Trash2, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function SectionManage() {
  const { t } = useTranslation();
  const { id: classId } = useParams();
  const [className, setClassName] = useState('');
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addForm, setAddForm] = useState({ section_name: '', capacity: 40 });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchSections = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/classes/${classId}/sections`);
      setSections(data.data || []);
      const cRes = await api.get('/classes');
      const cls = (cRes.data.data || []).find(c => c.id === parseInt(classId));
      if (cls) setClassName(cls.class_name);
    } catch { toast.error('Failed to load sections'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchSections(); }, [classId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!addForm.section_name) { toast.error('Section name required'); return; }
    setSubmitting(true);
    try {
      await api.post(`/classes/${classId}/sections`, addForm);
      toast.success('Section added');
      setAddForm({ section_name: '', capacity: 40 });
      fetchSections();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add section'); }
    finally { setSubmitting(false); }
  };

  const handleEdit = async (sid) => {
    try {
      await api.put(`/classes/sections/${sid}`, editForm);
      toast.success('Section updated'); setEditId(null); fetchSections();
    } catch { toast.error('Update failed'); }
  };

  const handleDelete = async () => {
    try { await api.delete(`/classes/sections/${deleteId}`); toast.success('Section deleted'); setDeleteId(null); fetchSections(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/classes" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('classes.manageSections')}</h1>
          <p className="text-slate-500 text-sm mt-0.5">{className}</p>
        </div>
      </div>

      {/* Add Section */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4">{t('classes.addSection')}</h2>
        <form onSubmit={handleAdd} className="flex flex-wrap gap-3">
          <input type="text" value={addForm.section_name} onChange={e => setAddForm(f => ({ ...f, section_name: e.target.value }))}
            placeholder="Section Name (e.g. A)"
            className="flex-1 min-w-36 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
          <input type="number" value={addForm.capacity} onChange={e => setAddForm(f => ({ ...f, capacity: e.target.value }))}
            placeholder="Capacity" min="1"
            className="w-32 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-medium transition-colors text-sm">
            <Plus size={16}/> {t('classes.addSection')}
          </button>
        </form>
      </div>

      {/* Sections Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-700">Sections ({sections.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['#', t('classes.sectionName'), t('classes.capacity'), t('classes.studentCount'), t('common.actions')].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array(3).fill(0).map((_,i) => (
                <tr key={i} className="border-b border-slate-50">{Array(5).fill(0).map((_,j) => (
                  <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-200 rounded animate-pulse w-16"/></td>
                ))}</tr>
              )) : sections.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-slate-400 text-sm">No sections yet</td></tr>
              ) : sections.map((sec, i) => (
                <tr key={sec.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-5 py-3 text-sm text-slate-500">{i+1}</td>
                  <td className="px-5 py-3">
                    {editId === sec.id ? (
                      <input type="text" value={editForm.section_name} onChange={e => setEditForm(f => ({ ...f, section_name: e.target.value }))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm w-28"/>
                    ) : <span className="font-semibold text-slate-700">{sec.section_name}</span>}
                  </td>
                  <td className="px-5 py-3">
                    {editId === sec.id ? (
                      <input type="number" value={editForm.capacity} onChange={e => setEditForm(f => ({ ...f, capacity: e.target.value }))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm w-20"/>
                    ) : <span className="text-sm text-slate-600">{sec.capacity}</span>}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600"><Users size={14} className="text-slate-400"/>{sec.students_count || 0}</div>
                  </td>
                  <td className="px-5 py-3">
                    {editId === sec.id ? (
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => handleEdit(sec.id)} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"><Save size={14}/></button>
                        <button onClick={() => setEditId(null)} className="p-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100"><X size={14}/></button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => { setEditId(sec.id); setEditForm({ section_name: sec.section_name, capacity: sec.capacity }); }}
                          className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"><Pencil size={14}/></button>
                        <button onClick={() => setDeleteId(sec.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 size={14}/></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ConfirmDialog isOpen={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)}
        title="Delete Section" message="Are you sure you want to delete this section?" type="danger"/>
    </div>
  );
}
