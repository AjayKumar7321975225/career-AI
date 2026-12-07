import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ClipboardList,
  ExternalLink,
  MapPin,
  Sparkles,
  Trash2,
  Video,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatRelativeDate, formatSalary, getStatusBadgeStyle } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const StudentApplicationsPage = () => {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadApps = async () => {
    try {
      const { data } = await api.get('/applications/my-applications');
      setApplications(data.applications || []);
    } catch {
      toast.error('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps();
  }, []);

  const handleWithdraw = async (id) => {
    try {
      await api.delete(`/applications/${id}`);
      setApplications((prev) => prev.filter((a) => a._id !== id));
      toast.success('Application withdrawn.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw application.');
    }
  };

  const filtered =
    statusFilter === 'all'
      ? applications
      : applications.filter((a) => a.status === statusFilter);

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Applied Jobs &amp; Tracker
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track status progression, recruiter notes, and scheduled interviews.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field !w-auto"
        >
          <option value="all">All Statuses ({applications.length})</option>
          {['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications found"
          description="Explore active roles and submit your resume to track your progress here."
          action={
            <Link to="/student/jobs" className="btn-primary">
              Find Jobs
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <div key={app._id} className="saas-card p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/jobs/${app.job?._id}`}
                      className="font-display text-lg font-bold text-[#101828] dark:text-white hover:text-[#635BFF]"
                    >
                      {app.job?.title || 'Job Listing'}
                    </Link>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeStyle(app.status)}`}>
                      {app.status}
                    </span>
                    {app.matchScore > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]">
                        <Sparkles className="w-3 h-3" /> {app.matchScore}% Match
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {app.company?.name} •{' '}
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <MapPin className="w-3.5 h-3.5" /> {app.job?.location}
                    </span>{' '}
                    • {formatSalary(app.job?.salaryMin, app.job?.salaryMax, app.job?.salaryCurrency, app.job?.salaryPeriod)}
                  </p>
                  <p className="text-xs text-slate-400">
                    Applied {formatRelativeDate(app.createdAt)} • Resume: {app.resumeFileName || 'Attached'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link to={`/jobs/${app.job?._id}`} className="btn-secondary !py-2 !px-3.5 !text-xs">
                    View Job <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  {app.status === 'Applied' && (
                    <button
                      onClick={() => handleWithdraw(app._id)}
                      className="btn-secondary !py-2 !px-3.5 !text-xs text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Withdraw
                    </button>
                  )}
                </div>
              </div>

              {/* Scheduled Interview Callout */}
              {app.interview && (
                <div className="p-4 rounded-xl bg-cyan-50/70 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-cyan-600 dark:text-[#22D3EE] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-[#101828] dark:text-white">
                        {app.interview.round} ({app.interview.mode})
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Scheduled: {new Date(app.interview.scheduledAt).toLocaleString()} ({app.interview.durationMinutes} mins)
                      </p>
                      {app.interview.notes && (
                        <p className="text-xs text-slate-500 mt-1">{app.interview.notes}</p>
                      )}
                    </div>
                  </div>
                  {app.interview.meetingLink && (
                    <a
                      href={app.interview.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary !py-2 !px-4 !text-xs shrink-0"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join Interview
                    </a>
                  )}
                </div>
              )}

              {/* Status Timeline */}
              {app.statusHistory?.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
                  {app.statusHistory.map((step, i) => (
                    <div key={i} className="text-xs flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <span className="w-2 h-2 rounded-full bg-[#635BFF]" />
                      <strong className="text-[#101828] dark:text-slate-200">{step.status}</strong>
                      <span>({new Date(step.updatedAt).toLocaleDateString()})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentApplicationsPage;
