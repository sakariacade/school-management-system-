import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Search, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { formatDate } from '../../utils/helpers';

const actionStyles = {
  CREATE: 'bg-emerald-100 text-emerald-700',
  UPDATE: 'bg-blue-100 text-blue-700',
  DELETE: 'bg-rose-100 text-rose-700',
  BACKUP: 'bg-indigo-100 text-indigo-700',
  RESTORE: 'bg-amber-100 text-amber-700',
  PERMISSION_CHANGE: 'bg-purple-100 text-purple-700',
  MIGRATION: 'bg-cyan-100 text-cyan-700',
};

export default function AuditLogs() {
  const { i18n } = useTranslation();
  const isSo = i18n.language?.startsWith('so');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [selected, setSelected] = useState(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/audit-logs', { params: { page, limit: 15, search, action } });
      setLogs(data.data || []);
      setPagination(data.pagination || { total: 0, pages: 1 });
    } catch {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [page, search, action]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {isSo ? 'Diiwaanka Isbeddelada (Audit Logs)' : 'Audit Logs'}
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          {isSo ? 'La soco yaa wax beddelay, waxa la beddelay, iyo goorta la beddelay' : 'Track who changed what, when, and view before/after values'}
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-5 flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder={isSo ? 'Raadi isticmaalaha ama faahfaahinta...' : 'Search user, summary, or module...'}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
          />
        </div>
        <select
          value={action}
          onChange={(e) => { setAction(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white"
        >
          <option value="">{isSo ? 'Dhammaan Ficilada' : 'All Actions'}</option>
          {['CREATE', 'UPDATE', 'DELETE', 'BACKUP', 'RESTORE', 'PERMISSION_CHANGE', 'MIGRATION'].map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['User', 'Role', 'Action', 'Entity', 'Summary', 'Date', 'Details'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-400">Loading...</td></tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Shield size={40} className="mx-auto mb-2 opacity-30" />
                    <p>No audit logs found</p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-semibold text-slate-800">{log.username}</td>
                    <td className="px-4 py-3 text-xs uppercase text-slate-500">{log.role}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${actionStyles[log.action] || 'bg-slate-100 text-slate-700'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-indigo-600">{log.entity_type}{log.entity_id ? ` #${log.entity_id}` : ''}</td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{log.summary}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDate(log.created_at)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(log)} className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100">
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {pagination.pages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100">
            <Pagination currentPage={page} totalPages={pagination.pages} onPageChange={setPage} />
          </div>
        )}
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Audit Event Details">
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl">
              <div><p className="text-xs text-slate-400">User</p><p className="font-semibold">{selected.username} ({selected.role})</p></div>
              <div><p className="text-xs text-slate-400">Action</p><p className="font-semibold">{selected.action}</p></div>
              <div className="col-span-2"><p className="text-xs text-slate-400">Summary</p><p className="font-medium">{selected.summary}</p></div>
            </div>
            {selected.old_values && (
              <div>
                <p className="text-xs font-semibold text-rose-600 uppercase mb-1">Before (Old Values)</p>
                <pre className="bg-slate-900 text-rose-200 p-3 rounded-xl text-xs overflow-x-auto">{typeof selected.old_values === 'string' ? selected.old_values : JSON.stringify(selected.old_values, null, 2)}</pre>
              </div>
            )}
            {selected.new_values && (
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase mb-1">After (New Values)</p>
                <pre className="bg-slate-900 text-emerald-200 p-3 rounded-xl text-xs overflow-x-auto">{typeof selected.new_values === 'string' ? selected.new_values : JSON.stringify(selected.new_values, null, 2)}</pre>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
