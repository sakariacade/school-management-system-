import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function FeeForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ student_id: '', fee_type_id: '', amount: '', paid_amount: '0', due_date: '', payment_method: 'Cash', academic_year: '2024-2025', remarks: '' });
  const [students, setStudents] = useState([]);
  const [feeTypes, setFeeTypes] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => {
    api.get('/fee-types').then(r => setFeeTypes(r.data.data || [])).catch(() => {});
    api.get('/students', { params: { limit: 500 } }).then(r => setStudents(r.data.data || [])).catch(() => {});
  }, []);

  const handleFeeTypeChange = (id) => {
    const ft = feeTypes.find(f => f.id === parseInt(id));
    setForm(f => ({ ...f, fee_type_id: id, amount: ft ? ft.amount : '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.student_id || !form.fee_type_id || !form.amount) { toast.error('Student, fee type and amount are required'); return; }
    setSubmitting(true);
    try {
      await api.post('/fees', form);
      toast.success('Fee record created');
      navigate('/fees');
    } catch (err) { toast.error(err.response?.data?.message || 'An error occurred'); }
    finally { setSubmitting(false); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inp = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm';

  const filteredStudents = students.filter(s =>
    `${s.first_name} ${s.last_name} ${s.admission_no}`.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/fees" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"><ChevronLeft size={20}/></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('fees.recordPayment')}</h1>
          <p className="text-slate-500 text-sm mt-0.5">Create a new fee record</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-2xl shadow-md p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Search Student <span className="text-rose-500">*</span></label>
            <input type="text" value={studentSearch} onChange={e => setStudentSearch(e.target.value)} placeholder="Type name or admission no..." className={inp}/>
            {studentSearch && (
              <div className="mt-1 border border-slate-200 rounded-xl max-h-48 overflow-y-auto">
                {filteredStudents.slice(0, 10).map(s => (
                  <button key={s.id} type="button" onClick={() => { set('student_id', s.id); setStudentSearch(`${s.first_name} ${s.last_name} (${s.admission_no})`); }}
                    className={`w-full text-left px-4 py-2.5 hover:bg-indigo-50 text-sm ${form.student_id === s.id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-700'}`}>
                    {s.first_name} {s.last_name} — <span className="font-mono text-xs">{s.admission_no}</span> — {s.class_name}
                  </button>
                ))}
                {filteredStudents.length === 0 && <p className="px-4 py-3 text-sm text-slate-400">No students found</p>}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('fees.feeType')} <span className="text-rose-500">*</span></label>
            <select value={form.fee_type_id} onChange={e => handleFeeTypeChange(e.target.value)} className={inp}>
              <option value="">Select Fee Type</option>
              {feeTypes.map(ft => <option key={ft.id} value={ft.id}>{ft.name} — ${ft.amount}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.amount')} <span className="text-rose-500">*</span></label>
              <input type="number" min="0" step="0.01" value={form.amount} onChange={e => set('amount', e.target.value)} className={inp} placeholder="0.00"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('fees.paidAmount')}</label>
              <input type="number" min="0" step="0.01" value={form.paid_amount} onChange={e => set('paid_amount', e.target.value)} className={inp} placeholder="0.00"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('fees.dueDate')}</label>
              <input type="date" value={form.due_date} onChange={e => set('due_date', e.target.value)} className={inp}/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('fees.paymentMethod')}</label>
              <select value={form.payment_method} onChange={e => set('payment_method', e.target.value)} className={inp}>
                <option value="Cash">{t('fees.cash')}</option>
                <option value="Bank">{t('fees.bank')}</option>
                <option value="Mobile">{t('fees.mobile')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('fees.academicYear')}</label>
              <input type="text" value={form.academic_year} onChange={e => set('academic_year', e.target.value)} className={inp} placeholder="2024-2025"/>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('common.remarks')}</label>
            <textarea value={form.remarks} onChange={e => set('remarks', e.target.value)} rows={2} className={inp + ' resize-none'} placeholder="Optional remarks..."/>
          </div>
        </div>

        <div className="flex gap-3 justify-end mt-6">
          <Link to="/fees" className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium">{t('common.cancel')}</Link>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
            {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"/> : <Save size={16}/>}
            {t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
