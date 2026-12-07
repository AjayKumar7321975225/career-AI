import { useEffect, useState } from 'react';
import { CheckCircle2, Flag, Trash2, XCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatRelativeDate, getStatusBadgeStyle } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const AdminReportsPage = () => {
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    try {
      const { data } = await api.get('/admin/reports');
      setReports(data.reports || []);
    } catch {
      toast.error('Failed to load reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleResolve = async (id, status, removeTargetJob = false) => {
    try {
      await api.patch(`/admin/reports/${id}`, {
        status,
        removeTargetJob,
        resolutionNote: removeTargetJob ? 'Removed flagged job listing' : `Marked as ${status}`,
      });
      setReports((prev) => prev.map((r) => (r._id === id ? { ...r, status } : r)));
      toast.success(removeTargetJob ? 'Flagged job removed and report resolved.' : `Report marked ${status}.`);
    } catch {
      toast.error('Failed to update report.');
    }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
          Platform Reports &amp; Safety
        </h1>
        <p className="text-sm text-slate-500">
          Review user-submitted flags on job postings and remove inappropriate content.
        </p>
      </div>

      {reports.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No platform reports"
          description="All clear! Any job or content flagged by users will appear here for review."
        />
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => (
            <div key={rep._id} className="saas-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeStyle(rep.status)}`}>
                    {rep.status}
                  </span>
                  <h3 className="font-semibold text-base text-[#101828] dark:text-white">
                    {rep.reason}
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  Target: <strong>{rep.targetTitle || rep.targetId}</strong> ({rep.targetType}) • Reported by{' '}
                  {rep.reporter?.name} ({rep.reporter?.email}) • {formatRelativeDate(rep.createdAt)}
                </p>
                {rep.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{rep.description}</p>
                )}
              </div>

              {rep.status === 'open' && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleResolve(rep._id, 'resolved', false)}
                    className="btn-secondary !py-2 !px-3 !text-xs text-emerald-600"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                  </button>
                  {rep.targetType === 'job' && (
                    <button
                      onClick={() => handleResolve(rep._id, 'resolved', true)}
                      className="btn-primary !bg-rose-600 hover:!bg-rose-700 !py-2 !px-3 !text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove Job &amp; Resolve
                    </button>
                  )}
                  <button
                    onClick={() => handleResolve(rep._id, 'dismissed', false)}
                    className="btn-secondary !py-2 !px-3 !text-xs"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;
