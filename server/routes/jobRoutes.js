const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  getRecommendations,
  saveJob,
  unsaveJob,
  getSavedJobs,
  syncRealTimeJobs,
} = require('../controllers/jobController');
const { protect, optionalAuth } = require('../middleware/auth');

// Real-time job sync endpoint
router.post('/sync', syncRealTimeJobs);

// Protected specific sub-routes must be placed before /:id parameter route
router.get('/recommendations', protect, getRecommendations);
router.get('/saved', protect, getSavedJobs);
router.post('/save/:id', protect, saveJob);
router.delete('/save/:id', protect, unsaveJob);

// Public routes with optional auth for match score enrichment
router.get('/', optionalAuth, getJobs);
router.get('/:id', optionalAuth, getJobById);

module.exports = router;

