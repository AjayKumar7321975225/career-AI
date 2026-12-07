import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, PlusCircle, UserCheck, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import { formatRelativeDate, getStatusBadgeStyle } from '../../utils/formatters';

const RecruiterOverviewPage = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/recruiter/dashboard')
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load recruiter analytics.'))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <DashboardSkeleton />;

  const stats = data?.stats || {};
  const cards = [
    { label: 'Active Jobs', value: stats.activeJobs || 0, icon: Briefcase, color: 'text-[#635BFF] bg-indigo-50 dark:bg-indigo-950/60', to: '/recruiter/jobs' },
    { label: 'Total Applicants', value: stats.totalApplicants || 0, icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60', to: '/recruiter/applicants' },
    { label: 'Shortlisted Candidates', value: stats.shortlistedCandidates || 0, icon: UserCheck, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60', to: '/recruiter/applicants' },
    { label: 'Interviews Scheduled', value: stats.interviewsScheduled || 0, icon: Calendar, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60 dark:text-[#22D3EE]', to: '/recruiter/applicants' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Recruiter Command Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {data?.company?.name ? `${data.company.name} • ` : ''}Track hiring pipeline, applicants, and job performance.
          </p>
        </div>
        <Link to="/recruiter/post-job" className="btn-primary self-start">
          <PlusCircle className="w-4 h-4" />
          Post New Job
        </Link>
      </div>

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
            Candidate Pipeline by Stage
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.pipelineChart || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.4} />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" name="Candidates" fill="#635BFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-6">
          <h2 className="font-display font-bold text-base text-[#101828] dark:text-white mb-4">
            Job Engagement (Views vs Applicants)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.jobsChart || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="views" name="Views" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                <Bar dataKey="applicants" name="Applicants" fill="#635BFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Applicants & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="saas-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-[#101828] dark:text-white">
              Recent Applicants
            </h2>
            <Link to="/recruiter/applicants" className="text-xs font-semibold text-[#635BFF]">
              Manage all &rarr;
            </Link>
          </div>
          {(data?.recentApplications || []).length === 0 ? (
            <p className="text-xs text-slate-500">No applications received yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentApplications.map((app) => (
                <div
                  key={app._id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#101828] dark:text-white truncate">
                      {app.student?.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {app.job?.title} • {formatRelativeDate(app.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {app.matchScore > 0 && (
                      <span className="text-xs font-bold text-[#635BFF] dark:text-[#22D3EE]">
                        {app.matchScore}%
                      </span>
                    )}
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${getStatusBadgeStyle(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="saas-card p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-[#101828] dark:text-white">
            Scheduled Interviews
          </h2>
          {(data?.upcomingInterviews || []).length === 0 ? (
            <p className="text-xs text-slate-500">No upcoming interviews scheduled.</p>
          ) : (
            <div className="space-y-3">
              {data.upcomingInterviews.map((iv) => (
                <div
                  key={iv._id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#101828] dark:text-white">
                      {iv.student?.name} — {iv.round}
                    </p>
                    <p className="text-xs text-slate-500">
                      {iv.job?.title} • {iv.mode}
                    </p>
                    <p className="text-xs font-medium text-[#635BFF] dark:text-[#22D3EE] mt-0.5">
                      {new Date(iv.scheduledAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecruiterOverviewPage;
