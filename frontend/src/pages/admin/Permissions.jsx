import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Lock, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const MODULES = ['students', 'teachers', 'classes', 'attendance', 'examinations', 'fees', 'parents', 'timetable', 'reports', 'settings'];
const ROLES = ['admin', 'teacher', 'parent'];

export default function Permissions() {
  const { i18n } = useTranslation();
  const { refreshPermissions } = useAuth();
  const isSo = i18n.language?.startsWith('so');
  const [selectedRole, setSelectedRole] = useState('teacher');
  const [matrix, setMatrix] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/permissions')
      .then((r) => setMatrix(r.data.data || []))
      .catch(() => toast.error('Failed to load permissions'))
      .finally(() => setLoading(false));
  }, []);

  const getRule = (role, mod) =>
    matrix.find((m) => m.role === role && m.module === mod) || {
      role, module: mod, can_view: 0, can_create: 0, can_edit: 0, can_delete: 0,
    };

  const toggle = (mod, field) => {
    setMatrix((prev) => {
      const idx = prev.findIndex((m) => m.role === selectedRole && m.module === mod);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], [field]: copy[idx][field] ? 0 : 1 };
        return copy;
      }
      return [...prev, { role: selectedRole, module: mod, can_view: 0, can_create: 0, can_edit: 0, can_delete: 0, [field]: 1 }];
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/permissions', { permissions: matrix });
      await refreshPermissions();
      toast.success(isSo ? 'Ogolaanshaha waa la kaydiyay!' : 'Permissions updated successfully!');
    } catch {
      toast.error('Failed to save permissions');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isSo ? 'Ogolaanshaha Isticmaalayaasha (Permissions)' : 'User Permissions (RBAC)'}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {isSo ? 'Xadid waxa uu doorkasta (Admin, Teacher, Parent) arki karo ama beddeli karo' : 'Control module-level view, create, edit, and delete access per role'}
          </p>
        </div>
        <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-semibold text-sm">
          <Save size={16} /> {saving ? 'Saving...' : isSo ? 'Kaydi Ogolaanshaha' : 'Save Permissions'}
        </button>
      </div>

      {/* Role Tabs */}
      <div className="flex gap-2 bg-white p-2 rounded-2xl border border-slate-200/70 w-fit">
        {ROLES.map((r) => (
          <button
            key={r}
            onClick={() => setSelectedRole(r)}
            className={`px-5 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
              selectedRole === r ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Matrix Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase">Module</th>
                {['View', 'Create', 'Edit', 'Delete'].map((col) => (
                  <th key={col} className="text-center px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">Loading...</td></tr>
              ) : (
                MODULES.map((mod) => {
                  const rule = getRule(selectedRole, mod);
                  return (
                    <tr key={mod} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="px-6 py-3.5 font-semibold text-slate-800 capitalize flex items-center gap-2">
                        <Lock size={14} className="text-indigo-500" /> {mod}
                      </td>
                      {['can_view', 'can_create', 'can_edit', 'can_delete'].map((field) => (
                        <td key={field} className="px-6 py-3.5 text-center">
                          <input
                            type="checkbox"
                            checked={!!rule[field]}
                            onChange={() => toggle(mod, field)}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
