import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3, Download, Printer } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function AdvancedReport() {
  const { i18n } = useTranslation();
  const isSo = i18n.language?.startsWith('so');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/advanced')
      .then((r) => setData(r.data.data))
      .catch(() => toast.error('Failed to load advanced analytics'))
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    if (!data?.classPerformance) return;
    const rows = [
      ['Class', 'Students', 'Collected Fees', 'Pending Fees'],
      ...data.classPerformance.map((c) => [c.class_name, c.student_count, c.collected_fees, c.pending_fees]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dugsi_advanced_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isSo ? 'Warbixinnada Sare (Advanced Analytics)' : 'Advanced Reports & Analytics'}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {isSo ? 'Falanqaynta fasallada, shaqada macallimiinta, iyo natiijooyinka imtixaannada' : 'Cross-module school performance, fee collection by class, and teacher workload'}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={exportCsv} className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold">
            <Download size={16} /> Export CSV
          </button>
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-semibold">
            <Printer size={16} /> Print
          </button>
        </div>
      </div>

      {/* Fee Collection vs Pending by Class Chart */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6">
        <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <BarChart3 size={18} className="text-indigo-600" /> Fee Collection vs Pending by Class
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.classPerformance || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="class_name" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Legend />
              <Bar dataKey="collected_fees" name="Collected ($)" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="pending_fees" name="Pending ($)" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Teacher Workload */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6">
          <h3 className="font-bold text-slate-800 mb-4">Teacher Workload Summary</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Teacher', 'Qualification', 'Subjects', 'Lessons'].map((h) => (
                    <th key={h} className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(data?.teacherWorkload || []).map((t, i) => (
                  <tr key={i} className="border-b border-slate-50">
                    <td className="px-3 py-2.5 font-medium text-slate-800">{t.teacher_name}</td>
                    <td className="px-3 py-2.5 text-slate-500 text-xs">{t.qualification || '-'}</td>
                    <td className="px-3 py-2.5 font-semibold text-indigo-600">{t.subjects}</td>
                    <td className="px-3 py-2.5 font-semibold text-emerald-600">{t.weekly_lessons}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Class Summary */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6">
          <h3 className="font-bold text-slate-800 mb-4">Class Financial & Enrollment Summary</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Class', 'Students', 'Collected', 'Pending'].map((h) => (
                    <th key={h} className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(data?.classPerformance || []).map((c, i) => (
                  <tr key={i} className="border-b border-slate-50">
                    <td className="px-3 py-2.5 font-semibold text-slate-800">{c.class_name}</td>
                    <td className="px-3 py-2.5 text-slate-600">{c.student_count}</td>
                    <td className="px-3 py-2.5 text-emerald-600 font-medium">{formatCurrency(c.collected_fees)}</td>
                    <td className="px-3 py-2.5 text-amber-600 font-medium">{formatCurrency(c.pending_fees)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
