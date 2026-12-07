const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Interview = require('../models/Interview');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { calculateJobMatch } = require('../services/matchingService');
const { ROLE_BENCHMARKS } = require('../services/aiService');

const LEARNING_RESOURCES = {
  TypeScript: { resource: 'TypeScript Handbook & Total TypeScript', estWeeks: 2, priority: 'High' },
  Docker: { resource: 'Docker Official Getting Started & Compose Labs', estWeeks: 2, priority: 'High' },
  Kubernetes: { resource: 'Kubernetes Basics on Katacoda / KodeKloud', estWeeks: 3, priority: 'Medium' },
  AWS: { resource: 'AWS Cloud Practitioner & EC2/S3 Hands-on', estWeeks: 4, priority: 'High' },
  'System Design': { resource: 'System Design Primer (GitHub) & ByteByteGo', estWeeks: 4, priority: 'High' },
  React: { resource: 'React Official Docs (react.dev) & Hooks Patterns', estWeeks: 2, priority: 'High' },
  'Node.js': { resource: 'Node.js Best Practices & Express Security Guide', estWeeks: 2, priority: 'High' },
  MongoDB: { resource: 'MongoDB University M001 & Aggregation Framework', estWeeks: 2, priority: 'Medium' },
  PostgreSQL: { resource: 'PostgreSQL Tutorial & Indexing Deep Dive', estWeeks: 2, priority: 'Medium' },
  Redis: { resource: 'Redis University RU101 Caching Patterns', estWeeks: 1, priority: 'Medium' },
  Testing: { resource: 'Jest & React Testing Library Practical Guide', estWeeks: 2, priority: 'Medium' },
  Python: { resource: 'Real Python & FastAPI Production Patterns', estWeeks: 2, priority: 'High' },
  'Machine Learning': { resource: 'Andrew Ng ML Specialization & Scikit-Learn', estWeeks: 5, priority: 'High' },
  'Data Structures': { resource: 'NeetCode 150 & Striver SDE Sheet', estWeeks: 6, priority: 'High' },
};

// GET /api/student/dashboard
const getDashboardOverview = asyncHandler(async (req, res) => {
  let profile = await StudentProfile.findOne({ user: req.user._id })
    .populate('activeResume')
    .populate({
      path: 'recentlyViewedJobs.job',
      select: 'title location jobType company salaryMin salaryMax',
      populate: { path: 'company', select: 'name logo' },
    });

  if (!profile) {
    profile = new StudentProfile({ user: req.user._id, headline: 'Computer Science Student' });
    profile.calculateCompletion();
    await profile.save();
  }

  const [applications, savedJobsCount, interviews, activeJobs] = await Promise.all([
    Application.find({ student: req.user._id })
      .populate('job', 'title location jobType')
      .populate('company', 'name logo')
      .sort({ createdAt: -1 })
      .lean(),
    SavedJob.countDocuments({ user: req.user._id }),
    Interview.find({ student: req.user._id, status: 'Scheduled' })
      .populate('job', 'title')
      .populate('company', 'name logo')
      .sort({ scheduledAt: 1 })
      .lean(),
    Job.find({ status: 'active', moderationStatus: 'approved' })
      .populate('company', 'name logo industry headquarters')
      .limit(20)
      .lean(),
  ]);

  const resumeSkills = profile.activeResume?.analysis?.extractedSkills || [];
  const appliedIds = new Set(applications.map((a) => a.job?._id?.toString()));

  const recommendedJobs = activeJobs
    .filter((job) => !appliedIds.has(job._id.toString()))
    .map((job) => {
      const match = calculateJobMatch(profile, job, resumeSkills);
      return {
        ...job,
        matchPercentage: match.matchPercentage,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
        matchExplanation: match.explanation,
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 4);

  const statusCounts = {
    Applied: 0,
    'Under Review': 0,
    Shortlisted: 0,
    Interview: 0,
    Rejected: 0,
    Selected: 0,
  };
  for (const app of applications) {
    if (statusCounts[app.status] !== undefined) {
      statusCounts[app.status] += 1;
    }
  }

  const applicationChart = Object.entries(statusCounts).map(([name, count]) => ({
    name,
    count,
  }));

  const recentActivities = applications.slice(0, 5).map((app) => ({
    id: app._id,
    title: `Applied to ${app.job?.title || 'Role'}`,
    subtitle: `${app.company?.name || 'Company'} • Status: ${app.status}`,
    date: app.createdAt,
    status: app.status,
  }));

  res.json({
    success: true,
    stats: {
      profileCompletion: profile.profileCompletion,
      totalApplications: applications.length,
      savedJobs: savedJobsCount,
      interviewsScheduled: interviews.length,
    },
    recommendedJobs,
    recentActivities,
    upcomingInterviews: interviews.slice(0, 3),
    applicationChart,
    recentlyViewedJobs: (profile.recentlyViewedJobs || []).filter((item) => item.job),
  });
});

// GET /api/student/profile
const getProfile = asyncHandler(async (req, res) => {
  let profile = await StudentProfile.findOne({ user: req.user._id }).populate('activeResume');
  if (!profile) {
    profile = new StudentProfile({ user: req.user._id });
    profile.calculateCompletion();
    await profile.save();
  }
  res.json({ success: true, profile });
});

// PUT /api/student/profile
const updateProfile = asyncHandler(async (req, res) => {
  let profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = new StudentProfile({ user: req.user._id });
  }

  const allowed = [
    'headline',
    'bio',
    'phone',
    'location',
    'preferredLocations',
    'preferredJobTypes',
    'preferredRoles',
    'expectedSalary',
    'yearsOfExperience',
    'skills',
    'education',
    'experience',
    'projects',
    'certifications',
    'portfolioUrl',
    'githubUrl',
    'linkedinUrl',
  ];

  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      profile[field] = req.body[field];
    }
  }

  profile.calculateCompletion();
  await profile.save();

  const populated = await StudentProfile.findById(profile._id).populate('activeResume');
  res.json({
    success: true,
    message: 'Profile updated successfully.',
    profile: populated,
  });
});

