const Resume = require('../models/Resume');
const StudentProfile = require('../models/StudentProfile');
const Job = require('../models/Job');
const ChatMessage = require('../models/ChatMessage');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadFileToStorage, deleteFromStorage } = require('../config/cloudinary');
const {
  getAiConfigStatus,
  extractTextFromResumeBuffer,
  analyzeResume,
  generateCareerAssistantReply,
  evaluateInterviewAnswer,
} = require('../services/aiService');

const INTERVIEW_QUESTIONS = [
  {
    id: 'tech-react-1',
    category: 'Technical',
    technology: 'React',
    difficulty: 'Intermediate',
    question: 'Explain the Virtual DOM, React reconciliation, and why keys are critical when rendering lists.',
    tips: 'Mention diffing heuristics, stable unique keys vs array indices, and component state preservation.',
  },
  {
    id: 'tech-react-2',
    category: 'Technical',
    technology: 'React',
    difficulty: 'Intermediate',
    question: 'How do useMemo and useCallback differ, and when can overusing them hurt performance?',
    tips: 'Discuss memoized values vs memoized function references, referential equality, and memory overhead.',
  },
  {
    id: 'tech-node-1',
    category: 'Technical',
    technology: 'Node.js',
    difficulty: 'Intermediate',
    question: 'How does the Node.js Event Loop handle asynchronous I/O, microtasks, and CPU-bound tasks?',
    tips: 'Cover libuv, call stack, callback queues, Promise microtasks, and Worker Threads for heavy computation.',
  },
  {
    id: 'tech-db-1',
    category: 'Technical',
    technology: 'MongoDB',
    difficulty: 'Intermediate',
    question: 'When would you choose MongoDB embedding vs referencing, and how do compound indexes work?',
    tips: 'Discuss 1-to-few vs 1-to-many growth, ESR (Equality, Sort, Range) rule, and read/write trade-offs.',
  },
  {
    id: 'tech-dsa-1',
    category: 'Technical',
    technology: 'DSA',
    difficulty: 'Hard',
    question: 'How would you design an LRU Cache with O(1) get and put operations?',
    tips: 'Explain combining a Hash Map with a Doubly Linked List and handling capacity eviction.',
  },
  {
    id: 'tech-sys-1',
    category: 'Technical',
    technology: 'System Design',
    difficulty: 'Hard',
    question: 'How would you design a scalable URL shortener or job portal search API handling 10,000 requests/sec?',
    tips: 'Cover load balancing, Redis caching, database indexing/sharding, rate limiting, and async queues.',
  },
  {
    id: 'tech-py-1',
    category: 'Technical',
    technology: 'Python',
    difficulty: 'Beginner',
    question: 'Explain Python decorators, generators, and the Global Interpreter Lock (GIL).',
    tips: 'Mention yield for lazy evaluation, function wrappers, and multiprocessing vs threading.',
  },
  {
    id: 'hr-1',
    category: 'HR',
    technology: 'Behavioral',
    difficulty: 'Standard',
    question: 'Tell me about a challenging technical bug or project deadline you faced and how you resolved it.',
    tips: 'Use the STAR method: Situation, Task, Action, and measurable Result.',
  },
  {
    id: 'hr-2',
    category: 'HR',
    technology: 'Behavioral',
    difficulty: 'Standard',
    question: 'How do you handle disagreements with teammates during code reviews or architecture discussions?',
    tips: 'Emphasize empathy, objective trade-off benchmarks, data-driven decisions, and team alignment.',
  },
  {
    id: 'hr-3',
    category: 'HR',
    technology: 'Behavioral',
    difficulty: 'Standard',
    question: 'Why do you want to join our engineering team, and what are your career goals over the next 2 years?',
    tips: 'Align your skills, curiosity for impact, and desire for mentorship/ownership with the role.',
  },
];

// GET /api/ai/status
const getAiStatus = asyncHandler(async (req, res) => {
  res.json({ success: true, aiStatus: getAiConfigStatus() });
});

// POST /api/ai/resume/analyze
const uploadAndAnalyzeResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a PDF, DOC, DOCX, or TXT resume file.');
  }

  const { targetRole = 'Full Stack Developer', jobId = '' } = req.body;
  let targetJob = null;
  if (jobId) {
    targetJob = await Job.findById(jobId).select('title skills requirements');
  }

  const uploaded = await uploadFileToStorage(req.file, 'resumes');
  const extractedText = await extractTextFromResumeBuffer(
    req.file.buffer,
    req.file.mimetype,
    req.file.originalname
  );

  const { analysis, aiStatus } = await analyzeResume({
    text: extractedText,
    targetRole,
    targetJob,
  });

  // Mark previous resumes as non-primary if this is new primary
  await Resume.updateMany({ user: req.user._id }, { $set: { isPrimary: false } });

  const resume = await Resume.create({
    user: req.user._id,
    fileName: req.file.originalname,
    fileUrl: uploaded.url,
    publicId: uploaded.publicId,
    storageType: uploaded.storageType,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    extractedText,
    isPrimary: true,
    analysis,
  });

  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (profile) {
    profile.activeResume = resume._id;
    // Merge newly extracted skills if student wants or keep profile updated gently
    if (profile.skills.length === 0 && analysis.extractedSkills.length > 0) {
      profile.skills = analysis.extractedSkills.slice(0, 12);
    }
    profile.calculateCompletion();
    await profile.save();
  }

  res.status(201).json({
    success: true,
    message: 'Resume uploaded and analyzed successfully.',
    resume,
    aiStatus,
  });
});

