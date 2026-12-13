import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  School,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { formatCurrency, formatDate, getInitials } from '../utils/helpers';

const Dashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // Stats state
  const [stats, setStats] = useState({
    totalStudents: 480,
    totalTeachers: 34,
    totalClasses: 18,
    totalFees: 36450,
  });

  const [attendanceData, setAttendanceData] = useState([
    { day: 'Mon', present: 94, absent: 6 },
    { day: 'Tue', present: 96, absent: 4 },
    { day: 'Wed', present: 91, absent: 9 },
    { day: 'Thu', present: 95, absent: 5 },
    { day: 'Fri', present: 97, absent: 3 },
    { day: 'Sat', present: 88, absent: 12 },
    { day: 'Sun', present: 92, absent: 8 },
  ]);

  const [feeData, setFeeData] = useState([
    { name: 'Collected', value: 36450, color: '#10b981' },
    { name: 'Pending', value: 8900, color: '#f59e0b' },
    { name: 'Overdue', value: 2400, color: '#ef4444' },
  ]);

  const [genderData, setGenderData] = useState([
    { name: 'Male', value: 260, color: '#4f46e5' },
    { name: 'Female', value: 220, color: '#ec4899' },
  ]);

  const [classEnrollment, setClassEnrollment] = useState([
    { name: 'Grade 1', students: 45 },
    { name: 'Grade 2', students: 50 },
    { name: 'Grade 3', students: 42 },
    { name: 'Grade 4', students: 48 },
    { name: 'Grade 5', students: 55 },
    { name: 'Grade 6', students: 40 },
    { name: 'Grade 7', students: 38 },
    { name: 'Grade 8', students: 44 },
  ]);

  const [recentStudents, setRecentStudents] = useState([
    { id: 1, name: 'Abdirahman Ali', admission_no: 'DA-2026-001', class_name: 'Grade 5', section: 'A', status: 'active', created_at: new Date().toISOString() },
    { id: 2, name: 'Hodan Mohamed', admission_no: 'DA-2026-002', class_name: 'Grade 4', section: 'B', status: 'active', created_at: new Date().toISOString() },
    { id: 3, name: 'Khalid Farah', admission_no: 'DA-2026-003', class_name: 'Grade 6', section: 'A', status: 'active', created_at: new Date().toISOString() },
    { id: 4, name: 'Fadumo Hassan', admission_no: 'DA-2026-004', class_name: 'Grade 3', section: 'A', status: 'active', created_at: new Date().toISOString() },
    { id: 5, name: 'Ahmed Jama', admission_no: 'DA-2026-005', class_name: 'Grade 7', section: 'B', status: 'active', created_at: new Date().toISOString() },
  ]);

  const [recentPayments, setRecentPayments] = useState([
    { id: 1, student_name: 'Hodan Mohamed', type: 'Tuition Fee - Term 1', amount: 150, method: 'EVC Plus', status: 'paid', date: new Date().toISOString() },
    { id: 2, student_name: 'Abdirahman Ali', type: 'Bus Service', amount: 45, method: 'Cash', status: 'paid', date: new Date().toISOString() },
    { id: 3, student_name: 'Khalid Farah', type: 'Exam Fee', amount: 30, method: 'Zaad', status: 'paid', date: new Date().toISOString() },
    { id: 4, student_name: 'Yasmin Yusuf', type: 'Tuition Fee - Term 1', amount: 150, method: 'Bank Transfer', status: 'pending', date: new Date().toISOString() },
  ]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, chartsRes] = await Promise.allSettled([
          api.get('/dashboard/stats'),
          api.get('/dashboard/charts'),
        ]);

        if (statsRes.status === 'fulfilled' && statsRes.data) {
          setStats((prev) => ({ ...prev, ...statsRes.data }));
        }
        if (chartsRes.status === 'fulfilled' && chartsRes.data) {
          const d = chartsRes.data;
          if (d.attendance) setAttendanceData(d.attendance);
          if (d.fees) setFeeData(d.fees);
          if (d.gender) setGenderData(d.gender);
          if (d.classes) setClassEnrollment(d.classes);
          if (d.recentStudents) setRecentStudents(d.recentStudents);
          if (d.recentPayments) setRecentPayments(d.recentPayments);
        }
      } catch (err) {
        console.warn('Using initial dashboard data fallback');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 pb-12 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#0f172a] text-white p-6 sm:p-8 shadow-xl overflow-hidden border border-indigo-500/20">
        <div className="absolute right-0 top-0 -mt-6 -mr-6 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 -mb-10 w-60 h-60 bg-indigo-400/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-cyan-200 mb-3 border border-white/15">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Academic Year 2026/2027</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {t('dashboard.welcome')} {user?.name || user?.username || 'Administrator'}! 👋
            </h1>
            <p className="mt-1.5 text-indigo-100/85 text-sm max-w-xl">
              {t('dashboard.overview')}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <Link
              to="/students/add"
              className="px-4 py-2.5 rounded-xl bg-white text-indigo-900 font-bold text-xs sm:text-sm hover:bg-cyan-50 transition-all shadow-md flex items-center gap-2"
            >
              <span>+ {t('students.addStudent')}</span>
            </Link>
            <Link
              to="/attendance/take"
              className="px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-100 font-bold text-xs sm:text-sm border border-cyan-400/30 transition-all flex items-center gap-2"
            >
              <span>{t('attendance.takeAttendance')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Primary StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title={t('dashboard.totalStudents')}
          value={stats.totalStudents}
          icon={GraduationCap}
          color="indigo"
          trend="+12%"
          trendType="positive"
        />
        <StatCard
          title={t('dashboard.totalTeachers')}
          value={stats.totalTeachers}
          icon={Users}
          color="emerald"
          trend="+3"
          trendType="positive"
        />
        <StatCard
          title={t('dashboard.totalClasses')}
          value={stats.totalClasses}
          icon={School}
          color="amber"
          trend="18 Active"
        />
        <StatCard
          title={t('dashboard.totalRevenue')}
          value={formatCurrency(stats.totalFees)}
          icon={DollarSign}
          color="cyan"
          trend="+8.5%"
          trendType="positive"
        />
      </div>

      {/* Charts Section: Attendance (AreaChart) & Fee Status (PieChart) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Trend Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/70 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {t('dashboard.attendanceTrend')}
              </h3>
              <p className="text-xs text-slate-400">Weekly student attendance rate (%)</p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> 94.2% Avg
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} domain={[0, 'auto']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="present"
                  stroke="#0284c7"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#presentGrad)"
                  name="Present"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fee Collection Status Donut */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {t('dashboard.feeDistribution')}
            </h3>
            <p className="text-xs text-slate-400">Term 1 Collection Progress</p>
          </div>

          <div className="h-56 w-full my-auto flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={feeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {feeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => formatCurrency(val)}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4">
            {feeData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-bold text-slate-800">{formatCurrency(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2 Charts: Students per Class & Gender Ratio */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Class Enrollment BarChart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {t('dashboard.studentsPerClass')}
              </h3>
              <p className="text-xs text-slate-400">Class size distribution</p>
            </div>
            <Link to="/classes" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              <span>{t('dashboard.viewAll')}</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classEnrollment} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="classBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="students" fill="url(#classBarGrad)" radius={[8, 8, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender Demographics */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/75 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {t('dashboard.genderRatio')}
            </h3>
            <p className="text-xs text-slate-400">Enrolled student diversity</p>
          </div>

          <div className="h-48 w-full my-auto flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-gender-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-center">
            <div className="p-2.5 rounded-2xl bg-indigo-50/70 border border-indigo-100">
              <p className="text-xs text-indigo-700 font-medium">{genderData[0]?.name || 'Male'}</p>
              <p className="text-lg font-bold text-indigo-900 mt-0.5">{genderData[0]?.value ?? 0}</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-pink-50/70 border border-pink-100">
              <p className="text-xs text-pink-700 font-medium">{genderData[1]?.name || 'Female'}</p>
              <p className="text-lg font-bold text-pink-900 mt-0.5">{genderData[1]?.value ?? 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tables Section: Recent Enrolled Students & Recent Fee Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Students */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/75 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {t('dashboard.recentStudents')}
              </h3>
              <p className="text-xs text-slate-400">Newly registered profiles</p>
            </div>
            <Link
              to="/students"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>{t('dashboard.viewAll')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3 rounded-l-xl">Student</th>
                  <th className="py-2.5 px-3">Adm No</th>
                  <th className="py-2.5 px-3">Class</th>
                  <th className="py-2.5 px-3 rounded-r-xl">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-3 flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white font-bold flex items-center justify-center text-[10px]">
                        {getInitials(s.name)}
                      </div>
                      <span className="font-semibold text-slate-800">{s.name}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-mono">{s.admission_no}</td>
                    <td className="py-3 px-3 text-slate-600">
                      {s.class_name} {s.section && `(${s.section})`}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={s.status} size="xs" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/75 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {t('dashboard.recentPayments')}
              </h3>
              <p className="text-xs text-slate-400">Latest financial receipts</p>
            </div>
            <Link
              to="/fees"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>{t('dashboard.viewAll')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3 rounded-l-xl">Student</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3 rounded-r-xl">Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-800">{p.student_name}</td>
                    <td className="py-3 px-3 text-slate-500 truncate max-w-[120px]">{p.type}</td>
                    <td className="py-3 px-3 font-bold text-emerald-600">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[10px]">
                        {p.method}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
