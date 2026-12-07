const express = require('express');
const router = express.Router();
const {
  getDashboardOverview,
  getProfile,
  updateProfile,
  getSavedJobs,
  toggleSaveJob,
  getRecommendedJobs,
  getSkillGapAnalysis,
  clearSearchHistory,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('student'));

router.get('/dashboard', getDashboardOverview);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/saved-jobs', getSavedJobs);
router.post('/saved-jobs/:jobId', toggleSaveJob);
router.get('/recommendations', getRecommendedJobs);
router.get('/skill-gap', getSkillGapAnalysis);
router.delete('/search-history', clearSearchHistory);

module.exports = router;
