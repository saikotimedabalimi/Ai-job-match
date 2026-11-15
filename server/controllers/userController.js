const User = require('../models/User');

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    res.status(200).json({
      success: true,
      profile: user.profile,
      resume: user.resume,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Update root level allowed fields
    if (req.body.name) {
      user.name = req.body.name.trim();
    }

    // Update profile fields
    const allowedProfileFields = [
      'phone', 'location', 'country', 'education', 'university',
      'degree', 'graduationYear', 'experience', 'experienceLevel',
      'skills', 'interests', 'targetRole', 'careerGoal', 'bio',
      'linkedin', 'github', 'portfolio'
    ];

    if (!user.profile) {
      user.profile = {};
    }

    allowedProfileFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user.profile[field] = req.body[field];
      } else if (req.body.profile && req.body.profile[field] !== undefined) {
        user.profile[field] = req.body.profile[field];
      }
    });

    // Recalculate profile completion
    user.calculateProfileCompletion();

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        isActive: updatedUser.isActive,
        profile: updatedUser.profile,
        resume: updatedUser.resume,
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
};

