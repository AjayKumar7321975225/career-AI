import { useState } from 'react';
import { Bell, Lock, Moon, Save, Sun, User } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';

const SettingsPage = () => {
  const { user, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [prefs, setPrefs] = useState({
    emailAlerts: user?.notificationPreferences?.emailAlerts ?? true,
    jobRecommendations: user?.notificationPreferences?.jobRecommendations ?? true,
    interviewReminders: user?.notificationPreferences?.interviewReminders ?? true,
    applicationUpdates: user?.notificationPreferences?.applicationUpdates ?? true,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      await api.put('/auth/settings', { name, notificationPreferences: prefs });
      await refreshUser();
      toast.success('Account settings saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    try {
      const { data } = await api.put('/auth/change-password', passwords);
      toast.success(data.message);
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update password.');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
          Account Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your account details, notification preferences, appearance, and security.
        </p>
      </div>

      {/* Appearance */}
      <div className="saas-card p-6 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-[#101828] dark:text-white">Interface Theme</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Switch between crisp Light Mode and Deep Navy Dark Mode.
          </p>
        </div>
        <button onClick={toggleTheme} className="btn-secondary">
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
        </button>
      </div>

      {/* General & Notifications */}
      <form onSubmit={handleSaveSettings} className="saas-card p-6 space-y-5">
        <div className="flex items-center gap-2 font-semibold text-[#101828] dark:text-white">
          <User className="w-4 h-4 text-[#635BFF]" />
          Account &amp; Notifications
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Email Address
            </label>
            <input type="email" disabled value={user?.email || ''} className="input-field opacity-60" />
          </div>
        </div>

        <div className="pt-2 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Bell className="w-3.5 h-3.5" />
            Alert Preferences
          </div>
          {[
            { key: 'emailAlerts', label: 'Email notifications for important updates' },
            { key: 'applicationUpdates', label: 'Application status changes & shortlists' },
            { key: 'interviewReminders', label: 'Interview schedule reminders' },
            { key: 'jobRecommendations', label: 'Weekly AI job match highlights' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between py-1.5 cursor-pointer">
              <span className="text-sm text-slate-700 dark:text-slate-300">{item.label}</span>
              <input
                type="checkbox"
                checked={prefs[item.key]}
                onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
                className="w-4 h-4 accent-[#635BFF] rounded"
              />
            </label>
          ))}
        </div>

        <button type="submit" disabled={savingPrefs} className="btn-primary">
          <Save className="w-4 h-4" />
          {savingPrefs ? 'Saving...' : 'Save Preferences'}
        </button>
      </form>

      {/* Password */}
      <form onSubmit={handlePasswordChange} className="saas-card p-6 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-[#101828] dark:text-white">
          <Lock className="w-4 h-4 text-[#635BFF]" />
          Security &amp; Password
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <button type="submit" disabled={savingPwd} className="btn-secondary">
          {savingPwd ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
};

export default SettingsPage;
