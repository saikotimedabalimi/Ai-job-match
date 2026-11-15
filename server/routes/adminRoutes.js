const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getUsers,
  updateUserStatus,
  getAdminJobs,
  createJob,
  updateJob,
  deleteJob,
  getAllApplications,
  getAnalytics,
  getCollectionLogs,
  getDatabaseOverview,
  getCollectionDocuments,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Enforce authentication AND admin role on all admin routes
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/database', getDatabaseOverview);
router.get('/database/:collectionName', getCollectionDocuments);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);

router.route('/jobs')
  .get(getAdminJobs)
  .post(createJob);

router.route('/jobs/:id')
  .put(updateJob)
  .delete(deleteJob);

router.get('/applications', getAllApplications);
router.get('/analytics', getAnalytics);
router.get('/collection-logs', getCollectionLogs);

module.exports = router;

