import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DollarSign, Plus, CreditCard, FileText, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { formatCurrency, formatDate } from '../../utils/helpers';

export default function FeeList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [fees, setFees] = useState([]);
  const [classes, setClasses] = useState([]);
  const [summary, setSummary] = useState({ totalCollected: 0, totalPending: 0, overdueCount: 0 });
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [filters, setFilters] = useState({ search: '', class_id: '', status: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {}); }, []);

  const fetchFees = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/fees', { params: { page: currentPage, limit: 10, ...filters } });
      setFees(data.data || []); setPagination(data.pagination || {}); setSummary(data.summary || {});
    } catch { toast.error('Failed to load fees'); } finally { setLoading(false); }
  }, [currentPage, filters]);

  useEffect(() => { fetchFees(); }, [fetchFees]);

  const handleDelete = async () => {
    try { await api.delete(`/fees/${deleteId}`); toast.success('Fee deleted'); setDeleteId(null); fetchFees(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('fees.title')}</h1>
          <p className="text-slate-500 text-sm mt-1">{pagination.total || 0} fee records</p>
        </div>
        <div className="flex gap-3">
          <Link to="/fees/types" className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-medium transition-colors text-sm">
            {t('fees.feeTypes')}
          </Link>
          <Link to="/fees/add" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors text-sm">
            <Plus size={18}/> {t('fees.recordPayment')}
          </Link>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-emerald-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl"><DollarSign size={22}/></div>
            <div><p className="text-sm text-slate-500">{t('fees.totalCollected')}</p><p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.totalCollected || 0)}</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-amber-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-xl"><DollarSign size={22}/></div>
            <div><p className="text-sm text-slate-500">{t('fees.totalPending')}</p><p className="text-2xl font-bold text-amber-600">{formatCurrency(summary.totalPending || 0)}</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-rose-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-rose-100 text-rose-600 rounded-xl"><DollarSign size={22}/></div>
            <div><p className="text-sm text-slate-500">{t('fees.overduePayments')}</p><p className="text-2xl font-bold text-rose-600">{summary.overdueCount || 0}</p></div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-md p-5 flex flex-wrap gap-4">
        <input type="text" placeholder="Search student..." value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          className="flex-1 min-w-36 px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
        <select value={filters.class_id} onChange={e => setFilters(f => ({ ...f, class_id: e.target.value }))}
          className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">All Classes</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
        </select>
        <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
          className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">All Status</option>
          {['Paid','Unpaid','Partial','Overdue'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {[t('fees.receiptNo'),'Student',t('fees.feeType'),t('common.amount'),t('fees.paidAmount'),t('fees.balance'),t('common.status'),t('fees.dueDate'),t('common.actions')].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array(5).fill(0).map((_,i) => (
                <tr key={i} className="border-b border-slate-50">{Array(9).fill(0).map((_,j) => (
                  <td key={j} className="px-4 py-3"><div className="h-4 bg-slate-200 rounded animate-pulse w-16"/></td>
                ))}</tr>
              )) : fees.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-16 text-slate-400">
                  <DollarSign size={48} className="mx-auto mb-3 opacity-30"/><p>{t('common.noRecords')}</p>
                </td></tr>
              ) : fees.map(fee => {
                const balance = (fee.amount - fee.paid_amount).toFixed(2);
                return (
                  <tr key={fee.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-mono text-indigo-600 font-medium">{fee.receipt_no}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{fee.student_name}</td>
                    <td className="px-4 py-3 text-slate-600">{fee.fee_type_name}</td>
                    <td className="px-4 py-3 font-medium text-slate-700">{formatCurrency(fee.amount)}</td>
                    <td className="px-4 py-3 text-emerald-600 font-medium">{formatCurrency(fee.paid_amount)}</td>
                    <td className="px-4 py-3 text-rose-600 font-medium">{formatCurrency(balance)}</td>
                    <td className="px-4 py-3"><StatusBadge status={fee.status}/></td>
                    <td className="px-4 py-3 text-slate-500">{fee.due_date ? formatDate(fee.due_date) : '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {fee.status !== 'Paid' && (
                          <button onClick={() => navigate(`/fees/${fee.id}/pay`)} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100" title="Pay"><CreditCard size={14}/></button>
                        )}
                        <button onClick={() => navigate(`/fees/${fee.id}/receipt`)} className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100" title="Receipt"><FileText size={14}/></button>
                        <button onClick={() => setDeleteId(fee.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100" title="Delete"><Trash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {pagination.pages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100">
            <Pagination currentPage={currentPage} totalPages={pagination.pages} onPageChange={setCurrentPage}/>
          </div>
        )}
      </div>
      <ConfirmDialog isOpen={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} title="Delete Fee Record" message="Are you sure?" type="danger"/>
    </div>
  );
}
