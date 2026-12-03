import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Pencil, BookOpen, Calendar, DollarSign, Phone, Mail, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatCurrency, getInitials } from '../../utils/helpers';

const colors = ['from-indigo-500 to-purple-600','from-emerald-500 to-teal-600','from-amber-500 to-orange-600','from-rose-500 to-pink-600'];

export default function TeacherView() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    api.get(`/teachers/${id}`).then(r => setTeacher(r.data.data))
      .catch(() => { toast.error('Teacher not found'); navigate('/teachers'); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;
  if (!teacher) return null;
  const color = colors[teacher.id % colors.length];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/teachers" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 font-medium"><ChevronLeft size={18}/> {t('common.back')}</Link>
        <Link to={`/teachers/edit/${id}`} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Pencil size={16}/> {t('common.edit')}</Link>
      </div>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-emerald-600 to-teal-600"/>
        <div className="px-8 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-14 mb-6">
            <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center text-white text-2xl font-bold shadow-lg flex-shrink-0 ring-4 ring-white`}>
              {getInitials(`${teacher.first_name} ${teacher.last_name}`)}
            </div>
            <div className="pb-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-800">{teacher.first_name} {teacher.last_name}</h1>
                <StatusBadge status={teacher.status}/>
              </div>
              <p className="text-emerald-600 font-mono font-medium mt-1">{teacher.employee_id}</p>
              <p className="text-slate-500 text-sm mt-1">{teacher.qualification || 'Teacher'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Experience</p><p className="font-semibold text-slate-700 mt-1">{teacher.experience || 0} yrs</p></div>
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Salary</p><p className="font-semibold text-emerald-600 mt-1">{teacher.salary ? formatCurrency(teacher.salary) : '-'}</p></div>
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Subjects</p><p className="font-semibold text-slate-700 mt-1">{teacher.subjects?.length || 0}</p></div>
            <div className="text-center"><p className="text-xs text-slate-500 uppercase tracking-wide">Gender</p><p className="font-semibold text-slate-700 mt-1">{teacher.gender || '-'}</p></div>
          </div>

          <div className="flex border-b border-slate-200 mb-6">
            {[{ id:'personal', label: t('teachers.personalInfo') },{ id:'professional', label: t('teachers.professionalInfo') }].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'personal' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { icon: <Calendar size={16}/>, label: 'Date of Birth', value: teacher.dob ? formatDate(teacher.dob) : '-' },
                { icon: <Phone size={16}/>, label: 'Phone', value: teacher.phone || '-' },
                { icon: <Mail size={16}/>, label: 'Email', value: teacher.email || '-' },
                { icon: <MapPin size={16}/>, label: 'Address', value: teacher.address || '-', full: true },
              ].map(item => (
                <div key={item.label} className={`${item.full ? 'md:col-span-2' : ''} flex items-start gap-3 p-4 bg-slate-50 rounded-xl`}>
                  <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg mt-0.5">{item.icon}</div>
                  <div><p className="text-xs text-slate-500 uppercase tracking-wide">{item.label}</p><p className="font-medium text-slate-700 mt-0.5">{item.value}</p></div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'professional' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { icon: <BookOpen size={16}/>, label: 'Qualification', value: teacher.qualification || '-' },
                { icon: <Calendar size={16}/>, label: 'Join Date', value: teacher.join_date ? formatDate(teacher.join_date) : '-' },
                { icon: <DollarSign size={16}/>, label: 'Salary', value: teacher.salary ? formatCurrency(teacher.salary) : '-' },
                { icon: <BookOpen size={16}/>, label: 'Experience', value: `${teacher.experience || 0} years` },
              ].map(item => (
                <div key={item.label} className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
                  <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg mt-0.5">{item.icon}</div>
                  <div><p className="text-xs text-slate-500 uppercase tracking-wide">{item.label}</p><p className="font-medium text-slate-700 mt-0.5">{item.value}</p></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Assigned Subjects */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h3 className="text-base font-semibold text-slate-700 mb-4">{t('teachers.subjects')}</h3>
        {(!teacher.subjects || teacher.subjects.length === 0) ? (
          <p className="text-slate-400 text-sm">No subjects assigned</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {teacher.subjects.map(s => (
              <span key={s.id} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium">{s.subject_name} <span className="text-indigo-400">· {s.class_name}</span></span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
