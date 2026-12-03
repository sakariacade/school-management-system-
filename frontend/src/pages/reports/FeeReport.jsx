import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function FeeReport() {
  const { t } = useTranslation();
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({ class_id:'', from_date:'', to_date:'', status:'' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {}); }, []);

  const generate = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/reports/fees', { params: filters });
      setData(res.data);
    } catch { toast.error('Failed to generate'); } finally { setLoading(false); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('reports.feeReport')}</h1>
          <p className="text-slate-500 text-sm mt-1">Fee collection analysis and summary</p>
        </div>
        {data && <button onClick={() => window.print()} className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-medium transition-colors text-sm no-print"><Printer size={16}/> Print</button>}
      </div>

      <div className="bg-white rounded-2xl shadow-md p-5 no-print flex flex-wrap gap-4">
        <select value={filters.class_id} onChange={e => setFilters(f => ({ ...f, class_id: e.target.value }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">All Classes</option>{classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
        </select>
        <input type="date" value={filters.from_date} onChange={e => setFilters(f => ({ ...f, from_date: e.target.value }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
        <input type="date" value={filters.to_date} onChange={e => setFilters(f => ({ ...f, to_date: e.target.value }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
        <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
          <option value="">All Status</option>{['Paid','Unpaid','Partial','Overdue'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={generate} disabled={loading} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-medium transition-colors">{loading ? 'Generating...' : 'Generate'}</button>
      </div>

      {data && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Charged', value: formatCurrency(data.summary?.total_charged || 0), color: 'bg-slate-50 border-slate-200 text-slate-700' },
              { label: 'Total Collected', value: formatCurrency(data.summary?.total_collected || 0), color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
              { label: 'Outstanding', value: formatCurrency(data.summary?.total_outstanding || 0), color: 'bg-amber-50 border-amber-200 text-amber-700' },
              { label: 'Overdue Count', value: data.summary?.overdue_count || 0, color: 'bg-rose-50 border-rose-200 text-rose-700' },
            ].map(s => (
              <div key={s.label} className={`${s.color} border rounded-2xl p-5`}>
                <p className="text-xs uppercase tracking-wide opacity-70">{s.label}</p>
                <p className="text-2xl font-black mt-1">{s.value}</p>
              </div>
            ))}
          </div>

          {/* By Fee Type */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-base font-semibold text-slate-700 mb-4">By Fee Type</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 border-b border-slate-100">
                  {['Fee Type','Charged','Collected','Outstanding'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>)}
                </tr></thead>
                <tbody>
                  {(data.byType || []).map((r, i) => (
                    <tr key={i} className="border-b border-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-800">{r.name}</td>
                      <td className="px-4 py-3 text-slate-700">{formatCurrency(r.charged)}</td>
                      <td className="px-4 py-3 text-emerald-600 font-medium">{formatCurrency(r.collected)}</td>
                      <td className="px-4 py-3 text-rose-600 font-medium">{formatCurrency(r.outstanding)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* By Student */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-base font-semibold text-slate-700 mb-4">By Student</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 border-b border-slate-100">
                  {['#','Student','Admission','Class','Total','Paid','Balance','Status'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>)}
                </tr></thead>
                <tbody>
                  {(data.byStudent || []).map((r, i) => (
                    <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="px-4 py-3 text-slate-500">{i+1}</td>
                      <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{r.student_name}</td>
                      <td className="px-4 py-3 font-mono text-indigo-600 text-xs">{r.admission_no}</td>
                      <td className="px-4 py-3 text-slate-600">{r.class_name}</td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{formatCurrency(r.total)}</td>
                      <td className="px-4 py-3 text-emerald-600 font-medium">{formatCurrency(r.paid)}</td>
                      <td className="px-4 py-3 text-rose-600 font-medium">{formatCurrency(r.balance)}</td>
                      <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${r.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : r.status === 'Partial' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>{r.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
