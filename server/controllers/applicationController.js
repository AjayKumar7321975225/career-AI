const Application = require('../models/Application');
const Job = require('../models/Job');
const StudentProfile = require('../models/StudentProfile');
const Resume = require('../models/Resume');
const Interview = require('../models/Interview');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadFileToStorage } = require('../config/cloudinary');
const { extractTextFromResumeBuffer, analyzeResume } = require('../services/aiService');
const { calculateJobMatch } = require('../services/matchingService');
const { createNotification } = require('../services/notificationService');

// POST /api/applications
const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, coverLetter = '', resumeId } = req.body;
  if (!jobId) {
    throw new ApiError(400, 'Job ID is required.');
  }

  const job = await Job.findById(jobId).populate('company', 'name');
  if (!job || job.status !== 'active' || job.moderationStatus !== 'approved') {
    throw new ApiError(404, 'This job is no longer accepting applications.');
  }

  const existing = await Application.findOne({ job: job._id, student: req.user._id });
  if (existing) {
    throw new ApiError(409, 'You have already applied for this position.');
  }

  const studentProfile = await StudentProfile.findOne({ user: req.user._id });
  let selectedResume = null;

  if (req.file) {
    const uploaded = await uploadFileToStorage(req.file, 'resumes');
    const extractedText = await extractTextFromResumeBuffer(req.file.buffer, req.file.mimetype, req.file.originalname);
    const { analysis } = await analyzeResume({ text: extractedText, targetJob: job });

    selectedResume = await Resume.create({
      user: req.user._id,
      fileName: req.file.originalname,
      fileUrl: uploaded.url,
      publicId: uploaded.publicId,
      storageType: uploaded.storageType,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      extractedText,
      isPrimary: !studentProfile?.activeResume,
      analysis,
    });

    if (studentProfile && !studentProfile.activeResume) {
      studentProfile.activeResume = selectedResume._id;
      studentProfile.calculateCompletion();
      await studentProfile.save();
    }
  } else if (resumeId) {
    selectedResume = await Resume.findOne({ _id: resumeId, user: req.user._id });
    if (!selectedResume) {
      throw new ApiError(404, 'Selected resume not found.');
    }
  } else if (studentProfile?.activeResume) {
    selectedResume = await Resume.findById(studentProfile.activeResume);
  }

  if (!selectedResume) {
    throw new ApiError(400, 'Please upload or select a resume before applying.');
  }

  const match = calculateJobMatch(
    studentProfile || {},
    job,
    selectedResume.analysis?.extractedSkills || []
  );

  const application = await Application.create({
    job: job._id,
    student: req.user._id,
    studentProfile: studentProfile?._id || null,
    recruiter: job.recruiter,
    company: job.company._id,
    resume: selectedResume._id,
    resumeUrl: selectedResume.fileUrl,
    resumeFileName: selectedResume.fileName,
    coverLetter,
    status: 'Applied',
    matchScore: match.matchPercentage,
    statusHistory: [
      {
        status: 'Applied',
        note: 'Application submitted',
        updatedBy: req.user._id,
        updatedAt: new Date(),
      },
    ],
  });

  job.applicantsCount += 1;
  await job.save({ validateBeforeSave: false });

  await createNotification({
    userId: job.recruiter,
    type: 'application',
    title: 'New Job Application',
    message: `${req.user.name} applied for ${job.title} (${match.matchPercentage}% AI Match).`,
    link: '/recruiter/applicants',
    metadata: { applicationId: application._id, jobId: job._id },
    sendEmailAlert: true,
  });

  await createNotification({
    userId: req.user._id,
    type: 'application',
    title: 'Application Submitted',
    message: `Your application for ${job.title} at ${job.company.name} was submitted successfully.`,
    link: '/student/applications',
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully!',
    application,
  });
});

// GET /api/applications/my-applications
const getStudentApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ student: req.user._id })
    .populate({
      path: 'job',
      select: 'title location jobType workMode salaryMin salaryMax salaryCurrency salaryPeriod status',
    })
    .populate('company', 'name logo industry headquarters')
    .sort({ createdAt: -1 })
    .lean();

  const interviews = await Interview.find({ student: req.user._id }).lean();
  const interviewMap = new Map(interviews.map((i) => [i.application.toString(), i]));

  const enriched = applications.map((app) => ({
    ...app,
    interview: interviewMap.get(app._id.toString()) || null,
  }));

  res.json({ success: true, applications: enriched });
});

// DELETE /api/applications/:id
const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, student: req.user._id });
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  await Job.findByIdAndUpdate(application.job, { $inc: { applicantsCount: -1 } });
  await Interview.deleteMany({ application: application._id });
  await application.deleteOne();

  res.json({ success: true, message: 'Application withdrawn.' });
});

