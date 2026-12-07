import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  Globe,
  MapPin,
  Share2,
  Sparkles,
  Upload,
  Users,
  X,
} from 'lucide-react';
import api, { getAssetUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatRelativeDate, formatSalary, getInitials } from '../../utils/formatters';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import JobCard from '../../components/jobs/JobCard';

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resumes, setResumes] = useState([]);

  const [applyOpen, setApplyOpen] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading job details');
  const [reportDesc, setReportDesc] = useState('');

  useEffect(() => {
    const loadJob = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/jobs/${id}`);
        setData(res.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Job not found.');
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id, toast]);

  useEffect(() => {
    if (user?.role === 'student') {
      api.get('/ai/resumes').then((res) => {
        const list = res.data.resumes || [];
        setResumes(list);
        const primary = list.find((r) => r.isPrimary) || list[0];
        if (primary) setSelectedResumeId(primary._id);
      }).catch(() => {});
    }
  }, [user]);

  const handleToggleSave = async () => {
    if (!user || user.role !== 'student') {
      toast.info('Please log in as a student to bookmark jobs.');
      return;
    }
    try {
      const res = await api.post(`/student/saved-jobs/${id}`);
      setData((prev) => ({ ...prev, isSaved: res.data.saved }));
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Job link copied to clipboard!');
    } catch {
      toast.info('Copy this page URL from your address bar to share.');
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile && !selectedResumeId) {
      toast.error('Please upload a resume PDF or select an existing resume.');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('jobId', id);
      formData.append('coverLetter', coverLetter);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      } else {
        formData.append('resumeId', selectedResumeId);
      }

      const res = await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setData((prev) => ({
        ...prev,
        existingApplication: res.data.application,
      }));
      setApplyOpen(false);
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reports', {
        targetType: 'job',
        targetId: id,
        targetTitle: data?.job?.title,
        reason: reportReason,
        description: reportDesc,
      });
      setReportOpen(false);
      setReportDesc('');
      toast.success('Report submitted to moderation team.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!data?.job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-3">Job not found</h2>
        <Link to="/jobs" className="btn-primary">Back to Jobs</Link>
      </div>
    );
  }

  const { job, isSaved, existingApplication, matchDetails, relatedJobs } = data;
  const company = job.company || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#635BFF] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to listings
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Job Details */}
        <div className="lg:col-span-8 space-y-6">
          <div className="saas-card p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                {company.logo ? (
                  <img
                    src={getAssetUrl(company.logo)}
                    alt={company.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#101828] to-[#635BFF] text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
                    {getInitials(company.name)}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#635BFF] dark:text-[#22D3EE]">
                      {company.name}
                    </span>
                    {company.isVerified && <BadgeCheck className="w-4 h-4 text-[#635BFF]" />}
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white mt-1">
                    {job.title}
                  </h1>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      {job.location} ({job.workMode})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4" />
                      {job.jobType} • {job.experienceLevel}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      Posted {formatRelativeDate(job.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4" />
                      {job.applicantsCount || 0} applicants
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button onClick={handleToggleSave} className="btn-secondary !px-3" title="Save job">
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#635BFF] text-[#635BFF]' : ''}`} />
                </button>
                <button onClick={handleShare} className="btn-secondary !px-3" title="Share job">
                  <Share2 className="w-4 h-4" />
                </button>
                {user && (
                  <button
                    onClick={() => setReportOpen(true)}
                    className="btn-secondary !px-3 text-rose-500"
                    title="Report job"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">Offered Compensation</p>
                <p className="text-xl font-display font-bold text-[#101828] dark:text-white">
                  {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)}
                </p>
              </div>

              {user?.role === 'student' ? (
                existingApplication ? (
                  <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    Applied ({existingApplication.status})
                  </div>
                ) : (
                  <button onClick={() => setApplyOpen(true)} className="btn-primary !px-7 !py-3">
                    Apply Now
                  </button>
                )
              ) : !user ? (
                <Link to="/login" className="btn-primary !px-7 !py-3">
                  Sign in as Student to Apply
                </Link>
              ) : null}
            </div>
          </div>

          {/* Transparent AI Match Breakdown for Logged-In Students */}
          {matchDetails && (
            <div className="saas-card p-6 border-[#635BFF]/30 bg-gradient-to-br from-indigo-50/60 via-white to-cyan-50/40 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#635BFF] dark:text-[#22D3EE]" />
                  <h2 className="font-display font-bold text-lg text-[#101828] dark:text-white">
                    AI Compatibility Analysis
                  </h2>
                </div>
                <span className="px-3.5 py-1.5 rounded-full text-sm font-bold bg-[#635BFF] text-white">
                  {matchDetails.matchPercentage}% Match
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{matchDetails.explanation}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-2">Matched Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {matchDetails.matchedSkills.length > 0 ? (
                      matchDetails.matchedSkills.map((s) => (
                        <span key={s} className="px-2.5 py-1 rounded-lg bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-medium">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400">Add skills to your profile to view matches</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-amber-700 dark:text-amber-400 mb-2">Skills to Develop</p>
                  <div className="flex flex-wrap gap-1.5">
                    {matchDetails.missingSkills.length > 0 ? (
                      matchDetails.missingSkills.map((s) => (
                        <span key={s} className="px-2.5 py-1 rounded-lg bg-amber-100/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-medium">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-emerald-600 font-medium">All required skills covered!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Description & Requirements */}
          <div className="saas-card p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white mb-3">
                Role Overview
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {job.responsibilities?.length > 0 && (
              <div>
                <h3 className="font-display text-base font-bold text-[#101828] dark:text-white mb-3">
                  Key Responsibilities
                </h3>
                <ul className="space-y-2">
                  {job.responsibilities.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-[#635BFF] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements?.length > 0 && (
              <div>
                <h3 className="font-display text-base font-bold text-[#101828] dark:text-white mb-3">
                  Requirements &amp; Qualifications
                </h3>
                <ul className="space-y-2">
                  {job.requirements.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="font-display text-base font-bold text-[#101828] dark:text-white mb-3">
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {(job.skills || []).map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Company Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="saas-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Building2 className="w-5 h-5 text-[#635BFF]" />
              <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
                About {company.name}
              </h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {company.description || 'Innovative technology company hiring talented engineers and graduates.'}
            </p>
            <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
              <p><strong className="text-[#101828] dark:text-slate-200">Industry:</strong> {company.industry}</p>
              <p><strong className="text-[#101828] dark:text-slate-200">Company Size:</strong> {company.size} employees</p>
              <p><strong className="text-[#101828] dark:text-slate-200">Headquarters:</strong> {company.headquarters}</p>
              <p><strong className="text-[#101828] dark:text-slate-200">Education:</strong> {job.educationRequirement}</p>
            </div>
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary w-full justify-center !text-xs"
              >
                <Globe className="w-3.5 h-3.5" />
                Visit Company Website
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {relatedJobs?.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
                Similar Openings
              </h3>
              {relatedJobs.map((rj) => (
                <JobCard key={rj._id} job={rj} showMatch={false} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {applyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="saas-card w-full max-w-lg p-6 space-y-5 relative">
            <button
              onClick={() => setApplyOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="font-display text-xl font-bold text-[#101828] dark:text-white">
                Apply for {job.title}
              </h3>
              <p className="text-xs text-slate-500 mt-1">{company.name} • {job.location}</p>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              {resumes.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Select Saved Resume
                  </label>
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    disabled={Boolean(resumeFile)}
                    className="input-field"
                  >
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.fileName} (ATS Score: {r.analysis?.score || 0}%)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Or Upload New Resume (PDF/DOCX)
                </label>
                <label className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:border-[#635BFF] text-sm text-slate-500">
                  <Upload className="w-4 h-4 text-[#635BFF]" />
                  <span>{resumeFile ? resumeFile.name : 'Choose PDF or DOCX file (Max 5MB)'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Cover Letter / Note to Recruiter
                </label>
                <textarea
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Highlight why you are a strong fit for this role..."
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setApplyOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Job Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="saas-card w-full max-w-md p-6 space-y-4 relative">
            <button
              onClick={() => setReportOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display text-lg font-bold text-[#101828] dark:text-white">
              Report Job Listing
            </h3>
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Reason
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="input-field"
                >
                  <option>Misleading job details</option>
                  <option>Suspicious or scam listing</option>
                  <option>Inappropriate content</option>
                  <option>Expired or duplicate posting</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Additional Details
                </label>
                <textarea
                  rows={3}
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Describe the issue for our admin moderation team..."
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setReportOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary !bg-rose-600 hover:!bg-rose-700">
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetailsPage;
