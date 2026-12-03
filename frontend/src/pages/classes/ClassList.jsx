import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { School, Plus, Settings, Pencil, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const accentColors = [
  'border-indigo-500 bg-indigo-50','border-emerald-500 bg-emerald-50','border-amber-500 bg-amber-50',
  'border-rose-500 bg-rose-50','border-cyan-500 bg-cyan-50','border-violet-500 bg-violet-50'
];
const iconColors = ['text-indigo-600','text-emerald-600','text-amber-600','text-rose-600','text-cyan-600','text-violet-600'];

export default function ClassList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/classes');
      setClasses(data.data || []);
    } catch { toast.error('Failed to load classes'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchClasses(); }, []);

  const handleDelete = async () => {
    try { await api.delete(`/classes/${deleteId}`); toast.success('Class deleted'); setDeleteId(null); fetchClasses(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('classes.title')}</h1>
          <p className="text-slate-500 text-sm mt-1">{classes.length} classes configured</p>
        </div>
        <Link to="/classes/add" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
          <Plus size={18}/> {t('classes.addClass')}
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array(6).fill(0).map((_,i) => (
            <div key={i} className="bg-white rounded-2xl shadow-md p-6 animate-pulse">
              <div className="h-6 bg-slate-200 rounded w-24 mb-4"/>
              <div className="h-4 bg-slate-200 rounded w-40 mb-2"/>
              <div className="h-4 bg-slate-200 rounded w-32"/>
            </div>
          ))}
        </div>
      ) : classes.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <School size={56} className="mx-auto mb-4 opacity-30"/>
          <p className="text-lg font-medium">{t('common.noRecords')}</p>
          <Link to="/classes/add" className="mt-4 inline-flex items-center gap-2 text-indigo-600 font-medium hover:underline"><Plus size={16}/> Add First Class</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {classes.map((cls, i) => {
            const ci = i % accentColors.length;
            return (
              <div key={cls.id} className={`bg-white rounded-2xl shadow-md border-l-4 ${accentColors[ci].split(' ')[0]} hover:shadow-lg transition-shadow`}>
                <div className={`${accentColors[ci].split(' ')[1]} rounded-t-2xl rounded-tl-none px-6 py-4 border-b border-slate-100`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <School size={22} className={iconColors[ci]}/>
                      <h3 className="text-lg font-bold text-slate-800">{cls.class_name}</h3>
                    </div>
                    <span className={`text-2xl font-black ${iconColors[ci]} opacity-30`}>{cls.numeric_name}</span>
                  </div>
                  {cls.description && <p className="text-sm text-slate-500 mt-1 line-clamp-1">{cls.description}</p>}
                </div>
                <div className="px-6 py-4">
                  <div className="flex items-center gap-6 mb-4">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">{t('classes.sections')}</p>
                      <p className="text-xl font-bold text-slate-800 mt-0.5">{cls.sections_count || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">{t('classes.studentCount')}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Users size={16} className="text-slate-400"/>
                        <p className="text-xl font-bold text-slate-800">{cls.students_count || 0}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => navigate(`/classes/${cls.id}/sections`)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-sm font-medium transition-colors">
                      <Settings size={14}/> {t('classes.manageSections')}
                    </button>
                    <button onClick={() => navigate(`/classes/edit/${cls.id}`)} className="p-2 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors"><Pencil size={15}/></button>
                    <button onClick={() => setDeleteId(cls.id)} className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"><Trash2 size={15}/></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <ConfirmDialog isOpen={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)}
        title="Delete Class" message="Deleting this class will also remove all associated sections and data." type="danger"/>
    </div>
  );
}
