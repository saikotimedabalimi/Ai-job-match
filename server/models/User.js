const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate',
  },
  yearsOfExperience: {
    type: Number,
    default: 1,
    min: 0,
  }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide full name'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Please provide email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email address',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please provide password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  passwordChangedAt: {
    type: Date,
  },
  tokenVersion: {
    type: Number,
    default: 0,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  profile: {
    phone: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: 'India' },
    education: { type: String, trim: true, default: '' }, // e.g. "Master of Computer Applications (MCA)"
    university: { type: String, trim: true, default: '' },
    degree: { type: String, trim: true, default: '' },
    graduationYear: { type: Number, min: 1970, max: 2035 },
    experience: { type: Number, default: 0, min: 0 }, // total years
    experienceLevel: {
      type: String,
      enum: ['Fresher', 'Entry-level', 'Mid-level', 'Senior-level'],
      default: 'Fresher'
    },
    skills: [skillSchema],
    interests: [{ type: String, trim: true }],
    targetRole: { type: String, trim: true, default: '' },
    careerGoal: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, default: '' },
    linkedin: { type: String, trim: true, default: '' },
    github: { type: String, trim: true, default: '' },
    portfolio: { type: String, trim: true, default: '' },
    profileCompletion: { type: Number, default: 20, min: 0, max: 100 },
  },
  resume: {
    originalName: { type: String, default: '' },
    fileName: { type: String, default: '' },
    filePath: { type: String, default: '' },
    fileType: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    uploadedAt: { type: Date },
    extractedText: { type: String, default: '' },
    parsedData: {
      skills: [{ type: String }],
      education: [{ type: String }],
      experienceYears: { type: Number, default: 0 },
      summary: { type: String, default: '' },
    }
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function (doc, ret) {
      delete ret.password;
      delete ret.passwordChangedAt;
      delete ret.tokenVersion;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Calculate Profile Completion Score (0-100)
userSchema.methods.calculateProfileCompletion = function () {
  let score = 0;
  const p = this.profile || {};
  
  // Basic info (30%)
  if (this.name) score += 10;
  if (this.email) score += 10;
  if (p.phone && p.location) score += 10;

  // Education (20%)
  if (p.education || p.degree || p.university) score += 20;

  // Skills & Target (30%)
  if (p.skills && p.skills.length > 0) score += 20;
  if (p.targetRole) score += 10;

  // Links & Bio (10%)
  if (p.linkedin || p.github || p.portfolio || p.bio) score += 10;

  // Resume (10%)
  if (this.resume && this.resume.fileName) score += 10;

  this.profile.profileCompletion = Math.min(100, Math.max(10, score));
  return this.profile.profileCompletion;
};

// Encrypt password using bcrypt before save
userSchema.pre('save', async function (next) {
  if (this.isModified('profile') || this.isModified('resume')) {
    this.calculateProfileCompletion();
  }
  
  if (!this.isModified('password')) {
    return next();
  }

  const parsedRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10);
  const saltRounds = Number.isInteger(parsedRounds) && parsedRounds >= 10 && parsedRounds <= 14 ? parsedRounds : 12;
  const salt = await bcrypt.genSalt(saltRounds);
  this.password = await bcrypt.hash(this.password, salt);

  // Record password change timestamp & rotate tokenVersion so earlier JWTs become invalid immediately
  if (!this.isNew) {
    this.passwordChangedAt = new Date();
    this.tokenVersion = (this.tokenVersion || 0) + 1;
  }
  next();
});

// Compare entered password with bcrypt hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check whether user changed password after a JWT was issued
userSchema.methods.changedPasswordAfter = function (jwtTimestamp) {
  if (this.passwordChangedAt && jwtTimestamp) {
    const changedTimestamp = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
    return jwtTimestamp < changedTimestamp;
  }
  return false;
};

module.exports = mongoose.model('User', userSchema);

