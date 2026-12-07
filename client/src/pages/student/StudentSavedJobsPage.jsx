import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import JobCard from '../../components/jobs/JobCard';
import EmptyState from '../../components/common/EmptyState';
import { JobCardSkeleton } from '../../components/common/Skeleton';

const StudentSavedJobsPage = () => {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/saved-jobs')
      .then((res) => setJobs((res.data.savedJobs || []).map((j) => ({ ...j, isSaved: true }))))
      .catch(() => toast.error('Failed to load saved jobs.'))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleToggleSave = async (jobId) => {
    try {
      await api.post(`/student/saved-jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      toast.success('Removed from saved jobs.');
    } catch {
      toast.error('Failed to update saved job.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
          Saved Jobs
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Bookmarked roles you plan to apply to or compare later.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="Bookmark interesting jobs while browsing so you can review and apply anytime."
          action={
            <Link to="/student/jobs" className="btn-primary">
              Browse Open Jobs
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} onToggleSave={handleToggleSave} showMatch={false} />
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentSavedJobsPage;
