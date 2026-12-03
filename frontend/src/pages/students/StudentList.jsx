import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GraduationCap, Plus, Eye, Pencil, Trash2, Search, Filter, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { getInitials } from '../../utils/helpers';

export default function StudentList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [filters, setFilters] = useState({ search: '', class_id: '', section_id: '', status: '' });
  const [appliedFilters, setAppliedFilters] = useState({ search: '', class_id: '', section_id: '', status: '' });
  const [deleteId, setDeleteId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (appliedFilters.class_id) {
      api.get(`/classes/sections/by-class/${appliedFilters.class_id}`).then(r => setSections(r.data.data || [])).catch(() => {});
    } else setSections([]);
  }, [appliedFilters.class_id]);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/students', { params: { page: currentPage, limit: 10, ...appliedFilters } });
      setStudents(data.data || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  }, [currentPage, appliedFilters]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const handleApply = () => { setAppliedFilters({ ...filters }); setCurrentPage(1); };
  const handleReset = () => { const empty = { search: '', class_id: '', section_id: '', status: '' }; setFilters(empty); setAppliedFilters(empty); setCurrentPage(1); };

  const handleDelete = async () => {
    try {
      await api.delete(`/students/${deleteId}`);
      toast.success('Student deleted');
      setDeleteId(null);
      fetchStudents();
    } catch { toast.error('Delete failed'); }
  };

  const avatarColors = ['bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500', 'bg-violet-500'];
  const getColor = (id) => avatarColors[id % avatarColors.length];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('students.title')}</h1>
          <p className="text-slate-500 text-sm mt-1">{t('common.showing')} {pagination.total} {t('common.entries')}</p>
        </div>
        <Link to="/students/add" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
          <Plus size={18} /> {t('students.addStudent')}
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-md p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative lg:col-span-2">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input type="text" placeholder={t('common.search')} value={filters.search}
              onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm" />
          </div>
          <select value={filters.class_id} onChange={e => setFilters(f => ({ ...f, class_id: e.target.value, section_id: '' }))}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">{t('common.selectClass')}</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
          </select>
          <select value={filters.section_id} onChange={e => setFilters(f => ({ ...f, section_id: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">{t('common.selectSection')}</option>
            {sections.map(s => <option key={s.id} value={s.id}>{s.section_name}</option>)}
          </select>
          <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">All Status</option>
            {['Active','Inactive','Graduated','Transferred'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={handleApply} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            <Filter size={15} /> {t('common.filter')}
          </button>
          <button onClick={handleReset} className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            <X size={15} /> {t('common.reset')}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['#', t('students.admissionNo'), t('common.name'), t('students.class'), 'Section', t('common.gender'), t('common.status'), t('common.actions')].map(h => (
                  <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array(5).fill(0).map((_, i) => (
                <tr key={i} className="border-b border-slate-50">
                  {Array(8).fill(0).map((_, j) => (
                    <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-200 rounded animate-pulse w-24" /></td>
                  ))}
                </tr>
              )) : students.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-16 text-slate-400">
                  <GraduationCap size={48} className="mx-auto mb-3 opacity-30" />
                  <p className="font-medium">{t('common.noRecords')}</p>
                </td></tr>
              ) : students.map((s, i) => (
                <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-5 py-4 text-sm text-slate-500">{(pagination.page - 1) * 10 + i + 1}</td>
                  <td className="px-5 py-4 text-sm font-mono text-indigo-600 font-medium">{s.admission_no}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full ${getColor(s.id)} flex items-center justify-center text-white text-sm font-semibold flex-shrink-0`}>
                        {getInitials(`${s.first_name} ${s.last_name}`)}
                      </div>
                      <span className="font-medium text-slate-800">{s.first_name} {s.last_name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600">{s.class_name || '-'}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{s.section_name || '-'}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{s.gender || '-'}</td>
                  <td className="px-5 py-4"><StatusBadge status={s.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => navigate(`/students/view/${s.id}`)} className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100 transition-colors" title={t('common.view')}><Eye size={15} /></button>
                      <button onClick={() => navigate(`/students/edit/${s.id}`)} className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors" title={t('common.edit')}><Pencil size={15} /></button>
                      <button onClick={() => setDeleteId(s.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors" title={t('common.delete')}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pagination.pages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100">
            <Pagination currentPage={currentPage} totalPages={pagination.pages} onPageChange={setCurrentPage} />
          </div>
        )}
      </div>

      <ConfirmDialog isOpen={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)}
        title={t('common.confirmDelete')} message={t('common.deleteMessage')} type="danger" />
    </div>
  );
}
