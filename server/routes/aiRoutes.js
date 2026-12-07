const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { resumeUpload } = require('../middleware/uploadMiddleware');

router.get('/status', getAiStatus);

router.use(protect);

router.get('/resumes', authorize('student'), getMyResumes);
router.post('/resume/analyze', authorize('student'), resumeUpload.single('resume'), uploadAndAnalyzeResume);
router.post('/resume/:id/compare', authorize('student'), compareResumeWithJob);
router.patch('/resumes/:id/primary', authorize('student'), setPrimaryResume);
router.delete('/resumes/:id', authorize('student'), deleteResume);

router.get('/assistant/history', authorize('student'), getChatHistory);
router.post('/assistant/chat', authorize('student'), chatWithAssistant);
router.delete('/assistant/history', authorize('student'), clearChatHistory);

router.get('/interview/questions', getInterviewQuestions);
router.post('/interview/evaluate', submitInterviewAnswer);

module.exports = router;
