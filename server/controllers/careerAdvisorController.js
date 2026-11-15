const CareerAdvice = require('../models/CareerAdvice');
const User = require('../models/User');
const { generateCareerAdvice } = require('../services/careerAdvisorService');

// @desc    Generate personalized AI career advice
// @route   POST /api/career-advisor/generate
// @access  Private
const generateAdvice = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const {
      targetRole = user.profile.targetRole || '',
      currentSkills = user.profile.skills || [],
      experienceYears = user.profile.experience || 0,
      education = user.profile.education || '',
      interests = user.profile.interests || [],
      customQuestion = '',
    } = req.body;

    // Generate comprehensive guidance
    const generatedAdvice = await generateCareerAdvice({
      targetRole,
      currentSkills,
      experienceYears,
      education,
      interests,
      customQuestion,
    });

    // Save advice history in DB
    const adviceRecord = await CareerAdvice.create({
      user: user._id,
      inputProfile: {
        targetRole,
        currentSkills: (currentSkills || []).map(s => typeof s === 'string' ? s : s.name),
        experienceYears,
        education,
        interests,
      },
      generatedAdvice,
      isAIGenerated: true,
      aiProvider: process.env.AI_API_KEY ? 'Hybrid Neural + Domain Knowledge Engine' : 'Rule-Based Knowledge Engine (Fallback)',
    });

    res.status(200).json({
      success: true,
      message: 'Career guidance generated successfully!',
      advice: generatedAdvice,
      recordId: adviceRecord._id,
      createdAt: adviceRecord.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's career advice history
// @route   GET /api/career-advisor/history
// @access  Private
const getAdviceHistory = async (req, res, next) => {
  try {
    const history = await CareerAdvice.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateAdvice,
  getAdviceHistory,
};

