const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getStudents,
  getRecruiters,
  toggleUserStatus,
  verifyRecruiter,
  deleteUser,
  getAllJobsAdmin,
  moderateJob,
  getReports,
  resolveReport,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/students', getStudents);
router.get('/recruiters', getRecruiters);
router.patch('/users/:id/status', toggleUserStatus);
router.patch('/recruiters/:id/verify', verifyRecruiter);
router.delete('/users/:id', deleteUser);
router.get('/jobs', getAllJobsAdmin);
router.patch('/jobs/:id/moderate', moderateJob);
router.get('/reports', getReports);
router.patch('/reports/:id', resolveReport);

module.exports = router;
