import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Users, Plus, Eye, Pencil, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { formatCurrency, getInitials } from '../../utils/helpers';

const colors = ['bg-indigo-500','bg-emerald-500','bg-amber-500','bg-rose-500','bg-cyan-500','bg-violet-500'];

export default function TeacherList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/teachers', { params: { page: currentPage, limit: 10, search, status } });
      setTeachers(data.data || []); setPagination(data.pagination || {});
    } catch { toast.error('Failed to load teachers'); } finally { setLoading(false); }
  }, [currentPage, search, status]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleDelete = async () => {
    try { await api.delete(`/teachers/${deleteId}`); toast.success('Teacher deleted'); setDeleteId(null); fetch(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('teachers.title')}</h1>
          <p className="text-slate-500 text-sm mt-1">{pagination.total || 0} {t('common.entries')}</p>
        </div>
        <Link to="/teachers/add" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
          <Plus size={18}/> {t('teachers.addTeacher')}
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-5 flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-3 text-slate-400"/>
          <input type="text" placeholder={t('common.search')} value={search}
            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setCurrentPage(1); }}
          className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">All Status</option>
          {['Active','Inactive','On Leave'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['#','Emp ID',t('common.name'),t('common.gender'),t('teachers.qualification'),t('common.phone'),t('teachers.salary'),t('common.status'),t('common.actions')].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array(5).fill(0).map((_,i) => (
                <tr key={i} className="border-b border-slate-50">{Array(9).fill(0).map((_,j) => (
                  <td key={j} className="px-4 py-4"><div className="h-4 bg-slate-200 rounded animate-pulse w-20"/></td>
                ))}</tr>
              )) : teachers.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-16 text-slate-400">
                  <Users size={48} className="mx-auto mb-3 opacity-30"/><p>{t('common.noRecords')}</p>
                </td></tr>
              ) : teachers.map((tc, i) => (
                <tr key={tc.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3 text-sm text-slate-500">{(currentPage-1)*10+i+1}</td>
                  <td className="px-4 py-3 text-sm font-mono text-indigo-600 font-medium">{tc.employee_id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full ${colors[tc.id % colors.length]} flex items-center justify-center text-white text-sm font-semibold flex-shrink-0`}>
                        {getInitials(`${tc.first_name} ${tc.last_name}`)}
                      </div>
                      <span className="font-medium text-slate-800 whitespace-nowrap">{tc.first_name} {tc.last_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{tc.gender||'-'}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{tc.qualification||'-'}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{tc.phone||'-'}</td>
                  <td className="px-4 py-3 text-sm font-medium text-emerald-600">{tc.salary ? formatCurrency(tc.salary) : '-'}</td>
                  <td className="px-4 py-3"><StatusBadge status={tc.status}/></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => navigate(`/teachers/view/${tc.id}`)} className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100 transition-colors" title="View"><Eye size={15}/></button>
                      <button onClick={() => navigate(`/teachers/edit/${tc.id}`)} className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors" title="Edit"><Pencil size={15}/></button>
                      <button onClick={() => setDeleteId(tc.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors" title="Delete"><Trash2 size={15}/></button>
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
      <ConfirmDialog isOpen={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)}
        title="Delete Teacher" message="Are you sure? This will also delete their login account." type="danger"/>
    </div>
  );
}
