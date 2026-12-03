import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, CreditCard, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency } from '../../utils/helpers';

export default function FeePayment() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [fee, setFee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ amount: '', payment_method: 'Cash' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/fees/${id}/receipt`).then(r => { setFee(r.data.data); })
      .catch(() => toast.error('Fee not found')).finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const balance = fee ? (parseFloat(fee.amount) - parseFloat(fee.paid_amount)) : 0;
    if (!form.amount || parseFloat(form.amount) <= 0) { toast.error('Enter payment amount'); return; }
    if (parseFloat(form.amount) > balance) { toast.error(`Amount cannot exceed balance of ${formatCurrency(balance)}`); return; }
    setSubmitting(true);
    try {
      await api.put(`/fees/${id}/pay`, form);
      toast.success('Payment recorded successfully');
      navigate(`/fees/${id}/receipt`);
    } catch (err) { toast.error(err.response?.data?.message || 'Payment failed'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;
  if (!fee) return null;

  const balance = (parseFloat(fee.amount) - parseFloat(fee.paid_amount)).toFixed(2);

  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/fees" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
        <h1 className="text-2xl font-bold text-slate-800">{t('fees.makePayment')}</h1>
      </div>

      {/* Fee Info */}
      <div className="bg-white rounded-2xl shadow-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">Student</p>
            <p className="font-semibold text-slate-800">{fee.student_name}</p>
            <p className="text-sm text-indigo-600 font-mono">{fee.admission_no}</p>
          </div>
          <StatusBadge status={fee.status}/>
        </div>
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-sm text-slate-500 mb-1">{fee.fee_type_name}</p>
          <div className="grid grid-cols-3 gap-4 text-center mt-3">
            <div><p className="text-xs text-slate-500">Total</p><p className="font-bold text-slate-800">{formatCurrency(fee.amount)}</p></div>
            <div><p className="text-xs text-slate-500">Paid</p><p className="font-bold text-emerald-600">{formatCurrency(fee.paid_amount)}</p></div>
            <div><p className="text-xs text-slate-500">Balance</p><p className="font-bold text-rose-600">{formatCurrency(balance)}</p></div>
          </div>
        </div>
      </div>

      {/* Payment Form */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4">Record Payment</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount to Pay <span className="text-rose-500">*</span></label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-slate-400 font-medium">$</span>
              <input type="number" min="0.01" max={balance} step="0.01" value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                placeholder={`Max: ${balance}`}/>
            </div>
            <button type="button" onClick={() => setForm(f => ({ ...f, amount: balance }))}
              className="text-xs text-indigo-600 hover:underline mt-1">Pay full balance ({formatCurrency(balance)})</button>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('fees.paymentMethod')}</label>
            <select value={form.payment_method} onChange={e => setForm(f => ({ ...f, payment_method: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
              <option value="Cash">{t('fees.cash')}</option>
              <option value="Bank">{t('fees.bank')}</option>
              <option value="Mobile">{t('fees.mobile')}</option>
            </select>
          </div>
          <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white py-3 rounded-xl font-medium transition-colors">
            {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <CreditCard size={18}/>}
            Confirm Payment
          </button>
        </form>
        <div className="mt-3 pt-3 border-t border-slate-100">
          <Link to={`/fees/${id}/receipt`} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700">
            <FileText size={15}/> {t('fees.printReceipt')}
          </Link>
        </div>
      </div>
    </div>
  );
}
