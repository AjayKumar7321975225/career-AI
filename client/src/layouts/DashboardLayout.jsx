import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Bot,
  Briefcase,
  Building2,
  ClipboardList,
  Compass,
  FileSearch,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareCode,
  Moon,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials } from '../utils/formatters';
import { getAssetUrl } from '../services/api';

const MENUS = {
  student: [
    { label: 'Overview', to: '/student', icon: LayoutDashboard, end: true },
    { label: 'My Profile', to: '/student/profile', icon: UserCircle },
    { label: 'Find Jobs', to: '/student/jobs', icon: Search },
    { label: 'Saved Jobs', to: '/student/saved', icon: Bookmark },
    { label: 'Applied Jobs', to: '/student/applications', icon: ClipboardList },
    { label: 'Resume Analyzer', to: '/student/resume-analyzer', icon: FileSearch },
    { label: 'Skill Gap Analysis', to: '/student/skill-gap', icon: Target },
    { label: 'AI Career Assistant', to: '/student/assistant', icon: Bot },
    { label: 'Interview Prep', to: '/student/interview-prep', icon: MessageSquareCode },
    { label: 'Notifications', to: '/student/notifications', icon: Bell },
    { label: 'Settings', to: '/student/settings', icon: Settings },
  ],
  recruiter: [
    { label: 'Overview', to: '/recruiter', icon: LayoutDashboard, end: true },
    { label: 'Post a Job', to: '/recruiter/post-job', icon: PlusCircle },
    { label: 'My Jobs', to: '/recruiter/jobs', icon: Briefcase },
    { label: 'Applicants', to: '/recruiter/applicants', icon: Users },
    { label: 'Search Candidates', to: '/recruiter/candidates', icon: Compass },
    { label: 'Company Profile', to: '/recruiter/company', icon: Building2 },
    { label: 'Recruiter Profile', to: '/recruiter/profile', icon: UserCircle },
    { label: 'Notifications', to: '/recruiter/notifications', icon: Bell },
    { label: 'Settings', to: '/recruiter/settings', icon: Settings },
  ],
  admin: [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Manage Students', to: '/admin/students', icon: Users },
    { label: 'Manage Recruiters', to: '/admin/recruiters', icon: UserCheck },
    { label: 'Job Listings', to: '/admin/jobs', icon: Briefcase },
    { label: 'Platform Reports', to: '/admin/reports', icon: Flag },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ],
};

const DashboardLayout = ({ role = 'student' }) => {
  const { user, logout, unreadNotifications } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = MENUS[role] || MENUS.student;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800">
        <BrandLogo to="/" />
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 flex items-center gap-3">
          {user?.avatar ? (
            <img
              src={getAssetUrl(user.avatar)}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#635BFF] to-[#22D3EE] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#101828] dark:text-white truncate">{user?.name}</p>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#635BFF] dark:text-[#22D3EE] capitalize">
              {role === 'admin' ? <ShieldCheck className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
              {role} Workspace
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto pb-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isNotifications = item.label === 'Notifications';
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#635BFF] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-[#101828] dark:hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {isNotifications && unreadNotifications > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#22D3EE] text-[#101828]">
                  {unreadNotifications}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
        <Link
          to="/"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Public Portal
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200/90 dark:border-slate-800 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">
              CareerAI <span className="mx-1.5 text-slate-300 dark:text-slate-600">/</span>{' '}
              <span className="text-[#101828] dark:text-white capitalize font-semibold">{role} Portal</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link to="/jobs" className="btn-secondary !py-2 !px-3.5 !text-xs hidden sm:inline-flex">
              <Search className="w-3.5 h-3.5" />
              Browse Jobs
            </Link>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            {role !== 'admin' && (
              <Link
                to={`/${role}/notifications`}
                className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#635BFF] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
