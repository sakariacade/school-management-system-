import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GraduationCap, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getInitials, formatCurrency } from '../../utils/helpers';

export default function ParentPortal() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/parents/portal/my-children').then(r => setData(r.data.data))
      .catch(() => toast.error('Failed to load portal data')).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;
  if (!data) return null;

  const { parent, children } = data;
  const circumference = 2 * Math.PI * 30;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl p-6 text-white">
        <p className="text-violet-200 text-sm">Parent Portal</p>
        <h1 className="text-2xl font-bold mt-1">Welcome, {parent.first_name} {parent.last_name}</h1>
        <p className="text-violet-200 text-sm mt-1">{children.length} {t('parents.children')} enrolled</p>
      </div>

      {/* Children Cards */}
      {children.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <GraduationCap size={56} className="mx-auto mb-4 opacity-30"/>
          <p className="text-lg font-medium">No children enrolled yet</p>
        </div>
      ) : (
        <div className="space-y-6">
          {children.map(child => {
            const att = child.attendance || {};
            const pct = att.percentage || 0;
            const dashOffset = circumference - (pct / 100) * circumference;
            const unpaidTotal = (child.unpaid_fees || []).reduce((s, f) => s + parseFloat(f.amount) - parseFloat(f.paid_amount), 0);

            return (
              <div key={child.id} className="bg-white rounded-2xl shadow-md overflow-hidden">
                {/* Child Header */}
                <div className="bg-gradient-to-r from-indigo-50 to-violet-50 px-6 py-5 border-b border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-500 flex items-center justify-center text-white text-xl font-bold shadow flex-shrink-0">
                      {getInitials(`${child.first_name} ${child.last_name}`)}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">{child.first_name} {child.last_name}</h2>
                      <p className="text-slate-500 text-sm">{child.class_name} {child.section_name ? `· Section ${child.section_name}` : ''}</p>
                      <p className="text-xs font-mono text-indigo-500 mt-0.5">{child.admission_no}</p>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Attendance */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3">Attendance</h3>
                    <div className="flex items-center gap-4">
                      <div className="relative w-20 h-20 flex-shrink-0">
                        <svg viewBox="0 0 68 68" className="transform -rotate-90 w-20 h-20">
                          <circle cx="34" cy="34" r="30" fill="none" stroke="#f1f5f9" strokeWidth="7"/>
                          <circle cx="34" cy="34" r="30" fill="none"
                            stroke={pct >= 90 ? '#10b981' : pct >= 75 ? '#f59e0b' : '#f43f5e'}
                            strokeWidth="7" strokeDasharray={circumference} strokeDashoffset={dashOffset} strokeLinecap="round"/>
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-sm font-bold text-slate-800">{pct}%</span>
                        </div>
                      </div>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"/><span className="text-slate-600">Present: <strong>{att.present || 0}</strong></span></div>
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500"/><span className="text-slate-600">Absent: <strong>{att.absent || 0}</strong></span></div>
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500"/><span className="text-slate-600">Late: <strong>{att.late || 0}</strong></span></div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Results */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent Results</h3>
                    {(!child.recent_results || child.recent_results.length === 0) ? (
                      <p className="text-slate-400 text-sm">No results yet</p>
                    ) : (
                      <div className="space-y-1.5">
                        {child.recent_results.slice(0, 4).map((r, i) => (
                          <div key={i} className="flex items-center justify-between text-sm">
                            <span className="text-slate-600 truncate">{r.subject_name}</span>
                            <span className={`font-bold ml-2 ${r.grade === 'F' ? 'text-rose-600' : r.grade?.startsWith('A') ? 'text-emerald-600' : 'text-amber-600'}`}>{r.grade}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Fee Status */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3">Fee Status</h3>
                    {(!child.unpaid_fees || child.unpaid_fees.length === 0) ? (
                      <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"/>All fees paid ✓
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center gap-2 text-amber-600 text-sm mb-2">
                          <AlertCircle size={15}/> {child.unpaid_fees.length} pending payment{child.unpaid_fees.length > 1 ? 's' : ''}
                        </div>
                        <p className="text-rose-600 font-bold text-lg">{formatCurrency(unpaidTotal)}</p>
                        <p className="text-xs text-slate-500 mt-0.5">outstanding balance</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
