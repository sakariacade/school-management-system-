import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Printer, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate, formatCurrency } from '../../utils/helpers';

export default function FeeReceipt() {
  const { id } = useParams();
  const { t } = useTranslation();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/fees/${id}/receipt`).then(r => setReceipt(r.data.data))
      .catch(() => toast.error('Receipt not found')).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;
  if (!receipt) return null;

  const balance = (parseFloat(receipt.amount) - parseFloat(receipt.paid_amount)).toFixed(2);

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between no-print">
        <Link to="/fees" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 font-medium"><ChevronLeft size={18}/>{t('common.back')}</Link>
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors text-sm">
          <Printer size={16}/> {t('fees.printReceipt')}
        </button>
      </div>

      {/* Receipt */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden print:shadow-none">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center font-black text-lg">DA</div>
                <div>
                  <h1 className="text-xl font-black">DUGSI ACADEMY</h1>
                  <p className="text-indigo-200 text-xs">Mogadishu, Somalia</p>
                </div>
              </div>
              <p className="text-indigo-200 text-xs">+252 61 234 5678 · info@dugsi.edu.so</p>
            </div>
            <div className="text-right">
              <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2 mb-2">
                <p className="text-xs text-indigo-200">PAYMENT RECEIPT</p>
              </div>
              <p className="font-mono font-bold text-lg">{receipt.receipt_no}</p>
              <p className="text-indigo-200 text-sm">{receipt.paid_date ? formatDate(receipt.paid_date) : formatDate(receipt.created_at)}</p>
            </div>
          </div>
        </div>

        <div className="px-8 py-6">
          {/* Status */}
          {receipt.status === 'Paid' && (
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 mb-6">
              <CheckCircle size={18}/> <span className="font-semibold">PAID IN FULL</span>
            </div>
          )}

          {/* Student Info */}
          <div className="grid grid-cols-2 gap-6 mb-6 pb-6 border-b border-slate-100">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Received From</p>
              <p className="font-bold text-slate-800">{receipt.student_name}</p>
              <p className="text-sm font-mono text-indigo-600">{receipt.admission_no}</p>
              <p className="text-sm text-slate-500">{receipt.class_name} {receipt.section_name ? `· ${receipt.section_name}` : ''}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Payment Details</p>
              <p className="text-sm text-slate-700"><span className="text-slate-500">Method:</span> <strong>{receipt.payment_method || 'Cash'}</strong></p>
              <p className="text-sm text-slate-700 mt-1"><span className="text-slate-500">Year:</span> {receipt.academic_year}</p>
            </div>
          </div>

          {/* Fee Table */}
          <table className="w-full mb-6">
            <thead>
              <tr className="bg-slate-50 rounded-xl">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase rounded-l-xl">Description</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Total Amount</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase rounded-r-xl">Paid Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="px-4 py-4 font-medium text-slate-800">{receipt.fee_type_name}</td>
                <td className="px-4 py-4 text-right text-slate-700">{formatCurrency(receipt.amount)}</td>
                <td className="px-4 py-4 text-right font-bold text-emerald-600">{formatCurrency(receipt.paid_amount)}</td>
              </tr>
              {parseFloat(balance) > 0 && (
                <tr className="bg-amber-50">
                  <td className="px-4 py-3 text-sm text-amber-700 font-medium" colSpan={2}>Outstanding Balance</td>
                  <td className="px-4 py-3 text-right font-bold text-amber-700">{formatCurrency(balance)}</td>
                </tr>
              )}
            </tbody>
          </table>

          {receipt.remarks && (
            <div className="bg-slate-50 rounded-xl px-4 py-3 mb-6">
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Remarks</p>
              <p className="text-sm text-slate-700">{receipt.remarks}</p>
            </div>
          )}

          {/* Signature */}
          <div className="flex justify-between pt-6 border-t border-slate-100">
            <div className="text-center"><div className="h-10 border-b border-slate-300 w-32 mb-1"/><p className="text-xs text-slate-500">Received by</p></div>
            <div className="text-center"><div className="h-10 border-b border-slate-300 w-32 mb-1"/><p className="text-xs text-slate-500">Authorized by</p></div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-6">This is a computer-generated receipt. No signature required. — Dugsi Academy</p>
        </div>
      </div>
    </div>
  );
}