// POST /api/ai/resume/:id/compare
const compareResumeWithJob = asyncHandler(async (req, res) => {
  const { targetRole = 'Full Stack Developer', jobId = '' } = req.body;
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) {
    throw new ApiError(404, 'Resume not found.');
  }

  let targetJob = null;
  if (jobId) {
    targetJob = await Job.findById(jobId).select('title skills requirements');
  }

  const { analysis, aiStatus } = await analyzeResume({
    text: resume.extractedText || resume.analysis?.extractedSkills?.join(' ') || '',
    targetRole,
    targetJob,
  });

  resume.analysis = analysis;
  await resume.save();

  res.json({
    success: true,
    message: 'Resume analysis updated.',
    resume,
    aiStatus,
  });
});

// GET /api/ai/resumes
const getMyResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, resumes, aiStatus: getAiConfigStatus() });
});

// PATCH /api/ai/resumes/:id/primary
const setPrimaryResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) {
    throw new ApiError(404, 'Resume not found.');
  }

  await Resume.updateMany({ user: req.user._id }, { $set: { isPrimary: false } });
  resume.isPrimary = true;
  await resume.save();

  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (profile) {
    profile.activeResume = resume._id;
    profile.calculateCompletion();
    await profile.save();
  }

  res.json({ success: true, message: 'Primary resume updated.', resume });
});

// DELETE /api/ai/resumes/:id
const deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) {
    throw new ApiError(404, 'Resume not found.');
  }

  await deleteFromStorage(resume.publicId, resume.storageType, 'raw');
  await resume.deleteOne();

  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (profile && profile.activeResume?.toString() === resume._id.toString()) {
    const fallback = await Resume.findOne({ user: req.user._id }).sort({ createdAt: -1 });
    profile.activeResume = fallback ? fallback._id : null;
    if (fallback) {
      fallback.isPrimary = true;
      await fallback.save();
    }
    profile.calculateCompletion();
    await profile.save();
  }

  res.json({ success: true, message: 'Resume deleted.' });
});

// GET /api/ai/assistant/history
const getChatHistory = asyncHandler(async (req, res) => {
  const messages = await ChatMessage.find({
    user: req.user._id,
    contextType: 'career_assistant',
  })
    .sort({ createdAt: 1 })
    .limit(60);

  res.json({
    success: true,
    messages,
    aiStatus: getAiConfigStatus(),
  });
});

// POST /api/ai/assistant/chat
const chatWithAssistant = asyncHandler(async (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    throw new ApiError(400, 'Please enter a message.');
  }

  const [history, studentProfile] = await Promise.all([
    ChatMessage.find({ user: req.user._id, contextType: 'career_assistant' })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    StudentProfile.findOne({ user: req.user._id }),
  ]);

  const userMsg = await ChatMessage.create({
    user: req.user._id,
    role: 'user',
    content: message.trim(),
    contextType: 'career_assistant',
  });

  const { reply, mode, aiStatus } = await generateCareerAssistantReply({
    message: message.trim(),
    history: history.reverse(),
    studentProfile,
    user: req.user,
  });

  const assistantMsg = await ChatMessage.create({
    user: req.user._id,
    role: 'assistant',
    content: reply,
    contextType: 'career_assistant',
    metadata: { mode },
  });

  res.json({
    success: true,
    userMessage: userMsg,
    assistantMessage: assistantMsg,
    aiStatus,
  });
});

// DELETE /api/ai/assistant/history
const clearChatHistory = asyncHandler(async (req, res) => {
  await ChatMessage.deleteMany({ user: req.user._id, contextType: 'career_assistant' });
  res.json({ success: true, message: 'Conversation cleared.' });
});

// GET /api/ai/interview/questions
const getInterviewQuestions = asyncHandler(async (req, res) => {
  const { category = 'all', technology = 'all' } = req.query;
  let filtered = INTERVIEW_QUESTIONS;
  if (category !== 'all') {
    filtered = filtered.filter((q) => q.category.toLowerCase() === category.toLowerCase());
  }
  if (technology !== 'all') {
    filtered = filtered.filter((q) => q.technology.toLowerCase() === technology.toLowerCase());
  }

  const technologies = [...new Set(INTERVIEW_QUESTIONS.map((q) => q.technology))];
  res.json({
    success: true,
    questions: filtered,
    technologies,
    aiStatus: getAiConfigStatus(),
  });
});

// POST /api/ai/interview/evaluate
const submitInterviewAnswer = asyncHandler(async (req, res) => {
  const { question, answer, category = 'Technical', technology = 'General' } = req.body;
  if (!question || !answer || answer.trim().length < 10) {
    throw new ApiError(400, 'Please provide a detailed answer (at least 10 characters) for evaluation.');
  }

  const result = await evaluateInterviewAnswer({ question, answer, category, technology });
  res.json({
    success: true,
    ...result,
  });
});

module.exports = {
  getAiStatus,
  uploadAndAnalyzeResume,
  compareResumeWithJob,
  getMyResumes,
  setPrimaryResume,
  deleteResume,
  getChatHistory,
  chatWithAssistant,
  clearChatHistory,
  getInterviewQuestions,
  submitInterviewAnswer,
};
