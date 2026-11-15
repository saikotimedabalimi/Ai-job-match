const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'],
    required: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  note: {
    type: String,
    default: '',
  }
}, { _id: false });

const applicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'],
    default: 'Applied',
    index: true,
  },
  appliedDate: {
    type: Date,
    default: Date.now,
  },
  interviewDate: {
    type: Date,
  },
  notes: {
    type: String,
    default: '',
    maxlength: [1000, 'Notes cannot exceed 1000 characters'],
  },
  matchScoreAtApplication: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  statusHistory: [statusHistorySchema],
}, {
  timestamps: true,
});

// Ensure a user can apply only once per job
applicationSchema.index({ user: 1, job: 1 }, { unique: true });

// Auto push to statusHistory before saving if status is modified or document is new
applicationSchema.pre('save', function (next) {
  if (this.isModified('status') || this.isNew) {
    this.statusHistory.push({
      status: this.status,
      updatedAt: new Date(),
      note: this.notes ? `Status changed to ${this.status}` : 'Status initialized',
    });
  }
  next();
});

module.exports = mongoose.model('Application', applicationSchema);

