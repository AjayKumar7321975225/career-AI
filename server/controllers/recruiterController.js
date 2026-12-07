const RecruiterProfile = require('../models/RecruiterProfile');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const StudentProfile = require('../models/StudentProfile');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadFileToStorage } = require('../config/cloudinary');

// GET /api/recruiter/dashboard
const getRecruiterDashboard = asyncHandler(async (req, res) => {
  const [jobs, applications, interviews, recruiterProfile] = await Promise.all([
    Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 }).lean(),
    Application.find({ recruiter: req.user._id })
      .populate('student', 'name email avatar')
      .populate('job', 'title')
      .sort({ createdAt: -1 })
      .lean(),
    Interview.find({ recruiter: req.user._id, status: 'Scheduled' })
      .populate('student', 'name email avatar')
      .populate('job', 'title')
      .sort({ scheduledAt: 1 })
      .lean(),
    RecruiterProfile.findOne({ user: req.user._id }).populate('company'),
  ]);

  const activeJobs = jobs.filter((j) => j.status === 'active' && j.moderationStatus === 'approved').length;
  const shortlistedCount = applications.filter((a) => a.status === 'Shortlisted').length;

  const statusMap = {
    Applied: 0,
    'Under Review': 0,
    Shortlisted: 0,
    Interview: 0,
    Rejected: 0,
    Selected: 0,
  };
  for (const app of applications) {
    if (statusMap[app.status] !== undefined) statusMap[app.status] += 1;
  }

  const pipelineChart = Object.entries(statusMap).map(([stage, count]) => ({ stage, count }));
  const jobsChart = jobs.slice(0, 6).map((j) => ({
    name: j.title.length > 18 ? `${j.title.slice(0, 18)}...` : j.title,
    applicants: j.applicantsCount || 0,
    views: j.viewsCount || 0,
  }));

  res.json({
    success: true,
    stats: {
      activeJobs,
      totalJobs: jobs.length,
      totalApplicants: applications.length,
      shortlistedCandidates: shortlistedCount,
      interviewsScheduled: interviews.length,
    },
    pipelineChart,
    jobsChart,
    recentApplications: applications.slice(0, 6),
    upcomingInterviews: interviews.slice(0, 4),
    company: recruiterProfile?.company || null,
  });
});

// GET /api/recruiter/profile
const getRecruiterProfile = asyncHandler(async (req, res) => {
  let profile = await RecruiterProfile.findOne({ user: req.user._id }).populate('company');
  if (!profile) {
    profile = await RecruiterProfile.create({ user: req.user._id });
  }
  res.json({ success: true, profile });
});

// PUT /api/recruiter/profile
const updateRecruiterProfile = asyncHandler(async (req, res) => {
  const { title, department, phone, linkedinUrl, bio } = req.body;
  let profile = await RecruiterProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = new RecruiterProfile({ user: req.user._id });
  }

  if (title !== undefined) profile.title = title;
  if (department !== undefined) profile.department = department;
  if (phone !== undefined) profile.phone = phone;
  if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;
  if (bio !== undefined) profile.bio = bio;

  await profile.save();
  const populated = await RecruiterProfile.findById(profile._id).populate('company');
  res.json({ success: true, message: 'Recruiter profile updated.', profile: populated });
});

// PUT /api/recruiter/company
const updateCompanyProfile = asyncHandler(async (req, res) => {
  const { name, industry, size, website, headquarters, locations, description, culture, benefits, techStack, foundedYear } = req.body;
  if (!name || !name.trim()) {
    throw new ApiError(400, 'Company name is required.');
  }

  let profile = await RecruiterProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = await RecruiterProfile.create({ user: req.user._id });
  }

  let company = profile.company ? await Company.findById(profile.company) : null;
  if (!company) {
    company = new Company({ name: name.trim(), createdBy: req.user._id });
  }

  company.name = name.trim();
  if (industry !== undefined) company.industry = industry;
  if (size !== undefined) company.size = size;
  if (website !== undefined) company.website = website;
  if (headquarters !== undefined) company.headquarters = headquarters;
  if (locations !== undefined) company.locations = locations;
  if (description !== undefined) company.description = description;
  if (culture !== undefined) company.culture = culture;
  if (benefits !== undefined) company.benefits = benefits;
  if (techStack !== undefined) company.techStack = techStack;
  if (foundedYear !== undefined) company.foundedYear = Number(foundedYear) || undefined;

  await company.save();

  if (!profile.company) {
    profile.company = company._id;
    await profile.save();
  }

  res.json({ success: true, message: 'Company profile saved.', company });
});

// POST /api/recruiter/company/logo
const uploadCompanyLogo = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select a logo image.');
  }
  const profile = await RecruiterProfile.findOne({ user: req.user._id });
  if (!profile?.company) {
    throw new ApiError(400, 'Please save your company profile first.');
  }

  const uploaded = await uploadFileToStorage(req.file, 'avatars');
  const company = await Company.findByIdAndUpdate(
    profile.company,
    { logo: uploaded.url },
    { new: true }
  );

  res.json({ success: true, message: 'Company logo updated.', company });
});

// GET /api/recruiter/candidates
const searchCandidates = asyncHandler(async (req, res) => {
  const { q = '', skill = '', location = '' } = req.query;
  const filter = {};

  if (location && location.trim()) {
    filter.location = new RegExp(location.trim(), 'i');
  }
  if (skill && skill.trim()) {
    filter.skills = new RegExp(skill.trim(), 'i');
  }

  const profiles = await StudentProfile.find(filter)
    .populate('user', 'name email avatar status')
    .populate('activeResume', 'fileName fileUrl analysis')
    .sort({ profileCompletion: -1, updatedAt: -1 })
    .lean();

  let results = profiles.filter((p) => p.user && p.user.status === 'active');

  if (q && q.trim()) {
    const qLower = q.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.user.name.toLowerCase().includes(qLower) ||
        (p.headline || '').toLowerCase().includes(qLower) ||
        (p.skills || []).some((s) => s.toLowerCase().includes(qLower))
    );
  }

  res.json({ success: true, candidates: results });
});

module.exports = {
  getRecruiterDashboard,
  getRecruiterProfile,
  updateRecruiterProfile,
  updateCompanyProfile,
  uploadCompanyLogo,
  searchCandidates,
};
