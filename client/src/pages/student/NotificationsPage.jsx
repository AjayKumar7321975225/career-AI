import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatRelativeDate } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const NotificationsPage = () => {
  const { setUnreadNotifications } = useAuth();
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadNotifications(data.unreadCount || 0);
    } catch {
      toast.error('Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadNotifications((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifications(0);
      toast.success('All notifications marked as read.');
    } catch {
      toast.error('Action failed.');
    }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Notification Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Stay updated on application milestones, interviews, and AI insights.
          </p>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <button onClick={handleMarkAllRead} className="btn-secondary self-start">
            <CheckCheck className="w-4 h-4 text-[#635BFF]" />
            Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="Notifications about job applications, interviews, and approvals will appear here."
        />
      ) : (
        <div className="saas-card divide-y divide-slate-100 dark:divide-slate-800">
          {notifications.map((item) => (
            <div
              key={item._id}
              onClick={() => !item.isRead && handleMarkRead(item._id)}
              className={`p-5 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
                !item.isRead
                  ? 'bg-indigo-50/40 dark:bg-indigo-950/20'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <Circle
                  className={`w-2.5 h-2.5 mt-2 shrink-0 ${
                    !item.isRead ? 'fill-[#635BFF] text-[#635BFF]' : 'text-slate-300 dark:text-slate-700'
                  }`}
                />
                <div>
                  <p className="font-semibold text-sm text-[#101828] dark:text-white">{item.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{item.message}</p>
                  <p className="text-xs text-slate-400 mt-1.5">{formatRelativeDate(item.createdAt)}</p>
                </div>
              </div>
              {item.link && (
                <Link to={item.link} className="btn-secondary !py-1.5 !px-3 !text-xs shrink-0">
                  Open
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
