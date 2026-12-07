const express = require('express');
const router = express.Router();
const {
  getRecruiterDashboard,
  getRecruiterProfile,
  updateRecruiterProfile,
  updateCompanyProfile,
  uploadCompanyLogo,
  searchCandidates,
} = require('../controllers/recruiterController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { imageUpload } = require('../middleware/uploadMiddleware');

router.use(protect, authorize('recruiter'));

router.get('/dashboard', getRecruiterDashboard);
router.get('/profile', getRecruiterProfile);
router.put('/profile', updateRecruiterProfile);
router.put('/company', updateCompanyProfile);
router.post('/company/logo', imageUpload.single('logo'), uploadCompanyLogo);
router.get('/candidates', searchCandidates);

module.exports = router;
