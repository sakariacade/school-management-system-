import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FileText, Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { formatDate } from '../../utils/helpers';

const typeColors = { Monthly: 'bg-blue-100 text-blue-700', 'Mid-Term': 'bg-purple-100 text-purple-700', Final: 'bg-rose-100 text-rose-700', Quiz: 'bg-amber-100 text-amber-700' };

export default function ExamList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [filters, setFilters] = useState({ exam_type: '', class_id: '', status: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {}); }, []);

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/examinations', { params: { page: currentPage, limit: 10, ...filters } });
      setExams(data.data || []); setPagination(data.pagination || {});
    } catch { toast.error('Failed to load exams'); } finally { setLoading(false); }
  }, [currentPage, filters]);

  useEffect(() => { fetchExams(); }, [fetchExams]);

  const handleDelete = async () => {
    try { await api.delete(`/examinations/${deleteId}`); toast.success('Exam deleted'); setDeleteId(null); fetchExams(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('examinations.title')}</h1>
          <p className="text-slate-500 text-sm mt-1">{pagination.total || 0} examinations</p>
        </div>
        <Link to="/examinations/add" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
          <Plus size={18}/> {t('examinations.addExam')}
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-5 flex flex-wrap gap-4">
        <select value={filters.exam_type} onChange={e => setFilters(f => ({ ...f, exam_type: e.target.value }))}
          className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">All Types</option>
          {['Monthly','Mid-Term','Final','Quiz'].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filters.class_id} onChange={e => setFilters(f => ({ ...f, class_id: e.target.value }))}
          className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">All Classes</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
        </select>
        <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
          className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">All Status</option>
          {['Upcoming','Ongoing','Completed'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['#',t('examinations.examName'),t('examinations.examType'),'Class','Start Date','End Date',t('common.status'),t('common.actions')].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array(5).fill(0).map((_,i) => (
                <tr key={i} className="border-b border-slate-50">{Array(8).fill(0).map((_,j) => (
                  <td key={j} className="px-4 py-4"><div className="h-4 bg-slate-200 rounded animate-pulse w-20"/></td>
                ))}</tr>
              )) : exams.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-16 text-slate-400">
                  <FileText size={48} className="mx-auto mb-3 opacity-30"/><p>{t('common.noRecords')}</p>
                </td></tr>
              ) : exams.map((ex, i) => (
                <tr key={ex.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="px-4 py-3 text-sm text-slate-500">{(currentPage-1)*10+i+1}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-800">{ex.exam_name}</td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${typeColors[ex.exam_type] || 'bg-slate-100 text-slate-700'}`}>{ex.exam_type}</span></td>
                  <td className="px-4 py-3 text-sm text-slate-600">{ex.class_name}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{formatDate(ex.start_date)}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{formatDate(ex.end_date)}</td>
                  <td className="px-4 py-3"><StatusBadge status={ex.status}/></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => navigate(`/examinations/${ex.id}/results`)} className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100" title="Results"><Eye size={15}/></button>
                      <button onClick={() => navigate(`/examinations/edit/${ex.id}`)} className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100" title="Edit"><Pencil size={15}/></button>
                      <button onClick={() => setDeleteId(ex.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100" title="Delete"><Trash2 size={15}/></button>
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
        title="Delete Exam" message="Deleting this exam will also remove all results." type="danger"/>
    </div>
  );
}
