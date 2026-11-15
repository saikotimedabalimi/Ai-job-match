const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide job title'],
    trim: true,
  },
  company: {
    type: String,
    required: [true, 'Please provide company name'],
    trim: true,
  },
  companyLogo: {
    type: String,
    default: '',
  },
  location: {
    type: String,
    required: [true, 'Please provide job location'],
    trim: true,
  },
  country: {
    type: String,
    default: 'India',
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide job description'],
  },
  skills: [{
    type: String,
    trim: true,
  }],
  salary: {
    min: { type: Number, default: 0 },
    max: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    period: { type: String, default: 'LPA' }, // LPA, Month, Year
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote', 'Hybrid', 'On-site'],
    default: 'Full-time',
  },
  experienceLevel: {
    type: String,
    enum: ['Fresher', 'Entry-level', 'Mid-level', 'Senior-level'],
    default: 'Entry-level',
  },
  experienceYearsRequired: {
    type: Number,
    default: 0,
    min: 0,
  },
  educationRequired: {
    type: String,
    default: "Bachelor's Degree",
  },
  source: {
    type: String,
    enum: ['Direct', 'LinkedIn', 'Indeed', 'Naukri', 'Glassdoor', 'RemoteOK', 'Arbeitnow', 'Remotive', 'Adzuna', 'Demo'],
    default: 'Direct',
  },
  sourceUrl: {
    type: String,
    default: 'https://example.com/apply',
  },
  postedDate: {
    type: Date,
    default: Date.now,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  department: {
    type: String,
    default: 'Engineering',
  },
  requirements: [{
    type: String,
    trim: true,
  }],
  responsibilities: [{
    type: String,
    trim: true,
  }],
  benefits: [{
    type: String,
    trim: true,
  }],
  applicationsCount: {
    type: Number,
    default: 0,
  }
}, {
  timestamps: true,
});

// Compound Text search index for title, company, description, skills
jobSchema.index({
  title: 'text',
  company: 'text',
  description: 'text',
  skills: 'text',
  location: 'text',
});

// Single & Compound filter indexes
jobSchema.index({ jobType: 1, experienceLevel: 1, isActive: 1 });
jobSchema.index({ postedDate: -1 });

module.exports = mongoose.model('Job', jobSchema);

