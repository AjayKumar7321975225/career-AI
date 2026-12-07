import { useEffect, useState } from 'react';
import { Ban, CheckCircle2, Search, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { getStatusBadgeStyle } from '../../utils/formatters';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const AdminStudentsPage = () => {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (query = q) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/students?q=${encodeURIComponent(query)}`);
      setStudents(data.students || []);
    } catch {
      toast.error('Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleStatus = async (student) => {
    const next = student.status === 'active' ? 'suspended' : 'active';
    try {
      await api.patch(`/admin/users/${student._id}/status`, { status: next });
      setStudents((prev) => prev.map((s) => (s._id === student._id ? { ...s, status: next } : s)));
      toast.success(`Student ${next}.`);
    } catch {
      toast.error('Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      setStudents((prev) => prev.filter((s) => s._id !== id));
      toast.success('Student account removed.');
    } catch {
      toast.error('Failed to delete student.');
    }
  };

  if (loading && students.length === 0) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Manage Students
          </h1>
          <p className="text-sm text-slate-500">View registered students, profile completion, and account status.</p>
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
              placeholder="Search name or email..."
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
              <th className="py-3.5 px-5">Student</th>
              <th className="py-3.5 px-5">Location &amp; Headline</th>
              <th className="py-3.5 px-5">Profile</th>
              <th className="py-3.5 px-5">Apps</th>
              <th className="py-3.5 px-5">Status</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {students.map((st) => (
              <tr key={st._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="py-4 px-5">
                  <p className="font-semibold text-[#101828] dark:text-white">{st.name}</p>
                  <p className="text-xs text-slate-500">{st.email}</p>
                </td>
                <td className="py-4 px-5 max-w-xs">
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{st.profile?.headline || '—'}</p>
                  <p className="text-[11px] text-slate-400">{st.profile?.location || 'Location not set'}</p>
                </td>
                <td className="py-4 px-5 text-xs font-semibold text-[#635BFF]">
                  {st.profile?.profileCompletion || 0}%
                </td>
                <td className="py-4 px-5 text-xs">{st.applicationsCount || 0}</td>
                <td className="py-4 px-5">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeStyle(st.status)}`}>
                    {st.status}
                  </span>
                </td>
                <td className="py-4 px-5 text-right space-x-2">
                  <button
                    onClick={() => handleToggleStatus(st)}
                    className="btn-secondary !py-1.5 !px-2.5 !text-xs"
                    title={st.status === 'active' ? 'Suspend' : 'Activate'}
                  >
                    {st.status === 'active' ? <Ban className="w-3.5 h-3.5 text-amber-600" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                  <button
                    onClick={() => handleDelete(st._id)}
                    className="btn-secondary !py-1.5 !px-2.5 !text-xs text-rose-600"
                    title="Delete student"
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

export default AdminStudentsPage;
