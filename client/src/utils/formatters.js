export const formatSalary = (min, max, currency = 'INR', period = 'year') => {
  if (!min && !max) return 'Competitive';
  const isInr = currency === 'INR';

  const fmt = (val) => {
    if (!val) return '';
    if (isInr && period === 'year' && val >= 100000) {
      return `₹${(val / 100000).toFixed(1).replace(/\.0$/, '')}L`;
    }
    if (isInr && val >= 1000) {
      return `₹${(val / 1000).toFixed(0)}k`;
    }
    if (!isInr && val >= 1000) {
      return `$${(val / 1000).toFixed(0)}k`;
    }
    return `${isInr ? '₹' : '$'}${val}`;
  };

  const suffix = period === 'month' ? '/mo' : '/yr';
  if (min && max) return `${fmt(min)} – ${fmt(max)}${suffix}`;
  return `${fmt(min || max)}${suffix}`;
};

export const formatRelativeDate = (dateStr) => {
  if (!dateStr) return 'Recently';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const getStatusBadgeStyle = (status) => {
  const map = {
    Applied: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    'Under Review': 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    Shortlisted: 'bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-indigo-300',
    Interview: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300',
    Selected: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    Rejected: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    approved: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    pending: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    rejected: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    active: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    suspended: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    closed: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
    open: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    resolved: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    dismissed: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  };
  return map[status] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
};

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'CA';
};
