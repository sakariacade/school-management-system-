import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Database, Download, Upload, History, ShieldAlert, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/helpers';

export default function BackupRestore() {
  const { i18n } = useTranslation();
  const isSo = i18n.language?.startsWith('so');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [pendingBackup, setPendingBackup] = useState(null);
  const fileRef = useRef(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/backup/history');
      setHistory(data.data || []);
    } catch {
      toast.error('Failed to load backup history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const { data } = await api.get('/backup/export');
      const payload = data.data;
      const filename = data.filename || `dugsi_backup_${new Date().toISOString().slice(0, 10)}.json`;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(isSo ? 'Backup-ka waa la soo dejiyay!' : 'Backup exported successfully!');
      fetchHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed.tables || typeof parsed.tables !== 'object') {
          toast.error('Invalid backup file format');
          return;
        }
        setPendingBackup({ ...parsed, filename: file.name });
      } catch {
        toast.error('Could not parse JSON backup file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmRestore = async () => {
    if (!pendingBackup) return;
    setRestoring(true);
    try {
      const { data } = await api.post('/backup/restore', { backup: pendingBackup });
      toast.success(data.message || 'Database restored!');
      setPendingBackup(null);
      fetchHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Restore failed');
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {isSo ? 'Kaydinta & Soo Celinta Xogta (Backup & Restore)' : 'Database Backup & Restore'}
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          {isSo ? 'Soo deji nuqul dhammaystiran oo database-ka ah ama dib u soo celi xogtii hore' : 'Export full JSON database snapshots or restore from a previous backup'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Download size={24} />
            </div>
            <h2 className="text-lg font-bold text-slate-800">{isSo ? 'Samee Backup Cusub' : 'Export Database Backup'}</h2>
            <p className="text-sm text-slate-500 mt-1">
              {isSo
                ? 'Waxay soo saaraysaa dhammaan ardayda, macallimiinta, lacagaha, imtixaannada, iyo dejinta iskuulka (JSON).'
                : 'Downloads a complete snapshot of students, teachers, classes, attendance, exams, fees, settings, and permissions.'}
            </p>
          </div>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-3 rounded-xl font-semibold transition-colors"
          >
            <Download size={18} />
            {exporting ? 'Exporting...' : isSo ? 'Soo Deji Backup (.json)' : 'Download Full Backup (.json)'}
          </button>
        </div>

        {/* Restore Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Upload size={24} />
            </div>
            <h2 className="text-lg font-bold text-slate-800">{isSo ? 'Soo Celi Database (Restore)' : 'Restore From Backup'}</h2>
            <p className="text-sm text-slate-500 mt-1">
              {isSo
                ? 'Dooro file-ka .json ee aad horay u kaydisay si aad xogta dib ugu soo celiso.'
                : 'Upload a previously exported .json backup file to restore all school records.'}
            </p>
            <div className="mt-3 p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 flex items-start gap-2 text-xs text-amber-800">
              <ShieldAlert size={16} className="flex-shrink-0 mt-0.5" />
              <span>{isSo ? 'Digniin: Soo celintu waxay beddelaysaa xogta hadda jirta.' : 'Warning: Restoring replaces current records with the backup snapshot.'}</span>
            </div>
          </div>
          <input ref={fileRef} type="file" accept=".json,application/json" onChange={handleFilePick} className="hidden" />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={restoring}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-60 text-white px-5 py-3 rounded-xl font-semibold transition-colors"
          >
            <Upload size={18} />
            {restoring ? 'Restoring...' : isSo ? 'Dooro Backup File (.json)' : 'Select Backup File (.json)'}
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <History size={18} className="text-indigo-600" />
          <h3 className="font-bold text-slate-800">{isSo ? 'Taariikhda Backup-yada' : 'Backup & Restore History'}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['File', 'Tables', 'Records', 'Size', 'By', 'Status', 'Date'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-400">Loading...</td></tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Database size={36} className="mx-auto mb-2 opacity-30" />
                    <p>{isSo ? 'Weli wax backup ah lama samayn' : 'No backups recorded yet'}</p>
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-xs text-indigo-700">{item.filename}</td>
                    <td className="px-4 py-3 text-slate-600">{item.tables_count}</td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{item.records_count}</td>
                    <td className="px-4 py-3 text-slate-500">{Math.max(1, Math.round((item.size_bytes || 0) / 1024))} KB</td>
                    <td className="px-4 py-3 text-slate-600">{item.created_by}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${item.status === 'restored' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        <CheckCircle2 size={12} /> {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDate(item.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!pendingBackup}
        onConfirm={confirmRestore}
        onCancel={() => setPendingBackup(null)}
        title="Confirm Database Restore"
        message={`Restore "${pendingBackup?.filename}" (${Object.keys(pendingBackup?.tables || {}).length} tables)? Current records will be overwritten.`}
        type="warning"
      />
    </div>
  );
}
