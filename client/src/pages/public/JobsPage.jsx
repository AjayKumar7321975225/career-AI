import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  History,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import JobCard from '../../components/jobs/JobCard';
import { JobCardSkeleton } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';

const JobsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, profile } = useAuth();
  const toast = useToast();

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    location: searchParams.get('location') || '',
    category: searchParams.get('category') || 'all',
    experience: searchParams.get('experience') || 'all',
    jobType: searchParams.get('jobType') || 'all',
    workMode: searchParams.get('workMode') || 'all',
    skills: searchParams.get('skills') || '',
    salaryMin: searchParams.get('salaryMin') || '',
    companyId: searchParams.get('companyId') || '',
    sort: searchParams.get('sort') || 'latest',
    page: Number(searchParams.get('page')) || 1,
  });

  const fetchJobs = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && v !== 'all' && v !== null && v !== undefined) {
          params.set(k, v);
        }
      });
      const { data } = await api.get(`/jobs?${params.toString()}`);
      setJobs(data.jobs || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchJobs(filters);
  }, [filters.page, filters.sort, filters.companyId]);

  const handleApplyFilters = (e) => {
    e?.preventDefault();
    const updated = { ...filters, page: 1 };
    setFilters(updated);
    const params = new URLSearchParams();
    Object.entries(updated).forEach(([k, v]) => {
      if (v && v !== 'all') params.set(k, v);
    });
    setSearchParams(params);
    fetchJobs(updated);
  };

  const handleReset = () => {
    const clean = {
      q: '',
      location: '',
      category: 'all',
      experience: 'all',
      jobType: 'all',
      workMode: 'all',
      skills: '',
      salaryMin: '',
      companyId: '',
      sort: 'latest',
      page: 1,
    };
    setFilters(clean);
    setSearchParams({});
    fetchJobs(clean);
  };

  const handleToggleSave = async (jobId) => {
    if (!user || user.role !== 'student') {
      toast.info('Please log in as a student to save jobs.');
      return;
    }
    try {
      const { data } = await api.post(`/student/saved-jobs/${jobId}`);
      setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, isSaved: data.saved } : j)));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update saved job.');
    }
  };

  const recentSearches = user?.role === 'student' ? profile?.searchHistory || [] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white">
            Find Your Next Role
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {pagination.total} active opportunities matched to modern tech skills
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden btn-secondary"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>

          <select
            value={filters.sort}
            onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value, page: 1 }))}
            className="input-field !w-auto"
          >
            <option value="latest">Sort: Latest</option>
            {user?.role === 'student' && <option value="relevance">Sort: AI Relevance</option>}
            <option value="salary">Sort: Highest Salary</option>
            <option value="popular">Sort: Most Popular</option>
          </select>
        </div>
      </div>

      {/* Top Search Bar */}
      <form
        onSubmit={handleApplyFilters}
        className="saas-card p-3 mb-6 grid grid-cols-1 md:grid-cols-12 gap-2.5"
      >
        <div className="md:col-span-5 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Search job titles, companies, or keywords..."
            className="w-full bg-transparent text-sm focus:outline-none text-[#101828] dark:text-white"
          />
        </div>
        <div className="md:col-span-4 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            placeholder="Location (e.g. Bengaluru, Remote)"
            className="w-full bg-transparent text-sm focus:outline-none text-[#101828] dark:text-white"
          />
        </div>
        <div className="md:col-span-3 flex gap-2">
          <button type="submit" className="btn-primary flex-1 justify-center">
            Search
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary !px-3" title="Reset filters">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </form>

      {recentSearches.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6 text-xs">
          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <History className="w-3.5 h-3.5" /> Recent searches:
          </span>
          {recentSearches
            .slice(-5)
            .reverse()
            .filter((s) => s.query || s.location)
            .map((s, i) => (
              <button
                key={i}
                onClick={() => {
                  const next = { ...filters, q: s.query || '', location: s.location || '', page: 1 };
                  setFilters(next);
                  fetchJobs(next);
                }}
                className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 hover:text-[#635BFF]"
              >
                {[s.query, s.location].filter(Boolean).join(' • ')}
              </button>
            ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filter Sidebar */}
        <aside className={`lg:col-span-3 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="saas-card p-5 space-y-5 sticky top-24">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm flex items-center gap-2 text-[#101828] dark:text-white">
                <Filter className="w-4 h-4 text-[#635BFF]" />
                Refine Filters
              </h2>
              <button
                onClick={handleReset}
                className="text-xs font-medium text-[#635BFF] dark:text-[#22D3EE] hover:underline"
              >
                Clear all
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="input-field"
                >
                  <option value="all">All Categories</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Frontend Development">Frontend Development</option>
                  <option value="Backend Development">Backend Development</option>
                  <option value="AI & Machine Learning">AI &amp; Machine Learning</option>
                  <option value="Data Science">Data Science</option>
                  <option value="DevOps & Cloud">DevOps &amp; Cloud</option>
                  <option value="QA & Testing">QA &amp; Testing</option>
                  <option value="Design">Design</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Job Type
                </label>
                <select
                  value={filters.jobType}
                  onChange={(e) => setFilters({ ...filters, jobType: e.target.value })}
                  className="input-field"
                >
                  <option value="all">Any Type</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Work Mode
                </label>
                <select
                  value={filters.workMode}
                  onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}
                  className="input-field"
                >
                  <option value="all">Any Work Mode</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Experience Level
                </label>
                <select
                  value={filters.experience}
                  onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
                  className="input-field"
                >
                  <option value="all">All Levels</option>
                  <option value="Fresher">Fresher</option>
                  <option value="0-2 years">0-2 years</option>
                  <option value="2-5 years">2-5 years</option>
                  <option value="5+ years">5+ years</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={filters.skills}
                  onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
                  placeholder="React, Python, Docker"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Minimum Salary (INR/yr)
                </label>
                <select
                  value={filters.salaryMin}
                  onChange={(e) => setFilters({ ...filters, salaryMin: e.target.value })}
                  className="input-field"
                >
                  <option value="">Any Salary</option>
                  <option value="500000">₹5L+ / year</option>
                  <option value="1000000">₹10L+ / year</option>
                  <option value="1500000">₹15L+ / year</option>
                </select>
              </div>

              <button onClick={handleApplyFilters} className="btn-primary w-full justify-center">
                Apply Filters
              </button>
            </div>
          </div>
        </aside>

        {/* Job Results Grid */}
        <div className="lg:col-span-9 space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <EmptyState
              title="No matching jobs found"
              description="Try clearing some filters or broadening your location and skills keywords."
              action={
                <button onClick={handleReset} className="btn-primary">
                  Reset All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {jobs.map((job) => (
                  <JobCard
                    key={job._id}
                    job={job}
                    onToggleSave={handleToggleSave}
                    showMatch={user?.role === 'student'}
                  />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Page {pagination.page} of {pagination.totalPages} ({pagination.total} jobs)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      disabled={pagination.page <= 1}
                      onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                      className="btn-secondary !px-3 !py-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                      className="btn-secondary !px-3 !py-2"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobsPage;
