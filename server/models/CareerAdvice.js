const mongoose = require('mongoose');

const careerAdviceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  inputProfile: {
    targetRole: { type: String, default: '' },
    currentSkills: [{ type: String }],
    experienceYears: { type: Number, default: 0 },
    education: { type: String, default: '' },
    interests: [{ type: String }],
  },
  generatedAdvice: {
    summary: { type: String, default: '' },
    strongSkills: [{ type: String }],
    skillsToImprove: [{ type: String }],
    skillGaps: [{ type: String }],
    requiredTechnologies: [{ type: String }],
    careerRoadmap: [{
      step: { type: Number },
      title: { type: String },
      timeframe: { type: String },
      description: { type: String },
      actions: [{ type: String }],
    }],
    recommendedProjects: [{
      title: { type: String },
      difficulty: { type: String },
      description: { type: String },
      techStack: [{ type: String }],
    }],
    certifications: [{
      name: { type: String },
      issuer: { type: String },
      importance: { type: String },
    }],
    resumeGuidance: [{ type: String }],
    interviewPreparation: [{ type: String }],
    suggestedRoles: [{ type: String }],
  },
  isAIGenerated: {
    type: Boolean,
    default: false,
  },
  aiProvider: {
    type: String,
    default: 'Rule-Based Knowledge Engine (Fallback)',
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('CareerAdvice', careerAdviceSchema);

