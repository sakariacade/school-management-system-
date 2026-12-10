import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Printer, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate, getInitials } from '../../utils/helpers';
import { encodeCode128B } from '../../utils/barcode';

export default function StudentIdCard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isSo = i18n.language?.startsWith('so');
  const [students, setStudents] = useState([]);
  const [student, setStudent] = useState(null);
  const [settings, setSettings] = useState({
    school_name: 'Dugsi Academy',
    phone: '+252 61 5000000',
    address: 'Mogadishu, Somalia',
    logo_text: 'DA',
  });
  const [activeYear, setActiveYear] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/students', { params: { limit: 200 } }),
      api.get('/settings').catch(() => ({ data: { data: null } })),
      api.get('/academic-years').catch(() => ({ data: { data: [] } })),
    ])
      .then(([sRes, cfgRes, ayRes]) => {
        const list = sRes.data?.data || [];
        setStudents(list);
        if (cfgRes.data?.data) setSettings((prev) => ({ ...prev, ...cfgRes.data.data }));

        const years = ayRes.data?.data || [];
        const current = years.find((y) => y.is_current === 1 || y.is_current === true || y.status === 'active') || years[0] || null;
        setActiveYear(current);

        const target = id ? list.find((x) => String(x.id) === String(id)) : list[0];
        setStudent(target || list[0] || null);
      })
      .catch(() => toast.error('Failed to load student data'))
      .finally(() => setLoading(false));
  }, [id]);

  const barcode = useMemo(() => {
    if (!student?.admission_no) return null;
    return encodeCode128B(student.admission_no);
  }, [student?.admission_no]);

  const yearLabel = activeYear?.name || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`;
  const validUntil = activeYear?.end_date ? formatDate(activeYear.end_date) : yearLabel;

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <Link to="/students" className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50">
            <ChevronLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {isSo ? 'Kaarka Aqoonsiga Ardayga (ID Card)' : 'Student ID Card'}
            </h1>
            <p className="text-slate-500 text-sm">
              {isSo ? 'Dooro arday kaddibna daabac kaarka' : 'Select a student and print official school ID card'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={student?.id || ''}
            onChange={(e) => navigate(`/students/id-card/${e.target.value}`)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.first_name} {s.last_name} ({s.admission_no})
              </option>
            ))}
          </select>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm"
          >
            <Printer size={16} /> {isSo ? 'Daabac' : 'Print ID Card'}
          </button>
        </div>
      </div>

      {!student ? (
        <div className="bg-white rounded-2xl p-12 text-center text-slate-400">
          <CreditCard size={48} className="mx-auto mb-2 opacity-30" />
          <p>No students available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center py-4">
          {/* FRONT OF ID CARD */}
          <div className="w-[340px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 print:shadow-none">
            <div className="bg-gradient-to-r from-[#1e1b4b] via-indigo-700 to-blue-600 px-5 py-4 text-white flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center font-black text-lg ring-1 ring-white/30">
                {settings.logo_text || 'DA'}
              </div>
              <div>
                <h2 className="font-black text-base tracking-wide uppercase leading-tight">{settings.school_name}</h2>
                <p className="text-[11px] text-cyan-200">OFFICIAL STUDENT IDENTITY CARD</p>
              </div>
            </div>

            <div className="p-6 text-center space-y-4">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white text-2xl font-extrabold flex items-center justify-center mx-auto shadow-lg ring-4 ring-indigo-50">
                {getInitials(`${student.first_name} ${student.last_name}`)}
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {student.first_name} {student.last_name}
                </h3>
                <p className="text-xs font-mono font-bold text-indigo-600 mt-0.5">{student.admission_no}</p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 text-left space-y-2 text-xs border border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Class / Section:</span>
                  <strong className="text-slate-800">
                    {student.class_name} {student.section_name ? `(${student.section_name})` : ''}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Gender:</span>
                  <strong className="text-slate-800">{student.gender || '-'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Blood Group:</span>
                  <strong className="text-rose-600">{student.blood_group || '-'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">DOB:</span>
                  <strong className="text-slate-800">{student.dob ? formatDate(student.dob) : '-'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Academic Year:</span>
                  <strong className="text-indigo-700">{yearLabel}</strong>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-white px-5 py-2.5 flex items-center justify-between text-[11px]">
              <span>Valid Until: {validUntil}</span>
              <span className="text-cyan-300 font-semibold">STUDENT</span>
            </div>
          </div>

          {/* BACK OF ID CARD */}
          <div className="w-[340px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col justify-between print:shadow-none">
            <div className="bg-slate-900 px-5 py-3 text-white text-center text-xs font-bold tracking-wider uppercase">
              Emergency & School Information
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-600 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <p><strong className="text-slate-800">Parent / Guardian:</strong> {student.parent_name || '-'}</p>
                <p><strong className="text-slate-800">Emergency Phone:</strong> {student.parent_phone || student.phone || '-'}</p>
                <p><strong className="text-slate-800">Address:</strong> {student.address || settings.address}</p>
              </div>

              <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-3 text-[11px] text-indigo-900 leading-relaxed">
                If this card is found, please return it to <strong>{settings.school_name}</strong> ({settings.address}) or call{' '}
                <strong>{settings.phone}</strong>.
              </div>

              {/* Scannable Code 128B Barcode generated from student.admission_no */}
              {barcode && (
                <div className="pt-2 text-center bg-white rounded-xl p-2 border border-slate-100">
                  <svg
                    viewBox={`0 0 ${barcode.totalWidth} 44`}
                    className="w-full h-12 mx-auto"
                    preserveAspectRatio="none"
                    role="img"
                    aria-label={`Code 128 barcode for ${barcode.encodedText}`}
                  >
                    <rect x="0" y="0" width={barcode.totalWidth} height="44" fill="#ffffff" />
                    {barcode.bars.map((b, idx) => (
                      <rect key={idx} x={b.x} y="2" width={b.width} height="40" fill="#0f172a" />
                    ))}
                  </svg>
                  <p className="font-mono text-[11px] tracking-widest text-slate-700 mt-1 font-semibold">
                    {barcode.encodedText}
                  </p>
                </div>
              )}

              <div className="flex justify-between items-end pt-3 border-t border-slate-100">
                <div>
                  <div className="w-24 border-b border-slate-400 mb-1" />
                  <p className="text-[10px] text-slate-400">Principal Signature</p>
                </div>
                <span className="text-[10px] font-semibold text-indigo-600">{settings.school_name}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
