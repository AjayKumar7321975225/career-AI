import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Download,
  ExternalLink,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import api, { getAssetUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatRelativeDate, getInitials, getStatusBadgeStyle } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

const RecruiterApplicantsPage = () => {
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    jobId: searchParams.get('jobId') || '',
    status: 'all',
    skill: '',
    q: '',
  });

  const [interviewModal, setInterviewModal] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    scheduledAt: '',
    durationMinutes: 45,
    mode: 'Video',
    round: 'Technical Round 1',
    meetingLink: 'https://meet.careerai.app/interview-room',
    notes: '',
  });

  const loadApplicants = async (active = filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (active.jobId) params.set('jobId', active.jobId);
      if (active.status !== 'all') params.set('status', active.status);
      if (active.skill.trim()) params.set('skill', active.skill.trim());
      if (active.q.trim()) params.set('q', active.q.trim());

      const [appRes, jobsRes] = await Promise.all([
        api.get(`/applications/recruiter?${params.toString()}`),
        api.get('/jobs/recruiter/my-jobs'),
      ]);
      setApplications(appRes.data.applications || []);
      setJobs(jobsRes.data.jobs || []);
    } catch {
      toast.error('Failed to load applicants.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplicants();
  }, [filters.jobId, filters.status]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status: newStatus });
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: newStatus } : a))
      );
      toast.success(`Applicant status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed.');
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    if (!interviewModal) return;
    try {
      const { data } = await api.post(`/applications/${interviewModal._id}/interview`, interviewForm);
      setApplications((prev) =>
        prev.map((a) =>
          a._id === interviewModal._id
            ? { ...a, status: 'Interview', interview: data.interview }
            : a
        )
      );
      setInterviewModal(null);
      toast.success('Interview scheduled & candidate notified!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule interview.');
    }
  };

  if (loading && applications.length === 0) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
          Applicant Pipeline
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Review resumes, filter by skills, shortlist top matches, and schedule interviews.
        </p>
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadApplicants(filters);
        }}
        className="saas-card p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5"
      >
        <div className="lg:col-span-3 flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Search candidate name..."
            className="w-full bg-transparent text-sm focus:outline-none text-[#101828] dark:text-white"
          />
        </div>
        <div className="lg:col-span-3">
          <input
            type="text"
            value={filters.skill}
            onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
            placeholder="Filter by skill (e.g. React)"
            className="input-field"
          />
        </div>
        <div className="lg:col-span-3">
          <select
            value={filters.jobId}
            onChange={(e) => setFilters({ ...filters, jobId: e.target.value })}
            className="input-field"
          >
            <option value="">All Job Postings</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>{j.title}</option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-2">
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="input-field"
          >
            <option value="all">All Stages</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="lg:col-span-1 btn-primary justify-center">
          Go
        </button>
      </form>

      {applications.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applicants match these filters"
          description="Try selecting all jobs or clearing your skill filter."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const student = app.student || {};
            const prof = app.studentProfile || {};
            const resumeUrl = app.resumeUrl || app.resume?.fileUrl;

            return (
              <div key={app._id} className="saas-card p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#22D3EE] text-white font-bold flex items-center justify-center shrink-0">
                      {getInitials(student.name)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
                          {student.name}
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadgeStyle(app.status)}`}>
                          {app.status}
                        </span>
                        {app.matchScore > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]">
                            <Sparkles className="w-3 h-3" /> {app.matchScore}% Match
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {prof.headline || student.email} • Applied for <strong>{app.job?.title}</strong> • {formatRelativeDate(app.createdAt)}
                      </p>
                      {(prof.skills?.length > 0 || app.resume?.analysis?.extractedSkills?.length > 0) && (
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {[...new Set([...(prof.skills || []), ...(app.resume?.analysis?.extractedSkills || [])])]
                            .slice(0, 7)
                            .map((s) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                              >
                                {s}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {resumeUrl && (
                      <a
                        href={getAssetUrl(resumeUrl)}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="btn-secondary !py-2 !px-3 !text-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Resume
                      </a>
                    )}
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      className="input-field !w-auto !py-2 !text-xs"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => setInterviewModal(app)}
                      className="btn-primary !py-2 !px-3.5 !text-xs"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Schedule Interview
                    </button>
                  </div>
                </div>

                {app.coverLetter && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
                    <strong>Cover Note:</strong> {app.coverLetter}
                  </p>
                )}

                {app.interview && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-cyan-50/70 dark:bg-cyan-950/30 text-xs text-cyan-900 dark:text-cyan-200">
                    <span>
                      <strong>Interview:</strong> {app.interview.round} ({app.interview.mode}) on{' '}
                      {new Date(app.interview.scheduledAt).toLocaleString()}
                    </span>
                    {app.interview.meetingLink && (
                      <a
                        href={app.interview.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold underline"
                      >
                        Meeting Link <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Interview Modal */}
      {interviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="saas-card w-full max-w-md p-6 space-y-4 relative">
            <button
              onClick={() => setInterviewModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            <div>
              <h3 className="font-display text-lg font-bold text-[#101828] dark:text-white">
                Schedule Interview
              </h3>
              <p className="text-xs text-slate-500">
                Candidate: {interviewModal.student?.name} • {interviewModal.job?.title}
              </p>
            </div>
            <form onSubmit={handleScheduleInterview} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Interview Round
                </label>
                <input
                  type="text"
                  required
                  value={interviewForm.round}
                  onChange={(e) => setInterviewForm({ ...interviewForm, round: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Date &amp; Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={interviewForm.scheduledAt}
                    onChange={(e) => setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Mode
                  </label>
                  <select
                    value={interviewForm.mode}
                    onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}
                    className="input-field"
                  >
                    <option>Video</option>
                    <option>Phone</option>
                    <option>In-person</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Meeting Link / Venue
                </label>
                <input
                  type="text"
                  value={interviewForm.meetingLink}
                  onChange={(e) => setInterviewForm({ ...interviewForm, meetingLink: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Notes for Candidate
                </label>
                <textarea
                  rows={2}
                  value={interviewForm.notes}
                  onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                  placeholder="Topics to prepare, interviewer panel..."
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setInterviewModal(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Confirm Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterApplicantsPage;
