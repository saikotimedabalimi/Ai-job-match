const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const { extractTextFromFile, analyzeResumeText } = require('../services/resumeParser');

// @desc    Upload and parse resume (PDF / DOCX)
// @route   POST /api/resume/upload
// @access  Private
const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No resume file uploaded. Please select a valid PDF or DOCX file.',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Delete old resume file if exists
    if (user.resume && user.resume.filePath && fs.existsSync(user.resume.filePath)) {
      try {
        fs.unlinkSync(user.resume.filePath);
      } catch (e) {
        console.warn('[Resume] Failed to delete old resume file:', e.message);
      }
    }

    const filePath = req.file.path;
    const fileType = req.file.mimetype;
    const originalName = req.file.originalname;
    const fileName = req.file.filename;
    const fileSize = req.file.size;

    // Extract text and analyze
    let extractedText = '';
    let analysisResult = {
      skills: [],
      education: [],
      experienceYears: 0,
      summary: '',
      missingInformation: [],
      suggestions: [],
      recommendedRoles: [],
    };

    try {
      extractedText = await extractTextFromFile(filePath, fileType);
      analysisResult = analyzeResumeText(extractedText);
    } catch (parseError) {
      console.warn('[Resume] Extraction warning:', parseError.message);
      analysisResult.summary = `File uploaded successfully, but text extraction could not read internal fonts. You can manually enter your skills below.`;
      analysisResult.suggestions.push('If this is a scanned PDF, please enter your skills manually in the Profile section.');
    }

    // Sync extracted skills into user's profile skills if empty or requested
    if (analysisResult.skills && analysisResult.skills.length > 0) {
      const existingSkillNames = (user.profile.skills || []).map(s => s.name.toLowerCase());
      const newSkillsToAdd = analysisResult.skills
        .filter(s => !existingSkillNames.includes(s.toLowerCase()))
        .map(s => ({
          name: s,
          level: 'Intermediate',
          yearsOfExperience: 1,
        }));

      if (newSkillsToAdd.length > 0) {
        user.profile.skills = [...(user.profile.skills || []), ...newSkillsToAdd];
      }
    }

    // Update resume subdocument
    user.resume = {
      originalName,
      fileName,
      filePath,
      fileType,
      fileSize,
      uploadedAt: new Date(),
      extractedText: extractedText.substring(0, 5000), // Cap preview text to save DB size
      parsedData: {
        skills: analysisResult.skills,
        education: analysisResult.education,
        experienceYears: analysisResult.experienceYears,
        summary: analysisResult.summary,
      }
    };

    user.calculateProfileCompletion();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully!',
      resume: user.resume,
      analysis: analysisResult,
      user: {
        _id: user._id,
        name: user.name,
        profile: user.profile,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's uploaded resume and analysis
// @route   GET /api/resume
// @access  Private
const getResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || !user.resume || !user.resume.fileName) {
      return res.status(200).json({
        success: true,
        resume: null,
        analysis: null,
        message: 'No resume uploaded yet.'
      });
    }

    // Generate fresh analysis from existing extracted text
    const analysis = analyzeResumeText(user.resume.extractedText || '');

    res.status(200).json({
      success: true,
      resume: user.resume,
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user resume
// @route   DELETE /api/resume
// @access  Private
const deleteResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.resume && user.resume.filePath && fs.existsSync(user.resume.filePath)) {
      try {
        fs.unlinkSync(user.resume.filePath);
      } catch (e) {
        console.warn('[Resume] Could not delete file from disk:', e.message);
      }
    }

    user.resume = {
      originalName: '',
      fileName: '',
      filePath: '',
      fileType: '',
      fileSize: 0,
      uploadedAt: null,
      extractedText: '',
      parsedData: {
        skills: [],
        education: [],
        experienceYears: 0,
        summary: '',
      }
    };

    user.calculateProfileCompletion();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Resume removed successfully.',
      profileCompletion: user.profile.profileCompletion,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadResume,
  getResume,
  deleteResume,
};