// GET /api/student/saved-jobs
const getSavedJobs = asyncHandler(async (req, res) => {
  const saved = await SavedJob.find({ user: req.user._id })
    .populate({
      path: 'job',
      populate: { path: 'company', select: 'name logo industry headquarters' },
    })
    .sort({ createdAt: -1 })
    .lean();

  const jobs = saved.filter((s) => s.job).map((s) => ({ ...s.job, savedAt: s.createdAt }));
  res.json({ success: true, savedJobs: jobs });
});

// POST /api/student/saved-jobs/:jobId
const toggleSaveJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const job = await Job.findById(jobId);
  if (!job) {
    throw new ApiError(404, 'Job not found.');
  }

  const existing = await SavedJob.findOne({ user: req.user._id, job: jobId });
  if (existing) {
    await existing.deleteOne();
    return res.json({ success: true, saved: false, message: 'Removed from saved jobs.' });
  }

  await SavedJob.create({ user: req.user._id, job: jobId });
  res.status(201).json({ success: true, saved: true, message: 'Job saved to your bookmarks.' });
});

// GET /api/student/recommendations
const getRecommendedJobs = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id }).populate('activeResume');
  const resumeSkills = profile?.activeResume?.analysis?.extractedSkills || [];

  const [jobs, saved, applied] = await Promise.all([
    Job.find({ status: 'active', moderationStatus: 'approved' })
      .populate('company', 'name logo industry headquarters size isVerified')
      .lean(),
    SavedJob.find({ user: req.user._id }).select('job'),
    Application.find({ student: req.user._id }).select('job'),
  ]);

  const savedSet = new Set(saved.map((s) => s.job.toString()));
  const appliedSet = new Set(applied.map((a) => a.job.toString()));

  const recommendations = jobs
    .map((job) => {
      const match = calculateJobMatch(profile || {}, job, resumeSkills);
      return {
        ...job,
        matchPercentage: match.matchPercentage,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
        matchBreakdown: match.breakdown,
        matchExplanation: match.explanation,
        isSaved: savedSet.has(job._id.toString()),
        hasApplied: appliedSet.has(job._id.toString()),
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);

  res.json({ success: true, recommendations });
});

// GET /api/student/skill-gap?targetRole=...
const getSkillGapAnalysis = asyncHandler(async (req, res) => {
  const targetRole = req.query.targetRole || 'Full Stack Developer';
  const profile = await StudentProfile.findOne({ user: req.user._id }).populate('activeResume');

  const profileSkills = profile?.skills || [];
  const resumeSkills = profile?.activeResume?.analysis?.extractedSkills || [];
  const userSkills = [...new Set([...profileSkills, ...resumeSkills])];
  const userSkillLower = new Set(userSkills.map((s) => s.toLowerCase()));

  const benchmark = ROLE_BENCHMARKS[targetRole] || ROLE_BENCHMARKS['Full Stack Developer'];
  const matchedSkills = benchmark.filter((s) => userSkillLower.has(s.toLowerCase()));
  const missingSkills = benchmark.filter((s) => !userSkillLower.has(s.toLowerCase()));

  const readinessScore = benchmark.length
    ? Math.round((matchedSkills.length / benchmark.length) * 100)
    : 0;

  // Compute market demand across active jobs
  const activeJobs = await Job.find({ status: 'active', moderationStatus: 'approved' }).select('skills').lean();
  const demandCount = {};
  for (const job of activeJobs) {
    for (const sk of job.skills || []) {
      demandCount[sk] = (demandCount[sk] || 0) + 1;
    }
  }

  const skillComparisonChart = benchmark.map((skill) => ({
    skill,
    yourLevel: userSkillLower.has(skill.toLowerCase()) ? 90 : 15,
    marketDemand: Math.min(100, 50 + (demandCount[skill] || 1) * 10),
  }));

  const learningRoadmap = missingSkills.map((skill) => {
    const info = LEARNING_RESOURCES[skill] || {
      resource: `Official ${skill} Documentation & Hands-on Project`,
      estWeeks: 2,
      priority: 'Medium',
    };
    return { skill, ...info };
  });

  res.json({
    success: true,
    targetRole,
    availableRoles: Object.keys(ROLE_BENCHMARKS),
    readinessScore,
    userSkills,
    matchedSkills,
    missingSkills,
    skillComparisonChart,
    learningRoadmap,
  });
});

// DELETE /api/student/search-history
const clearSearchHistory = asyncHandler(async (req, res) => {
  await StudentProfile.findOneAndUpdate({ user: req.user._id }, { $set: { searchHistory: [] } });
  res.json({ success: true, message: 'Search history cleared.' });
});

module.exports = {
  getDashboardOverview,
  getProfile,
  updateProfile,
  getSavedJobs,
  toggleSaveJob,
  getRecommendedJobs,
  getSkillGapAnalysis,
  clearSearchHistory,
};
