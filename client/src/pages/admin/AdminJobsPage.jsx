import { useEffect, useState } from 'react';
import { Check, Search, Star, Trash2, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatRelativeDate, getStatusBadgeStyle } from '../../utils/formatters';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const AdminJobsPage = () => {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [moderationStatus, setModerationStatus] = useState('all');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const loadJobs = async (mod = moderationStatus, query = q) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/jobs?moderationStatus=${mod}&q=${encodeURIComponent(query)}`);
      setJobs(data.jobs || []);
    } catch {
      toast.error('Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [moderationStatus]);

  const handleModerate = async (jobId, status) => {
    try {
      await api.patch(`/admin/jobs/${jobId}/moderate`, { moderationStatus: status });
      setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, moderationStatus: status } : j)));
      toast.success(`Job ${status}!`);
    } catch {
      toast.error('Moderation update failed.');
    }
  };

  const handleToggleFeatured = async (job) => {
    try {
      await api.patch(`/admin/jobs/${job._id}/moderate`, { isFeatured: !job.isFeatured });
      setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isFeatured: !j.isFeatured } : j)));
      toast.success(job.isFeatured ? 'Removed from featured.' : 'Marked as featured!');
    } catch {
      toast.error('Failed to update featured flag.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/jobs/${id}`);
      setJobs((prev) => prev.filter((j) => j._id !== id));
      toast.success('Job listing removed.');
    } catch {
      toast.error('Failed to remove job.');
    }
  };

  if (loading && jobs.length === 0) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Job Listings Moderation
          </h1>
          <p className="text-sm text-slate-500">
            Approve pending job postings, reject policy violations, or feature top roles.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={moderationStatus}
            onChange={(e) => setModerationStatus(e.target.value)}
            className="input-field !w-auto"
          >
            <option value="all">All Moderation States</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadJobs(moderationStatus, q);
            }}
            className="flex gap-2"
          >
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search jobs..."
                className="input-field !pl-9"
              />
            </div>
            <button type="submit" className="btn-primary">Go</button>
          </form>
        </div>
      </div>

      <div className="space-y-4">
        {jobs.map((job) => (
          <div key={job._id} className="saas-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
                  {job.title}
                </h3>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeStyle(job.moderationStatus)}`}>
                  {job.moderationStatus}
                </span>
                {job.isFeatured && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700">
                    Featured
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {job.company?.name} • Recruiter: {job.recruiter?.name} ({job.recruiter?.email}) • {job.location} • {formatRelativeDate(job.createdAt)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {job.moderationStatus !== 'approved' && (
                <button
                  onClick={() => handleModerate(job._id, 'approved')}
                  className="btn-primary !bg-emerald-600 hover:!bg-emerald-700 !py-1.5 !px-3 !text-xs"
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
              )}
              {job.moderationStatus !== 'rejected' && (
                <button
                  onClick={() => handleModerate(job._id, 'rejected')}
                  className="btn-secondary !py-1.5 !px-3 !text-xs text-amber-600"
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
              )}
              <button
                onClick={() => handleToggleFeatured(job)}
                className={`btn-secondary !py-1.5 !px-3 !text-xs ${job.isFeatured ? 'text-amber-500 border-amber-300' : ''}`}
                title="Toggle featured"
              >
                <Star className={`w-3.5 h-3.5 ${job.isFeatured ? 'fill-amber-400' : ''}`} />
              </button>
              <button
                onClick={() => handleDelete(job._id)}
                className="btn-secondary !py-1.5 !px-3 !text-xs text-rose-600"
                title="Remove listing"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminJobsPage;