// GET /api/applications/recruiter
const getRecruiterApplications = asyncHandler(async (req, res) => {
  const { jobId = '', status = '', skill = '', q = '' } = req.query;
  const filter = { recruiter: req.user._id };

  if (jobId) filter.job = jobId;
  if (status && status !== 'all') filter.status = status;

  const applications = await Application.find(filter)
    .populate('job', 'title location jobType skills')
    .populate('student', 'name email avatar')
    .populate('studentProfile', 'headline location skills yearsOfExperience education githubUrl linkedinUrl')
    .populate('resume', 'fileName fileUrl analysis')
    .sort({ createdAt: -1 })
    .lean();

  const interviews = await Interview.find({ recruiter: req.user._id }).lean();
  const interviewMap = new Map(interviews.map((i) => [i.application.toString(), i]));

  let filtered = applications.map((app) => ({
    ...app,
    interview: interviewMap.get(app._id.toString()) || null,
  }));

  if (skill && skill.trim()) {
    const sLower = skill.trim().toLowerCase();
    filtered = filtered.filter((app) => {
      const skills = [
        ...(app.studentProfile?.skills || []),
        ...(app.resume?.analysis?.extractedSkills || []),
      ];
      return skills.some((sk) => sk.toLowerCase().includes(sLower));
    });
  }

  if (q && q.trim()) {
    const qLower = q.trim().toLowerCase();
    filtered = filtered.filter(
      (app) =>
        app.student?.name?.toLowerCase().includes(qLower) ||
        app.student?.email?.toLowerCase().includes(qLower) ||
        app.job?.title?.toLowerCase().includes(qLower)
    );
  }

  res.json({ success: true, applications: filtered });
});

// PATCH /api/applications/:id/status
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, note = '', recruiterNotes } = req.body;
  const validStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Rejected', 'Selected'];

  if (status && !validStatuses.includes(status)) {
    throw new ApiError(400, 'Invalid application status.');
  }

  const application = await Application.findById(req.params.id)
    .populate('job', 'title')
    .populate('company', 'name');

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  if (req.user.role !== 'admin' && application.recruiter.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to update this application.');
  }

  if (status && status !== application.status) {
    application.status = status;
    application.statusHistory.push({
      status,
      note: note || `Status updated to ${status}`,
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });

    await createNotification({
      userId: application.student,
      type: 'application',
      title: `Application Status: ${status}`,
      message: `Your application for ${application.job?.title} at ${application.company?.name} is now "${status}".`,
      link: '/student/applications',
      metadata: { applicationId: application._id },
      sendEmailAlert: true,
    });
  }

  if (recruiterNotes !== undefined) {
    application.recruiterNotes = recruiterNotes;
  }

  await application.save();

  res.json({
    success: true,
    message: 'Application updated.',
    application,
  });
});

// POST /api/applications/:id/interview
const scheduleInterview = asyncHandler(async (req, res) => {
  const { scheduledAt, durationMinutes = 45, mode = 'Video', meetingLink = '', location = '', round = 'Technical Round 1', notes = '' } = req.body;

  if (!scheduledAt) {
    throw new ApiError(400, 'Interview date and time are required.');
  }

  const application = await Application.findById(req.params.id)
    .populate('job', 'title')
    .populate('company', 'name');

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  if (application.recruiter.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to schedule interview for this application.');
  }

  const interview = await Interview.create({
    application: application._id,
    job: application.job._id,
    student: application.student,
    recruiter: req.user._id,
    company: application.company._id,
    scheduledAt: new Date(scheduledAt),
    durationMinutes: Number(durationMinutes) || 45,
    mode,
    meetingLink: meetingLink || 'https://meet.careerai.app/interview-room',
    location,
    round,
    notes,
  });

  if (application.status !== 'Interview') {
    application.status = 'Interview';
    application.statusHistory.push({
      status: 'Interview',
      note: `Interview scheduled (${round})`,
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });
    await application.save();
  }

  await createNotification({
    userId: application.student,
    type: 'interview',
    title: 'Interview Scheduled!',
    message: `${application.company?.name} scheduled a ${mode} interview (${round}) for ${application.job?.title} on ${new Date(scheduledAt).toLocaleString()}.`,
    link: '/student/applications',
    metadata: { interviewId: interview._id },
    sendEmailAlert: true,
  });

  res.status(201).json({
    success: true,
    message: 'Interview scheduled successfully.',
    interview,
  });
});

// GET /api/applications/interviews
const getInterviews = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'recruiter' ? { recruiter: req.user._id } : { student: req.user._id };
  const interviews = await Interview.find(filter)
    .populate('job', 'title')
    .populate('company', 'name logo')
    .populate('student', 'name email avatar')
    .populate('recruiter', 'name email')
    .sort({ scheduledAt: 1 })
    .lean();

  res.json({ success: true, interviews });
});

module.exports = {
  applyToJob,
  getStudentApplications,
  withdrawApplication,
  getRecruiterApplications,
  updateApplicationStatus,
  scheduleInterview,
  getInterviews,
};
