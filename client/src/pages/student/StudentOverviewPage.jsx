import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Sparkles,
  UserCheck,
  Video,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import JobCard from '../../components/jobs/JobCard';
import { formatRelativeDate, getStatusBadgeStyle } from '../../utils/formatters';

const StudentOverviewPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/dashboard')
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard overview.'))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <DashboardSkeleton />;

  const stats = data?.stats || {};
  const cards = [
    {
      label: 'Profile Completion',
      value: `${stats.profileCompletion || 0}%`,
      sub: stats.profileCompletion < 80 ? 'Complete profile for better matches' : 'Profile looking strong!',
      icon: UserCheck,
      color: 'text-[#635BFF] bg-indigo-50 dark:bg-indigo-950/60',
      to: '/student/profile',
    },
    {
      label: 'Total Applications',
      value: stats.totalApplications || 0,
      sub: 'Track status in real time',
      icon: ClipboardList,
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60',
      to: '/student/applications',
    },
    {
      label: 'Saved Jobs',
      value: stats.savedJobs || 0,
      sub: 'Bookmarked roles',
      icon: Bookmark,
      color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60 dark:text-[#22D3EE]',
      to: '/student/saved',
    },
    {
      label: 'Interviews Scheduled',
      value: stats.interviewsScheduled || 0,
      sub: 'Upcoming sessions',
      icon: Calendar,
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60',
      to: '/student/applications',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="saas-card p-6 sm:p-7 bg-gradient-to-r from-[#101828] via-[#1E1B4B] to-[#312E81] text-white border-0 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE]">
            <Sparkles className="w-3.5 h-3.5" />
            Student Career Hub
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-sm text-slate-300 max-w-xl">
            Your profile is <strong>{stats.profileCompletion || 0}%</strong> complete. Keep your skills and PDF resume updated to maximize AI job match scores.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/student/resume-analyzer"
            className="px-4 py-2.5 rounded-xl bg-[#22D3EE] text-[#101828] font-semibold text-sm hover:bg-cyan-300 transition-colors"
          >
            Analyze Resume
          </Link>
          <Link
            to="/student/jobs"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-sm transition-colors"
          >
            Explore Jobs
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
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
              <p className="font-display text-2xl font-bold text-[#101828] dark:text-white">{c.value}</p>
              <p className="text-xs text-slate-400 mt-1">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Chart + Recent Activity & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 saas-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-bold text-lg text-[#101828] dark:text-white">
                Application Pipeline
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Breakdown of your applications across hiring stages
              </p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.applicationChart || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#635BFF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Upcoming Interviews */}
          <div className="saas-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#101828] dark:text-white">
                Upcoming Interviews
              </h2>
              <Link to="/student/applications" className="text-xs font-semibold text-[#635BFF]">
                View all
              </Link>
            </div>

            {data?.upcomingInterviews?.length > 0 ? (
              <div className="space-y-3">
                {data.upcomingInterviews.map((iv) => (
                  <div
                    key={iv._id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#101828] dark:text-white">
                        {iv.job?.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {iv.company?.name} • {iv.round}
                      </p>
                      <p className="text-xs font-medium text-[#635BFF] dark:text-[#22D3EE] mt-1">
                        {new Date(iv.scheduledAt).toLocaleString()}
                      </p>
                    </div>
                    {iv.meetingLink && (
                      <a
                        href={iv.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg bg-[#635BFF] text-white"
                        title="Join meeting"
                      >
                        <Video className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
                No interviews scheduled yet. Keep applying to high-match roles!
              </p>
            )}
          </div>

          {/* Recent Activities */}
          <div className="saas-card p-6 space-y-4">
            <h2 className="font-display font-bold text-base text-[#101828] dark:text-white">
              Recent Activity
            </h2>
            {data?.recentActivities?.length > 0 ? (
              <div className="space-y-3">
                {data.recentActivities.map((act) => (
                  <div key={act.id} className="flex items-start justify-between gap-2 text-xs">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#635BFF] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-[#101828] dark:text-white">{act.title}</p>
                        <p className="text-slate-400">{act.subtitle}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${getStatusBadgeStyle(act.status)}`}>
                      {act.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No recent applications yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* AI Recommended Jobs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-xl text-[#101828] dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#635BFF]" />
              Recommended Jobs For You
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ranked transparently using your skills, experience, and location preferences
            </p>
          </div>
          <Link to="/student/jobs" className="text-sm font-semibold text-[#635BFF] inline-flex items-center gap-1">
            Explore all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(data?.recommendedJobs || []).map((job) => (
            <JobCard key={job._id} job={job} showMatch />
          ))}
        </div>
      </div>

      {/* Recently Viewed Jobs */}
      {data?.recentlyViewedJobs?.length > 0 && (
        <div className="saas-card p-6 space-y-3">
          <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
            Recently Viewed Jobs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.recentlyViewedJobs.map(({ job, viewedAt }) => (
              <Link
                key={job._id}
                to={`/jobs/${job._id}`}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:border-[#635BFF] border border-transparent transition-all"
              >
                <p className="text-sm font-semibold text-[#101828] dark:text-white truncate">{job.title}</p>
                <p className="text-xs text-slate-500 truncate">{job.company?.name} • {job.location}</p>
                <p className="text-[11px] text-slate-400 mt-1">Viewed {formatRelativeDate(viewedAt)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentOverviewPage;
