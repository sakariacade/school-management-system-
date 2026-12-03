import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Users2, Plus, Eye, Pencil, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { getInitials } from '../../utils/helpers';

const relationColors = { Father: 'bg-blue-100 text-blue-700', Mother: 'bg-pink-100 text-pink-700', Guardian: 'bg-purple-100 text-purple-700' };

export default function ParentList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  const fetchParents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/parents', { params: { page: currentPage, limit: 10, search } });
      setParents(data.data || []); setPagination(data.pagination || {});
    } catch { toast.error('Failed to load parents'); } finally { setLoading(false); }
  }, [currentPage, search]);

  useEffect(() => { fetchParents(); }, [fetchParents]);

  const handleDelete = async () => {
    try { await api.delete(`/parents/${deleteId}`); toast.success('Parent deleted'); setDeleteId(null); fetchParents(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('parents.title')}</h1>
          <p className="text-slate-500 text-sm mt-1">{pagination.total || 0} parents registered</p>
        </div>
        <Link to="/parents/add" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
          <Plus size={18}/> {t('parents.addParent')}
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-5">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-3 text-slate-400"/>
          <input type="text" placeholder="Search by name or phone..." value={search}
            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['#',t('common.name'),t('parents.relation'),t('common.phone'),t('common.email'),t('parents.children'),t('common.actions')].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array(5).fill(0).map((_,i) => (
                <tr key={i} className="border-b border-slate-50">{Array(7).fill(0).map((_,j) => (
                  <td key={j} className="px-4 py-4"><div className="h-4 bg-slate-200 rounded animate-pulse w-20"/></td>
                ))}</tr>
              )) : parents.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-slate-400">
                  <Users2 size={48} className="mx-auto mb-3 opacity-30"/><p>{t('common.noRecords')}</p>
                </td></tr>
              ) : parents.map((p, i) => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="px-4 py-3 text-sm text-slate-500">{(currentPage-1)*10+i+1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-violet-500 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                        {getInitials(`${p.first_name} ${p.last_name}`)}
                      </div>
                      <span className="font-medium text-slate-800 whitespace-nowrap">{p.first_name} {p.last_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${relationColors[p.relation] || 'bg-slate-100 text-slate-700'}`}>{p.relation}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{p.phone || '-'}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{p.email || '-'}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                      {p.children_count || 0} {t('parents.children')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => navigate(`/parents/view/${p.id}`)} className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100"><Eye size={15}/></button>
                      <button onClick={() => navigate(`/parents/edit/${p.id}`)} className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"><Pencil size={15}/></button>
                      <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 size={15}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pagination.pages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100">
            <Pagination currentPage={currentPage} totalPages={pagination.pages} onPageChange={setCurrentPage}/>
          </div>
        )}
      </div>
      <ConfirmDialog isOpen={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} title="Delete Parent" message="This will also delete their portal account." type="danger"/>
    </div>
  );
}
