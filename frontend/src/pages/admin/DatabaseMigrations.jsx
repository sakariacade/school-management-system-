import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { GitBranch, Play, CheckCircle2, Clock, Database } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/helpers';

export default function DatabaseMigrations() {
  const { i18n } = useTranslation();
  const isSo = i18n.language?.startsWith('so');
  const [migrations, setMigrations] = useState([]);
  const [engine, setEngine] = useState('');
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/migrations');
      setMigrations(data.data || []);
      setEngine(data.engine || 'Local Store');
    } catch {
      toast.error('Failed to load migrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const runPending = async () => {
    setRunning(true);
    try {
      const { data } = await api.post('/migrations/run');
      const count = data.data?.appliedCount || 0;
      toast.success(count > 0 ? `Applied ${count} migration(s)!` : 'All migrations are already up to date');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Migration failed');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isSo ? 'Nidaamka Database Migrations' : 'Database Migration System'}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {isSo ? 'La soco qaab-dhismeedka database-ka iyo cusboonaysiinta SQL-ka' : 'Version-controlled schema migrations and engine health'}
          </p>
        </div>
        <button onClick={runPending} disabled={running} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
          <Play size={16} /> {running ? 'Running...' : isSo ? 'Orod Migrations-ka' : 'Run Pending Migrations'}
        </button>
      </div>

      {/* Engine Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600"><Database size={22} /></div>
          <div><p className="text-xs text-slate-500 uppercase">Database Engine</p><p className="font-bold text-slate-800 mt-0.5">{engine || 'Checking...'}</p></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={22} /></div>
          <div><p className="text-xs text-slate-500 uppercase">Applied Migrations</p><p className="font-bold text-slate-800 mt-0.5">{migrations.filter((m) => m.status === 'applied').length} / {migrations.length}</p></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-cyan-50 text-cyan-600"><GitBranch size={22} /></div>
          <div><p className="text-xs text-slate-500 uppercase">Latest Schema Version</p><p className="font-bold text-slate-800 mt-0.5">{migrations[migrations.length - 1]?.version || '002'}</p></div>
        </div>
      </div>

      {/* Migrations List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-400">Loading...</div>
        ) : (
          migrations.map((m) => (
            <div key={m.version} className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-lg bg-slate-900 text-white font-mono text-xs font-bold">v{m.version}</span>
                  <h3 className="font-bold text-slate-800">{m.name}</h3>
                </div>
                <div className="flex items-center gap-3">
                  {m.applied_at && <span className="text-xs text-slate-400">Applied: {formatDate(m.applied_at)}</span>}
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${m.status === 'applied' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {m.status === 'applied' ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                    {m.status}
                  </span>
                </div>
              </div>
              {m.sqlPreview && (
                <pre className="bg-slate-950 text-slate-200 p-4 rounded-xl text-xs overflow-x-auto max-h-40">{m.sqlPreview}</pre>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
