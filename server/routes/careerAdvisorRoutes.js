const express = require('express');
const router = express.Router();
const { generateAdvice, getAdviceHistory } = require('../controllers/careerAdvisorController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/generate', generateAdvice);
router.get('/history', getAdviceHistory);

module.exports = router;

