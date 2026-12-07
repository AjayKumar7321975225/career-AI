const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Report = require('../models/Report');
const Resume = require('../models/Resume');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

// GET /api/admin/dashboard
const getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalStudents,
    totalRecruiters,
    totalJobs,
    totalApplications,
    pendingJobsCount,
    openReportsCount,
    jobsByCategory,
    applicationsByStatus,
    recentJobs,
    recentUsers,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'recruiter' }),
    Job.countDocuments(),
    Application.countDocuments(),
    Job.countDocuments({ moderationStatus: 'pending' }),
    Report.countDocuments({ status: 'open' }),
    Job.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Job.find()
      .populate('company', 'name logo')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    User.find()
      .select('name email role status createdAt avatar')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  res.json({
    success: true,
    stats: {
      totalStudents,
      totalRecruiters,
      totalJobs,
      totalApplications,
      pendingJobsCount,
      openReportsCount,
    },
    charts: {
      jobsByCategory: jobsByCategory.map((c) => ({ category: c._id || 'Other', count: c.count })),
      applicationsByStatus: applicationsByStatus.map((s) => ({ status: s._id, count: s.count })),
    },
    recentJobs,
    recentUsers,
  });
});

// GET /api/admin/students
const getStudents = asyncHandler(async (req, res) => {
  const { q = '', status = 'all' } = req.query;
  const filter = { role: 'student' };
  if (status !== 'all') filter.status = status;
  if (q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();
  const profiles = await StudentProfile.find({ user: { $in: users.map((u) => u._id) } }).lean();
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  const appCounts = await Application.aggregate([
    { $group: { _id: '$student', count: { $sum: 1 } } },
  ]);
  const appMap = new Map(appCounts.map((a) => [a._id.toString(), a.count]));

  const students = users.map((u) => ({
    ...u,
    profile: profileMap.get(u._id.toString()) || null,
    applicationsCount: appMap.get(u._id.toString()) || 0,
  }));

  res.json({ success: true, students });
});

// GET /api/admin/recruiters
const getRecruiters = asyncHandler(async (req, res) => {
  const { q = '', status = 'all' } = req.query;
  const filter = { role: 'recruiter' };
  if (status !== 'all') filter.status = status;
  if (q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();
  const profiles = await RecruiterProfile.find({ user: { $in: users.map((u) => u._id) } })
    .populate('company', 'name industry headquarters isVerified')
    .lean();
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  const jobCounts = await Job.aggregate([
    { $group: { _id: '$recruiter', count: { $sum: 1 } } },
  ]);
  const jobMap = new Map(jobCounts.map((j) => [j._id.toString(), j.count]));

  const recruiters = users.map((u) => ({
    ...u,
    profile: profileMap.get(u._id.toString()) || null,
    jobsCount: jobMap.get(u._id.toString()) || 0,
  }));

  res.json({ success: true, recruiters });
});

// PATCH /api/admin/users/:id/status
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (user.role === 'admin') throw new ApiError(400, 'Cannot modify admin account status.');

  user.status = req.body.status || (user.status === 'active' ? 'suspended' : 'active');
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: `User account ${user.status === 'active' ? 'activated' : 'suspended'}.`,
    user,
  });
});

// PATCH /api/admin/recruiters/:id/verify
const verifyRecruiter = asyncHandler(async (req, res) => {
  const profile = await RecruiterProfile.findOne({ user: req.params.id });
  if (!profile) throw new ApiError(404, 'Recruiter profile not found.');

  profile.isVerified = req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : !profile.isVerified;
  await profile.save();

  if (profile.company) {
    await Company.findByIdAndUpdate(profile.company, { isVerified: profile.isVerified });
  }

  res.json({
    success: true,
    message: `Recruiter ${profile.isVerified ? 'verified' : 'unverified'}.`,
    isVerified: profile.isVerified,
  });
});

// DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (user.role === 'admin') throw new ApiError(400, 'Cannot delete admin user.');

  if (user.role === 'student') {
    await Promise.all([
      StudentProfile.deleteOne({ user: user._id }),
      Application.deleteMany({ student: user._id }),
      SavedJob.deleteMany({ user: user._id }),
      Resume.deleteMany({ user: user._id }),
    ]);
  } else if (user.role === 'recruiter') {
    const recruiterJobs = await Job.find({ recruiter: user._id }).select('_id');
    const jobIds = recruiterJobs.map((j) => j._id);
    await Promise.all([
      RecruiterProfile.deleteOne({ user: user._id }),
      Application.deleteMany({ job: { $in: jobIds } }),
      SavedJob.deleteMany({ job: { $in: jobIds } }),
      Job.deleteMany({ recruiter: user._id }),
    ]);
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User and associated data removed.' });
});

// GET /api/admin/jobs
const getAllJobsAdmin = asyncHandler(async (req, res) => {
  const { moderationStatus = 'all', q = '' } = req.query;
  const filter = {};
  if (moderationStatus !== 'all') filter.moderationStatus = moderationStatus;
  if (q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ title: regex }, { location: regex }, { category: regex }];
  }

  const jobs = await Job.find(filter)
    .populate('company', 'name logo industry')
    .populate('recruiter', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, jobs });
});

// PATCH /api/admin/jobs/:id/moderate
const moderateJob = asyncHandler(async (req, res) => {
  const { moderationStatus, moderationNote = '', isFeatured } = req.body;
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found.');

  if (moderationStatus) {
    if (!['approved', 'pending', 'rejected'].includes(moderationStatus)) {
      throw new ApiError(400, 'Invalid moderation status.');
    }
    job.moderationStatus = moderationStatus;
    job.moderationNote = moderationNote;

    await createNotification({
      userId: job.recruiter,
      type: 'moderation',
      title: `Job ${moderationStatus === 'approved' ? 'Approved' : moderationStatus === 'rejected' ? 'Rejected' : 'Updated'}`,
      message:
        moderationStatus === 'approved'
          ? `Your job listing "${job.title}" has been approved and is now live.`
          : `Your job listing "${job.title}" was marked as ${moderationStatus}. ${moderationNote}`,
      link: '/recruiter/jobs',
      sendEmailAlert: true,
    });
  }

  if (isFeatured !== undefined) {
    job.isFeatured = Boolean(isFeatured);
  }

  await job.save();
  res.json({ success: true, message: 'Job moderation updated.', job });
});

// GET /api/admin/reports
const getReports = asyncHandler(async (req, res) => {
  const reports = await Report.find()
    .populate('reporter', 'name email role')
    .populate('resolvedBy', 'name')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, reports });
});

// POST /api/reports (Authenticated user)
const createReport = asyncHandler(async (req, res) => {
  const { targetType = 'job', targetId, targetTitle = '', reason, description = '' } = req.body;
  if (!targetId || !reason) {
    throw new ApiError(400, 'Target ID and reason are required.');
  }

  const report = await Report.create({
    reporter: req.user._id,
    targetType,
    targetId,
    targetTitle,
    reason,
    description,
  });

  res.status(201).json({
    success: true,
    message: 'Report submitted. Our moderation team will review it shortly.',
    report,
  });
});

// PATCH /api/admin/reports/:id
const resolveReport = asyncHandler(async (req, res) => {
  const { status, resolutionNote = '', removeTargetJob = false } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) throw new ApiError(404, 'Report not found.');

  if (!['open', 'resolved', 'dismissed'].includes(status)) {
    throw new ApiError(400, 'Invalid report status.');
  }

  report.status = status;
  report.resolutionNote = resolutionNote;
  report.resolvedBy = req.user._id;
  await report.save();

  if (removeTargetJob && report.targetType === 'job') {
    await Job.findByIdAndUpdate(report.targetId, {
      moderationStatus: 'rejected',
      status: 'closed',
      moderationNote: `Removed due to report: ${report.reason}`,
    });
  }

  res.json({ success: true, message: 'Report updated.', report });
});

module.exports = {
  getAdminDashboard,
  getStudents,
  getRecruiters,
  toggleUserStatus,
  verifyRecruiter,
  deleteUser,
  getAllJobsAdmin,
  moderateJob,
  getReports,
  createReport,
  resolveReport,
};
