import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Briefcase, ClipboardList, Flag, UserCheck, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import { getStatusBadgeStyle } from '../../utils/formatters';

const PIE_COLORS = ['#635BFF', '#22D3EE', '#10B981', '#F59E0B', '#EF4444', '#64748B'];

const AdminOverviewPage = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load admin overview.'))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <DashboardSkeleton />;

  const stats = data?.stats || {};
  const cards = [
    { label: 'Registered Students', value: stats.totalStudents || 0, icon: Users, color: 'text-[#635BFF] bg-indigo-50 dark:bg-indigo-950/60', to: '/admin/students' },
    { label: 'Active Recruiters', value: stats.totalRecruiters || 0, icon: UserCheck, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60 dark:text-[#22D3EE]', to: '/admin/recruiters' },
    { label: 'Total Job Listings', value: stats.totalJobs || 0, icon: Briefcase, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60', to: '/admin/jobs' },
    { label: 'Total Applications', value: stats.totalApplications || 0, icon: ClipboardList, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60', to: '/admin/jobs' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
          Platform Administration
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitor platform growth, approve job postings, and moderate community reports.
        </p>
      </div>

      {/* Action Alerts */}
      {(stats.pendingJobsCount > 0 || stats.openReportsCount > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stats.pendingJobsCount > 0 && (
            <Link
              to="/admin/jobs"
              className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="text-sm font-bold text-[#101828] dark:text-white">
                    {stats.pendingJobsCount} Pending Job Approval(s)
                  </p>
                  <p className="text-xs text-slate-500">Review and approve newly submitted job listings.</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#635BFF]">Review &rarr;</span>
            </Link>
          )}
          {stats.openReportsCount > 0 && (
            <Link
              to="/admin/reports"
              className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Flag className="w-5 h-5 text-rose-600" />
                <div>
                  <p className="text-sm font-bold text-[#101828] dark:text-white">
                    {stats.openReportsCount} Open Platform Report(s)
                  </p>
                  <p className="text-xs text-slate-500">Investigate flagged jobs or content.</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-rose-600">Inspect &rarr;</span>
            </Link>
          )}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} to={c.to} className="saas-card p-5 hover:border-[#635BFF]/40">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="font-display text-3xl font-bold text-[#101828] dark:text-white">{c.value}</p>
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="saas-card p-6">
          <h2 className="font-display font-bold text-base text-[#101828] dark:text-white mb-4">
            Jobs by Category
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.charts?.jobsByCategory || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.4} />
                <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#635BFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-6">
          <h2 className="font-display font-bold text-base text-[#101828] dark:text-white mb-4">
            Applications Distribution
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.charts?.applicationsByStatus || []}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label={({ status, count }) => `${status}: ${count}`}
                >
                  {(data?.charts?.applicationsByStatus || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="saas-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-[#101828] dark:text-white">Recent Job Listings</h2>
            <Link to="/admin/jobs" className="text-xs font-semibold text-[#635BFF]">Manage &rarr;</Link>
          </div>
          <div className="space-y-3">
            {(data?.recentJobs || []).map((j) => (
              <div key={j._id} className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="min-w-0">
                  <p className="font-semibold text-[#101828] dark:text-white truncate">{j.title}</p>
                  <p className="text-slate-500">{j.company?.name}</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full font-semibold capitalize ${getStatusBadgeStyle(j.moderationStatus)}`}>
                  {j.moderationStatus}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="saas-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-[#101828] dark:text-white">Recent Users</h2>
            <Link to="/admin/students" className="text-xs font-semibold text-[#635BFF]">Manage &rarr;</Link>
          </div>
          <div className="space-y-3">
            {(data?.recentUsers || []).map((u) => (
              <div key={u._id} className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="min-w-0">
                  <p className="font-semibold text-[#101828] dark:text-white truncate">{u.name}</p>
                  <p className="text-slate-500">{u.email}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full font-semibold capitalize bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
