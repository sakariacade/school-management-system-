import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, Send, CheckCheck, Trash2, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/helpers';

const typeColors = {
  info: 'bg-blue-50 text-blue-700 border-blue-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  urgent: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function Notifications() {
  const { i18n } = useTranslation();
  const isSo = i18n.language?.startsWith('so');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', message: '', target_role: 'all', type: 'info' });
  const [sending, setSending] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setItems(data.data || []);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.title || !form.message) {
      toast.error('Title and message are required');
      return;
    }
    setSending(true);
    try {
      await api.post('/notifications', form);
      toast.success(isSo ? 'Ogeysiiska waa la diray!' : 'Notification sent!');
      setForm({ title: '', message: '', target_role: 'all', type: 'info' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    load();
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    toast.success('All marked as read');
    load();
  };

  const remove = async (id) => {
    await api.delete(`/notifications/${id}`);
    load();
  };

  const inp = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isSo ? 'Ogeysiisyada (Notifications)' : 'Notifications & Announcements'}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {isSo ? 'U dir fariimo macallimiinta, waalidiinta, ama dhammaan iskuulka' : 'Broadcast announcements and manage alerts'}
          </p>
        </div>
        <button onClick={markAllRead} className="inline-flex items-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-semibold">
          <CheckCheck size={16} /> {isSo ? 'Dhammaan u Calaamadee in la Akhriyay' : 'Mark All Read'}
        </button>
      </div>

      {/* Broadcast Form */}
      <form onSubmit={handleSend} className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6 space-y-4">
        <h2 className="font-bold text-slate-800 flex items-center gap-2"><Send size={17} className="text-indigo-600" /> {isSo ? 'Dir Ogeysiis Cusub' : 'Send New Announcement'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="text" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Title*" className={inp} />
          <select value={form.target_role} onChange={(e) => setForm((f) => ({ ...f, target_role: e.target.value }))} className={inp + ' bg-white'}>
            <option value="all">All Users</option>
            <option value="admin">Admins</option>
            <option value="teacher">Teachers</option>
            <option value="parent">Parents</option>
          </select>
          <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className={inp + ' bg-white'}>
            <option value="info">Info</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <textarea value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} rows={2} placeholder="Message*" className={inp + ' resize-none'} />
        <div className="flex justify-end">
          <button type="submit" disabled={sending} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
            <Send size={15} /> {sending ? 'Sending...' : isSo ? 'Dir Ogeysiiska' : 'Send Notification'}
          </button>
        </div>
      </form>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-400">Loading...</div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-400">
            <Bell size={40} className="mx-auto mb-2 opacity-30" />
            <p>No notifications</p>
          </div>
        ) : (
          items.map((n) => (
            <div key={n.id} className={`bg-white rounded-2xl p-5 border transition-all flex items-start justify-between gap-4 ${n.is_read ? 'border-slate-200/70 opacity-80' : 'border-indigo-300 shadow-sm'}`}>
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {!n.is_read && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                  <h3 className="font-bold text-slate-800">{n.title}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${typeColors[n.type] || typeColors.info}`}>{n.type}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 capitalize">To: {n.target_role}</span>
                </div>
                <p className="text-sm text-slate-600">{n.message}</p>
                <p className="text-xs text-slate-400">{formatDate(n.created_at)} · by {n.created_by}</p>
              </div>
              <div className="flex items-center gap-1.5">
                {!n.is_read && (
                  <button onClick={() => markRead(n.id)} className="p-2 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100" title="Mark read">
                    <Check size={15} />
                  </button>
                )}
                <button onClick={() => remove(n.id)} className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100" title="Delete">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
