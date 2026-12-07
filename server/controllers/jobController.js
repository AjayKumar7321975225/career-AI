const Job = require('../models/Job');
const Company = require('../models/Company');
const User = require('../models/User');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const StudentProfile = require('../models/StudentProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const Resume = require('../models/Resume');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { calculateJobMatch } = require('../services/matchingService');

// GET /api/jobs
const getJobs = asyncHandler(async (req, res) => {
  const {
    q = '',
    location = '',
    experience = '',
    salaryMin = '',
    salaryMax = '',
    jobType = '',
    workMode = '',
    category = '',
    skills = '',
    companyId = '',
    sort = 'latest',
    page = 1,
    limit = 9,
  } = req.query;

  const filter = {
    status: 'active',
    moderationStatus: 'approved',
  };

  if (q && q.trim()) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { skills: regex },
      { category: regex },
      { location: regex },
    ];
  }

  if (location && location.trim()) {
    filter.location = new RegExp(location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  if (experience && experience !== 'all') {
    filter.experienceLevel = experience;
  }

  if (jobType && jobType !== 'all') {
    filter.jobType = jobType;
  }

  if (workMode && workMode !== 'all') {
    filter.workMode = workMode;
  }

  if (category && category !== 'all') {
    filter.category = new RegExp(category.trim(), 'i');
  }

  if (companyId) {
    filter.company = companyId;
  }

  if (skills && skills.trim()) {
    const skillList = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillList.length > 0) {
      filter.skills = { $in: skillList.map((s) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')) };
    }
  }

  if (salaryMin) {
    filter.salaryMax = { ...(filter.salaryMax || {}), $gte: Number(salaryMin) };
  }
  if (salaryMax) {
    filter.salaryMin = { ...(filter.salaryMin || {}), $lte: Number(salaryMax) };
  }

  // Record search history for authenticated students
  if (req.user && req.user.role === 'student' && (q || location || category)) {
    await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $push: {
          searchHistory: {
            $each: [{ query: q, location, category, searchedAt: new Date() }],
            $slice: -10,
          },
        },
      }
    );
  }

  let studentProfile = null;
  let resumeSkills = [];
  let savedIds = new Set();
  let appliedIds = new Set();

  if (req.user && req.user.role === 'student') {
    studentProfile = await StudentProfile.findOne({ user: req.user._id });
    if (studentProfile?.activeResume) {
      const resume = await Resume.findById(studentProfile.activeResume);
      resumeSkills = resume?.analysis?.extractedSkills || [];
    }
    const [saved, applied] = await Promise.all([
      SavedJob.find({ user: req.user._id }).select('job'),
      Application.find({ student: req.user._id }).select('job'),
    ]);
    savedIds = new Set(saved.map((s) => s.job.toString()));
    appliedIds = new Set(applied.map((a) => a.job.toString()));
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 9));

  // If sorting by relevance and student is logged in, score all matched jobs then paginate
  if (sort === 'relevance' && studentProfile) {
    const allJobs = await Job.find(filter)
      .populate('company', 'name logo industry headquarters size isVerified')
      .lean();

    const scored = allJobs.map((job) => {
      const match = calculateJobMatch(studentProfile, job, resumeSkills);
      return {
        ...job,
        matchPercentage: match.matchPercentage,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
        matchExplanation: match.explanation,
        isSaved: savedIds.has(job._id.toString()),
        hasApplied: appliedIds.has(job._id.toString()),
      };
    });

    scored.sort((a, b) => b.matchPercentage - a.matchPercentage || new Date(b.createdAt) - new Date(a.createdAt));
    const total = scored.length;
    const paginated = scored.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    return res.json({
      success: true,
      jobs: paginated,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  }

  const sortOption =
    sort === 'salary'
      ? { salaryMax: -1, createdAt: -1 }
      : sort === 'popular'
      ? { applicantsCount: -1, viewsCount: -1 }
      : { isFeatured: -1, createdAt: -1 };

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .populate('company', 'name logo industry headquarters size isVerified')
      .sort(sortOption)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Job.countDocuments(filter),
  ]);

  const enriched = jobs.map((job) => {
    const base = {
      ...job,
      isSaved: savedIds.has(job._id.toString()),
      hasApplied: appliedIds.has(job._id.toString()),
    };
    if (studentProfile) {
      const match = calculateJobMatch(studentProfile, job, resumeSkills);
      base.matchPercentage = match.matchPercentage;
      base.matchedSkills = match.matchedSkills;
      base.missingSkills = match.missingSkills;
      base.matchExplanation = match.explanation;
    }
    return base;
  });

  res.json({
    success: true,
    jobs: enriched,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

// GET /api/jobs/landing
const getLandingData = asyncHandler(async (req, res) => {
  const [totalJobs, totalStudents, totalCompanies, totalApplications, featuredJobs, companies] = await Promise.all([
    Job.countDocuments({ status: 'active', moderationStatus: 'approved' }),
    User.countDocuments({ role: 'student' }),
    Company.countDocuments(),
    Application.countDocuments(),
    Job.find({ status: 'active', moderationStatus: 'approved' })
      .populate('company', 'name logo industry headquarters size isVerified')
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(6)
      .lean(),
    Company.find().sort({ isVerified: -1, createdAt: -1 }).limit(8).lean(),
  ]);

  // Attach open job count per company
  const jobCounts = await Job.aggregate([
    { $match: { status: 'active', moderationStatus: 'approved' } },
    { $group: { _id: '$company', openJobs: { $sum: 1 } } },
  ]);
  const countMap = new Map(jobCounts.map((c) => [c._id.toString(), c.openJobs]));

  const companiesWithCounts = companies.map((c) => ({
    ...c,
    openJobs: countMap.get(c._id.toString()) || 0,
  }));

  res.json({
    success: true,
    stats: {
      totalJobs,
      totalStudents,
      totalCompanies,
      totalApplications,
    },
    featuredJobs,
    topCompanies: companiesWithCounts,
  });
});

// GET /api/jobs/:id
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('company')
    .populate('recruiter', 'name email avatar');

  if (!job) {
    throw new ApiError(404, 'Job listing not found.');
  }

  // Only allow owner or admin to see non-approved jobs
  if (
    job.moderationStatus !== 'approved' &&
    (!req.user || (req.user.role !== 'admin' && job.recruiter._id.toString() !== req.user._id.toString()))
  ) {
    throw new ApiError(404, 'Job listing is not currently available.');
  }

  job.viewsCount += 1;
  await job.save({ validateBeforeSave: false });

  let isSaved = false;
  let existingApplication = null;
  let matchDetails = null;

  if (req.user && req.user.role === 'student') {
    const [saved, app, studentProfile] = await Promise.all([
      SavedJob.findOne({ user: req.user._id, job: job._id }),
      Application.findOne({ student: req.user._id, job: job._id }).select('status createdAt'),
      StudentProfile.findOne({ user: req.user._id }),
    ]);
    isSaved = Boolean(saved);
    existingApplication = app;

    if (studentProfile) {
      let resumeSkills = [];
      if (studentProfile.activeResume) {
        const resume = await Resume.findById(studentProfile.activeResume);
        resumeSkills = resume?.analysis?.extractedSkills || [];
      }
      matchDetails = calculateJobMatch(studentProfile, job, resumeSkills);

      // Update recentlyViewedJobs without duplicates
      await StudentProfile.updateOne(
        { user: req.user._id },
        { $pull: { recentlyViewedJobs: { job: job._id } } }
      );
      await StudentProfile.updateOne(
        { user: req.user._id },
        {
          $push: {
            recentlyViewedJobs: {
              $each: [{ job: job._id, viewedAt: new Date() }],
              $position: 0,
              $slice: 8,
            },
          },
        }
      );
    }
  }

  const relatedJobs = await Job.find({
    _id: { $ne: job._id },
    status: 'active',
    moderationStatus: 'approved',
    $or: [{ category: job.category }, { skills: { $in: job.skills || [] } }],
  })
    .populate('company', 'name logo industry')
    .limit(3)
    .lean();

  res.json({
    success: true,
    job,
    isSaved,
    existingApplication,
    matchDetails,
    relatedJobs,
  });
});

// POST /api/jobs (Recruiter)
const createJob = asyncHandler(async (req, res) => {
  const recruiterProfile = await RecruiterProfile.findOne({ user: req.user._id });
  if (!recruiterProfile || !recruiterProfile.company) {
    throw new ApiError(400, 'Please complete your company profile before posting a job.');
  }

  const {
    title,
    description,
    responsibilities = [],
    requirements = [],
    skills = [],
    category,
    jobType,
    workMode,
    location,
    experienceLevel,
    minExperience,
    maxExperience,
    salaryMin,
    salaryMax,
    salaryCurrency,
    salaryPeriod,
    educationRequirement,
    openings,
    applicationDeadline,
    status = 'active',
  } = req.body;

  if (!title || !description || !location) {
    throw new ApiError(400, 'Job title, description, and location are required.');
  }

  const job = await Job.create({
    title,
    company: recruiterProfile.company,
    recruiter: req.user._id,
    description,
    responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
    requirements: Array.isArray(requirements) ? requirements : [],
    skills: Array.isArray(skills) ? skills : [],
    category: category || 'Software Engineering',
    jobType: jobType || 'Full-time',
    workMode: workMode || 'Hybrid',
    location,
    experienceLevel: experienceLevel || '0-2 years',
    minExperience: Number(minExperience) || 0,
    maxExperience: Number(maxExperience) || 2,
    salaryMin: Number(salaryMin) || 0,
    salaryMax: Number(salaryMax) || 0,
    salaryCurrency: salaryCurrency || 'INR',
    salaryPeriod: salaryPeriod || 'year',
    educationRequirement: educationRequirement || "Bachelor's in Computer Science or related field",
    openings: Number(openings) || 1,
    applicationDeadline: applicationDeadline || undefined,
    status,
    moderationStatus: 'pending',
  });

  const populated = await Job.findById(job._id).populate('company', 'name logo industry');

  res.status(201).json({
    success: true,
    message: 'Job created and submitted for admin approval.',
    job: populated,
  });
});

// PUT /api/jobs/:id
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found.');
  }

  if (req.user.role !== 'admin' && job.recruiter.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to update this job.');
  }

  const allowedFields = [
    'title',
    'description',
    'responsibilities',
    'requirements',
    'skills',
    'category',
    'jobType',
    'workMode',
    'location',
    'experienceLevel',
    'minExperience',
    'maxExperience',
    'salaryMin',
    'salaryMax',
    'salaryCurrency',
    'salaryPeriod',
    'educationRequirement',
    'openings',
    'applicationDeadline',
    'status',
  ];

  for (const key of allowedFields) {
    if (req.body[key] !== undefined) {
      job[key] = req.body[key];
    }
  }

  await job.save();
  const updated = await Job.findById(job._id).populate('company', 'name logo industry');

  res.json({
    success: true,
    message: 'Job updated successfully.',
    job: updated,
  });
});

// DELETE /api/jobs/:id
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found.');
  }
  if (req.user.role !== 'admin' && job.recruiter.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to delete this job.');
  }

  await Promise.all([
    Application.deleteMany({ job: job._id }),
    SavedJob.deleteMany({ job: job._id }),
    job.deleteOne(),
  ]);

  res.json({ success: true, message: 'Job deleted successfully.' });
});

// GET /api/jobs/recruiter/my-jobs
const getRecruiterJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ recruiter: req.user._id })
    .populate('company', 'name logo')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, jobs });
});

module.exports = {
  getJobs,
  getLandingData,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getRecruiterJobs,
};
