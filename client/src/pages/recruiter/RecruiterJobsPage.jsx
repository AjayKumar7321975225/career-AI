import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Edit3, PlusCircle, Trash2, Users } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatRelativeDate, formatSalary, getStatusBadgeStyle } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const RecruiterJobsPage = () => {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = async () => {
    try {
      const { data } = await api.get('/jobs/recruiter/my-jobs');
      setJobs(data.jobs || []);
    } catch {
      toast.error('Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/jobs/${id}`);
      setJobs((prev) => prev.filter((j) => j._id !== id));
      toast.success('Job listing deleted.');
    } catch {
      toast.error('Failed to delete job.');
    }
  };

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      await api.put(`/jobs/${job._id}`, { status: nextStatus });
      setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, status: nextStatus } : j)));
      toast.success(`Job marked as ${nextStatus}.`);
    } catch {
      toast.error('Failed to update status.');
    }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Manage Job Postings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Edit listings, check admin approval status, or inspect applicants.
          </p>
        </div>
        <Link to="/recruiter/post-job" className="btn-primary self-start">
          <PlusCircle className="w-4 h-4" />
          Post New Job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Create your first job opening to start receiving AI-matched student applications."
          action={
            <Link to="/recruiter/post-job" className="btn-primary">
              Post a Job
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job._id} className="saas-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display font-bold text-lg text-[#101828] dark:text-white">
                    {job.title}
                  </h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeStyle(job.status)}`}>
                    {job.status}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeStyle(job.moderationStatus)}`}>
                    {job.moderationStatus === 'pending' ? 'Pending Admin Approval' : job.moderationStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {job.location} • {job.jobType} •{' '}
                  {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)} • Posted{' '}
                  {formatRelativeDate(job.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/recruiter/applicants?jobId=${job._id}`}
                  className="btn-secondary !py-2 !px-3.5 !text-xs"
                >
                  <Users className="w-3.5 h-3.5 text-[#635BFF]" />
                  {job.applicantsCount || 0} Applicants
                </Link>
                <button
                  onClick={() => handleToggleStatus(job)}
                  className="btn-secondary !py-2 !px-3.5 !text-xs"
                >
                  {job.status === 'active' ? 'Close' : 'Reopen'}
                </button>
                <Link
                  to={`/recruiter/jobs/edit/${job._id}`}
                  className="btn-secondary !py-2 !px-3 !text-xs"
                  title="Edit job"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => handleDelete(job._id)}
                  className="btn-secondary !py-2 !px-3 !text-xs text-rose-600"
                  title="Delete job"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecruiterJobsPage;
