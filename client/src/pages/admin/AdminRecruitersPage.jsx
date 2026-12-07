import { useEffect, useState } from 'react';
import { BadgeCheck, Ban, CheckCircle2, Search, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { getStatusBadgeStyle } from '../../utils/formatters';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const AdminRecruitersPage = () => {
  const toast = useToast();
  const [recruiters, setRecruiters] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (query = q) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/recruiters?q=${encodeURIComponent(query)}`);
      setRecruiters(data.recruiters || []);
    } catch {
      toast.error('Failed to load recruiters.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleVerify = async (rec) => {
    const next = !rec.profile?.isVerified;
    try {
      await api.patch(`/admin/recruiters/${rec._id}/verify`, { isVerified: next });
      setRecruiters((prev) =>
        prev.map((r) => (r._id === rec._id ? { ...r, profile: { ...r.profile, isVerified: next } } : r))
      );
      toast.success(next ? 'Recruiter verified.' : 'Verification removed.');
    } catch {
      toast.error('Action failed.');
    }
  };

  const handleToggleStatus = async (rec) => {
    const next = rec.status === 'active' ? 'suspended' : 'active';
    try {
      await api.patch(`/admin/users/${rec._id}/status`, { status: next });
      setRecruiters((prev) => prev.map((r) => (r._id === rec._id ? { ...r, status: next } : r)));
      toast.success(`Recruiter ${next}.`);
    } catch {
      toast.error('Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      setRecruiters((prev) => prev.filter((r) => r._id !== id));
      toast.success('Recruiter removed.');
    } catch {
      toast.error('Delete failed.');
    }
  };

  if (loading && recruiters.length === 0) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Manage Recruiters
          </h1>
          <p className="text-sm text-slate-500">Verify employer accounts, review posted jobs, or suspend abusive users.</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(q);
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search recruiter..."
              className="input-field !pl-9"
            />
          </div>
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      <div className="saas-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-400">
              <th className="py-3.5 px-5">Recruiter</th>
              <th className="py-3.5 px-5">Company</th>
              <th className="py-3.5 px-5">Jobs Posted</th>
              <th className="py-3.5 px-5">Verified</th>
              <th className="py-3.5 px-5">Status</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {recruiters.map((rec) => (
              <tr key={rec._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="py-4 px-5">
                  <p className="font-semibold text-[#101828] dark:text-white">{rec.name}</p>
                  <p className="text-xs text-slate-500">{rec.email}</p>
                </td>
                <td className="py-4 px-5 text-xs">
                  <p className="font-medium text-[#101828] dark:text-slate-200">{rec.profile?.company?.name || 'No company linked'}</p>
                  <p className="text-slate-400">{rec.profile?.company?.industry}</p>
                </td>
                <td className="py-4 px-5 text-xs">{rec.jobsCount || 0}</td>
                <td className="py-4 px-5">
                  <button
                    onClick={() => handleVerify(rec)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      rec.profile?.isVerified
                        ? 'bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                    }`}
                  >
                    <BadgeCheck className="w-3.5 h-3.5" />
                    {rec.profile?.isVerified ? 'Verified' : 'Unverified'}
                  </button>
                </td>
                <td className="py-4 px-5">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeStyle(rec.status)}`}>
                    {rec.status}
                  </span>
                </td>
                <td className="py-4 px-5 text-right space-x-2">
                  <button
                    onClick={() => handleToggleStatus(rec)}
                    className="btn-secondary !py-1.5 !px-2.5 !text-xs"
                  >
                    {rec.status === 'active' ? <Ban className="w-3.5 h-3.5 text-amber-600" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                  <button
                    onClick={() => handleDelete(rec._id)}
                    className="btn-secondary !py-1.5 !px-2.5 !text-xs text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminRecruitersPage;
