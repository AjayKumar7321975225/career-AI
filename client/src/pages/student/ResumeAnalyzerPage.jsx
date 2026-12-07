import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSearch,
  Info,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import api, { getAssetUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const TARGET_ROLES = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Data Scientist',
  'AI/ML Engineer',
  'DevOps Engineer',
];

const ResumeAnalyzerPage = () => {
  const { refreshUser } = useAuth();
  const toast = useToast();

  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [aiStatus, setAiStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [targetJobId, setTargetJobId] = useState('');

  const loadData = async () => {
    try {
      const [resRes, jobsRes] = await Promise.all([
        api.get('/ai/resumes'),
        api.get('/jobs?limit=25'),
      ]);
      const list = resRes.data.resumes || [];
      setResumes(list);
      setAiStatus(resRes.data.aiStatus);
      setJobs(jobsRes.data.jobs || []);
      if (list.length > 0 && !selectedResume) {
        setSelectedResume(list.find((r) => r.isPrimary) || list[0]);
      }
    } catch {
      toast.error('Failed to load resume analyzer data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAnalyzeUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a PDF, DOCX, or TXT resume file.');
      return;
    }
    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('targetRole', targetRole);
      if (targetJobId) formData.append('jobId', targetJobId);

      const { data } = await api.post('/ai/resume/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSelectedResume(data.resume);
      setResumes((prev) => [data.resume, ...prev.map((r) => ({ ...r, isPrimary: false }))]);
      setAiStatus(data.aiStatus);
      setFile(null);
      await refreshUser();
      toast.success('Resume analyzed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resume analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCompareExisting = async () => {
    if (!selectedResume) return;
    setAnalyzing(true);
    try {
      const { data } = await api.post(`/ai/resume/${selectedResume._id}/compare`, {
        targetRole,
        jobId: targetJobId,
      });
      setSelectedResume(data.resume);
      setResumes((prev) => prev.map((r) => (r._id === data.resume._id ? data.resume : r)));
      toast.success('Comparison analysis updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Comparison failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteResume = async (id) => {
    try {
      await api.delete(`/ai/resumes/${id}`);
      const remaining = resumes.filter((r) => r._id !== id);
      setResumes(remaining);
      if (selectedResume?._id === id) {
        setSelectedResume(remaining[0] || null);
      }
      toast.success('Resume deleted.');
    } catch {
      toast.error('Failed to delete resume.');
    }
  };

  if (loading) return <DashboardSkeleton />;

  const analysis = selectedResume?.analysis;
  const radarData = analysis?.sectionScores
    ? [
        { metric: 'Formatting', score: analysis.sectionScores.formatting || 0 },
        { metric: 'Keywords', score: analysis.sectionScores.keywords || 0 },
        { metric: 'Impact', score: analysis.sectionScores.impact || 0 },
        { metric: 'Experience', score: analysis.sectionScores.experience || 0 },
        { metric: 'Education', score: analysis.sectionScores.education || 0 },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white flex items-center gap-2">
            <FileSearch className="w-6 h-6 text-[#635BFF]" />
            AI Resume Analyzer
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Extract skills from your PDF resume, evaluate ATS readiness, and compare against live job listings.
          </p>
        </div>
      </div>

      {/* AI Setup / Mode Banner */}
      {aiStatus && (
        <div
          className={`p-4 rounded-2xl border flex items-start gap-3 text-xs sm:text-sm ${
            aiStatus.configured
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
              : 'bg-indigo-50/70 border-indigo-200 text-slate-700 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-slate-300'
          }`}
        >
          <Info className="w-5 h-5 text-[#635BFF] dark:text-[#22D3EE] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              {aiStatus.configured
                ? `Live AI Active (${aiStatus.provider.toUpperCase()} • ${aiStatus.model})`
                : 'AI Demo Mode Active'}
            </p>
            {!aiStatus.configured && <p className="mt-0.5 opacity-90">{aiStatus.setupInstructions}</p>}
          </div>
        </div>
      )}

      {/* Upload & Target Selector */}
      <form onSubmit={handleAnalyzeUpload} className="saas-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
        <div className="lg:col-span-5">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Upload Resume (PDF, DOCX, TXT)
          </label>
          <label className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:border-[#635BFF] text-sm text-slate-600 dark:text-slate-300">
            <Upload className="w-4 h-4 text-[#635BFF]" />
            <span className="truncate">{file ? file.name : 'Choose resume PDF to analyze'}</span>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>

        <div className="lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Target Role
          </label>
          <select
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="input-field"
          >
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Compare Job (Optional)
          </label>
          <select
            value={targetJobId}
            onChange={(e) => setTargetJobId(e.target.value)}
            className="input-field"
          >
            <option value="">Role Benchmark</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2 flex gap-2">
          <button type="submit" disabled={analyzing} className="btn-primary w-full justify-center">
            <Sparkles className="w-4 h-4" />
            {analyzing ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
      </form>

      {/* Main Analysis Dashboard */}
      {selectedResume && analysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Scores & Radar */}
          <div className="lg:col-span-5 space-y-6">
            <div className="saas-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Analyzing Resume</p>
                  <h2 className="font-display font-bold text-base text-[#101828] dark:text-white truncate max-w-[220px]">
                    {selectedResume.fileName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleCompareExisting}
                  disabled={analyzing}
                  className="btn-secondary !py-1.5 !px-3 !text-xs"
                >
                  Re-check vs Target
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/60 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Overall Score</p>
                  <p className="font-display text-4xl font-extrabold text-[#635BFF] dark:text-[#22D3EE] mt-1">
                    {analysis.score}%
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/40 border border-cyan-200/70 dark:border-cyan-800/60 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400">ATS Compatibility</p>
                  <p className="font-display text-4xl font-extrabold text-cyan-600 dark:text-[#22D3EE] mt-1">
                    {analysis.atsScore}%
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {analysis.summary}
              </p>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#CBD5E1" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="#635BFF"
                      fill="#635BFF"
                      fillOpacity={0.35}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Saved Resumes List */}
            <div className="saas-card p-5 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#101828] dark:text-white">
                Uploaded Resumes ({resumes.length})
              </h3>
              <div className="space-y-2">
                {resumes.map((r) => (
                  <div
                    key={r._id}
                    onClick={() => setSelectedResume(r)}
                    className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-2 transition-all ${
                      selectedResume._id === r._id
                        ? 'border-[#635BFF] bg-indigo-50/50 dark:bg-indigo-950/40'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#101828] dark:text-white truncate">
                        {r.fileName}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Score: {r.analysis?.score || 0}%
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={getAssetUrl(r.fileUrl)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                        title="Download"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteResume(r._id);
                        }}
                        className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Skills, Strengths, Improvements, Job Comparison */}
          <div className="lg:col-span-7 space-y-6">
            {analysis.jobComparison?.jobTitle && (
              <div className="saas-card p-6 border-[#635BFF]/30 bg-gradient-to-br from-indigo-50/60 to-white dark:from-indigo-950/30 dark:to-slate-900 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
                    Job Match: {analysis.jobComparison.jobTitle}
                  </h3>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#635BFF] text-white">
                    {analysis.jobComparison.matchPercentage}% Skill Fit
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(analysis.jobComparison.matchedSkills || []).map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      ✓ {s}
                    </span>
                  ))}
                  {(analysis.jobComparison.missingSkills || []).map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      + Missing: {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="saas-card p-6 space-y-5">
              <div>
                <h3 className="font-display font-bold text-base text-[#101828] dark:text-white mb-2.5">
                  Detected Skills ({analysis.extractedSkills?.length || 0})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(analysis.extractedSkills || []).map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-base text-[#101828] dark:text-white mb-2.5">
                  Missing Skills for {analysis.targetRole || targetRole}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(analysis.missingSkills || []).length > 0 ? (
                    analysis.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-emerald-600 font-medium">
                      Great coverage! All core skills for this role were detected.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="saas-card p-6 space-y-3">
                <h3 className="font-display font-bold text-base text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Key Strengths
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {(analysis.strengths || []).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="saas-card p-6 space-y-3">
                <h3 className="font-display font-bold text-base text-amber-700 dark:text-amber-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Improvement Areas
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {(analysis.improvements || []).map((imp, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="saas-card p-10 text-center text-sm text-slate-500">
          Upload a PDF resume above to view your instant ATS score, skill extraction, and job comparison.
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzerPage;
