const mongoose = require('mongoose');

const jobCollectionLogSchema = new mongoose.Schema({
  source: {
    type: String,
    required: true,
    default: 'Live Job Aggregator',
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'PARTIAL', 'FAILED'],
    required: true,
  },
  recordsCollected: {
    type: Number,
    default: 0,
  },
  errorDetails: {
    type: String,
    default: 'None',
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  collectedAt: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true,
  suppressReservedKeysWarning: true,
});

module.exports = mongoose.model('JobCollectionLog', jobCollectionLogSchema);
