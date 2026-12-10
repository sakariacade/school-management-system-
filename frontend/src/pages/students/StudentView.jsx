import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Pencil, GraduationCap, Phone, Mail, MapPin, Calendar, Droplets, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, getInitials } from '../../utils/helpers';

const avatarColors = ['from-indigo-500 to-purple-600','from-emerald-500 to-teal-600','from-amber-500 to-orange-600','from-rose-500 to-pink-600','from-cyan-500 to-blue-600'];

export default function StudentView() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    api.get(`/students/${id}`).then(r => setStudent(r.data.data)).catch(() => { toast.error('Student not found'); navigate('/students'); }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600" /></div>;
  if (!student) return null;

  const att = student.attendance_summary || { present: 0, absent: 0, late: 0, total: 0 };
  const attPct = att.total > 0 ? Math.round((att.present / att.total) * 100) : 0;
  const color = avatarColors[student.id % avatarColors.length];
  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (attPct / 100) * circumference;

  const tabs = [
    { id: 'personal', label: t('students.personalInfo') },
    { id: 'academic', label: t('students.academicInfo') },
    { id: 'parent', label: t('students.parentInfo') },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Link to="/students" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 font-medium transition-colors">
          <ChevronLeft size={18} /> {t('common.back')}
        </Link>
        <div className="flex items-center gap-2.5">
          <Link to={`/students/id-card/${id}`} className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
            ID Card
          </Link>
          <Link to={`/students/edit/${id}`} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
            <Pencil size={16} /> {t('common.edit')}
          </Link>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-indigo-600 to-purple-600" />
        <div className="px-8 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-14 mb-6">
            <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center text-white text-2xl font-bold shadow-lg flex-shrink-0 ring-4 ring-white`}>
              {getInitials(`${student.first_name} ${student.last_name}`)}
            </div>
            <div className="pb-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-800">{student.first_name} {student.last_name}</h1>
                <StatusBadge status={student.status} />
              </div>
              <p className="text-indigo-600 font-mono font-medium mt-1">{student.admission_no}</p>
              <p className="text-slate-500 text-sm mt-1">{student.class_name} {student.section_name && `• Section ${student.section_name}`}</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Class</p><p className="font-semibold text-slate-700 mt-1">{student.class_name || '-'}</p></div>
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Section</p><p className="font-semibold text-slate-700 mt-1">{student.section_name || '-'}</p></div>
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Gender</p><p className="font-semibold text-slate-700 mt-1">{student.gender || '-'}</p></div>
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Blood Group</p><p className="font-semibold text-slate-700 mt-1">{student.blood_group || '-'}</p></div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-200 mb-6">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'personal' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { icon: <Calendar size={16} />, label: 'Date of Birth', value: student.dob ? formatDate(student.dob) : '-' },
                { icon: <Droplets size={16} />, label: 'Blood Group', value: student.blood_group || '-' },
                { icon: <Phone size={16} />, label: 'Phone', value: student.phone || '-' },
                { icon: <Mail size={16} />, label: 'Email', value: student.email || '-' },
                { icon: <MapPin size={16} />, label: 'Address', value: student.address || '-', full: true },
              ].map(item => (
                <div key={item.label} className={`${item.full ? 'md:col-span-2' : ''} flex items-start gap-3 p-4 bg-slate-50 rounded-xl`}>
                  <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg mt-0.5">{item.icon}</div>
                  <div><p className="text-xs text-slate-500 uppercase tracking-wide">{item.label}</p><p className="font-medium text-slate-700 mt-0.5">{item.value}</p></div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'academic' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { label: 'Admission No', value: student.admission_no },
                { label: 'Class', value: student.class_name || '-' },
                { label: 'Section', value: student.section_name || '-' },
                { label: 'Admission Date', value: student.admission_date ? formatDate(student.admission_date) : '-' },
                { label: 'Status', value: <StatusBadge status={student.status} /> },
              ].map(item => (
                <div key={item.label} className="p-4 bg-slate-50 rounded-xl">
                  <p className="text-xs text-slate-500 uppercase tracking-wide">{item.label}</p>
                  <div className="font-medium text-slate-700 mt-1">{item.value}</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'parent' && (
            student.parent_id ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[
                  { label: 'Name', value: `${student.parent_first_name || ''} ${student.parent_last_name || ''}`.trim() || '-' },
                  { label: 'Relation', value: student.parent_relation || '-' },
                  { label: 'Phone', value: student.parent_phone || '-' },
                  { label: 'Email', value: student.parent_email || '-' },
                  { label: 'Occupation', value: student.parent_occupation || '-' },
                  { label: 'Address', value: student.parent_address || '-' },
                ].map(item => (
                  <div key={item.label} className="p-4 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500 uppercase tracking-wide">{item.label}</p>
                    <p className="font-medium text-slate-700 mt-1">{item.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <Users size={48} className="mx-auto mb-3 opacity-30" />
                <p>No parent linked to this student</p>
              </div>
            )
          )}
        </div>
      </div>

      {/* Attendance + Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Attendance Summary */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="text-base font-semibold text-slate-700 mb-5">{t('students.attendanceSummary')}</h3>
          <div className="flex items-center gap-6">
            <div className="relative w-24 h-24 flex-shrink-0">
              <svg viewBox="0 0 80 80" className="transform -rotate-90 w-24 h-24">
                <circle cx="40" cy="40" r="36" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                <circle cx="40" cy="40" r="36" fill="none" stroke={attPct >= 90 ? '#10b981' : attPct >= 75 ? '#f59e0b' : '#f43f5e'}
                  strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={dashOffset} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-slate-800">{attPct}%</span>
              </div>
            </div>
            <div className="space-y-3 flex-1">
              {[{ label: 'Present', value: att.present, color: 'emerald' },
                { label: 'Absent', value: att.absent, color: 'rose' },
                { label: 'Late', value: att.late, color: 'amber' }].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full bg-${item.color}-500`} />
                    <span className="text-sm text-slate-600">{item.label}</span>
                  </div>
                  <span className="font-semibold text-slate-700">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Results */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="text-base font-semibold text-slate-700 mb-4">{t('students.examResults')}</h3>
          {(!student.recent_results || student.recent_results.length === 0) ? (
            <div className="text-center py-8 text-slate-400 text-sm">No results yet</div>
          ) : (
            <div className="space-y-2 overflow-y-auto max-h-48">
              {student.recent_results.map((r, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{r.subject_name}</p>
                    <p className="text-xs text-slate-400">{r.exam_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-700">{r.marks_obtained}/{r.max_marks}</p>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${r.grade === 'F' ? 'bg-rose-100 text-rose-600' : r.grade?.startsWith('A') ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>{r.grade}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
