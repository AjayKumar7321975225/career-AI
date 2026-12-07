const express = require('express');
const router = express.Router();
const {
  applyToJob,
  getStudentApplications,
  withdrawApplication,
  getRecruiterApplications,
  updateApplicationStatus,
  scheduleInterview,
  getInterviews,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { resumeUpload } = require('../middleware/uploadMiddleware');

router.post('/', protect, authorize('student'), resumeUpload.single('resume'), applyToJob);
router.get('/my-applications', protect, authorize('student'), getStudentApplications);
router.delete('/:id', protect, authorize('student'), withdrawApplication);
router.get('/recruiter', protect, authorize('recruiter'), getRecruiterApplications);
router.patch('/:id/status', protect, authorize('recruiter', 'admin'), updateApplicationStatus);
router.post('/:id/interview', protect, authorize('recruiter'), scheduleInterview);
router.get('/interviews', protect, authorize('student', 'recruiter'), getInterviews);

module.exports = router;
