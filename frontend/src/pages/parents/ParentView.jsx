import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Pencil, GraduationCap, Phone, Mail, MapPin, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { getInitials } from '../../utils/helpers';

const relationColors = { Father: 'from-blue-500 to-indigo-600', Mother: 'from-pink-500 to-rose-600', Guardian: 'from-violet-500 to-purple-600' };

export default function ParentView() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [parent, setParent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/parents/${id}`).then(r => setParent(r.data.data))
      .catch(() => { toast.error('Parent not found'); navigate('/parents'); }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"/></div>;
  if (!parent) return null;

  const color = relationColors[parent.relation] || 'from-violet-500 to-purple-600';

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/parents" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 font-medium"><ChevronLeft size={18}/>{t('common.back')}</Link>
        <Link to={`/parents/edit/${id}`} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Pencil size={16}/>{t('common.edit')}</Link>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-violet-600 to-purple-600"/>
        <div className="px-8 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-12 mb-6">
            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center text-white text-xl font-bold shadow-lg flex-shrink-0 ring-4 ring-white`}>
              {getInitials(`${parent.first_name} ${parent.last_name}`)}
            </div>
            <div className="pb-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-800">{parent.first_name} {parent.last_name}</h1>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-100 text-violet-700">{parent.relation}</span>
              </div>
              {parent.account_status !== undefined && (
                <p className="text-sm text-slate-500 mt-1">Portal: {parent.username ? <span className="text-emerald-600 font-medium">Active ({parent.username})</span> : <span className="text-slate-400">No account</span>}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { icon: <Phone size={16}/>, label: t('common.phone'), value: parent.phone || '-' },
              { icon: <Mail size={16}/>, label: t('common.email'), value: parent.email || '-' },
              { icon: <Briefcase size={16}/>, label: t('parents.occupation'), value: parent.occupation || '-' },
              { icon: <MapPin size={16}/>, label: t('common.address'), value: parent.address || '-', full: true },
            ].map(item => (
              <div key={item.label} className={`${item.full ? 'md:col-span-2' : ''} flex items-start gap-3 p-4 bg-slate-50 rounded-xl`}>
                <div className="p-2 bg-violet-100 text-violet-600 rounded-lg mt-0.5">{item.icon}</div>
                <div><p className="text-xs text-slate-500 uppercase tracking-wide">{item.label}</p><p className="font-medium text-slate-700 mt-0.5">{item.value}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Children */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h3 className="text-base font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <GraduationCap size={18} className="text-indigo-500"/> {t('parents.children')} ({parent.children?.length || 0})
        </h3>
        {!parent.children || parent.children.length === 0 ? (
          <p className="text-slate-400 text-sm">No children linked to this parent</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {parent.children.map(child => (
              <Link key={child.id} to={`/students/view/${child.id}`} className="flex items-center gap-4 p-4 bg-slate-50 hover:bg-indigo-50 rounded-xl transition-colors group">
                <div className="w-11 h-11 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {getInitials(`${child.first_name} ${child.last_name}`)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 group-hover:text-indigo-700 truncate">{child.first_name} {child.last_name}</p>
                  <p className="text-sm text-slate-500">{child.class_name} {child.section_name ? `· ${child.section_name}` : ''}</p>
                  <p className="text-xs font-mono text-indigo-500">{child.admission_no}</p>
                </div>
                <StatusBadge status={child.status}/>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
