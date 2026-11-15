const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { calculateJobMatch } = require('../services/matchingEngine');

// @desc    Get all applications for logged in user
// @route   GET /api/applications
// @access  Private
const getApplications = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = { user: req.user._id };

    if (status && status !== 'All') {
      query.status = status;
    }

    let applications = await Application.find(query)
      .populate('job')
      .sort({ updatedAt: -1 });

    // In-memory search filter if company or title matches
    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      applications = applications.filter(app => {
        if (!app.job) return false;
        return (
          app.job.title.toLowerCase().includes(term) ||
          app.job.company.toLowerCase().includes(term) ||
          (app.notes && app.notes.toLowerCase().includes(term))
        );
      });
    }

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new application
// @route   POST /api/applications
// @access  Private
const createApplication = async (req, res, next) => {
  try {
    const { jobId, status = 'Applied', notes = '', interviewDate } = req.body;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Please provide a valid Job ID.' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    // Check if duplicate
    const existing = await Application.findOne({ user: req.user._id, job: jobId });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `You already have an active application track for this job (Status: ${existing.status}).`,
        application: existing,
      });
    }

    // Calculate match score at time of application
    const user = await User.findById(req.user._id).lean();
    const match = calculateJobMatch(user, job);

    const application = await Application.create({
      user: req.user._id,
      job: jobId,
      status,
      notes,
      interviewDate: interviewDate || undefined,
      matchScoreAtApplication: match.matchScore,
      appliedDate: new Date(),
    });

    // Increment application count on Job
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: 1 } });

    const populatedApp = await Application.findById(application._id).populate('job');

    // Notify through socket if available
    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('notification', {
        type: 'APPLICATION_CREATED',
        message: `Application submitted for ${job.title} at ${job.company}`,
        createdAt: new Date(),
      });
    }

    res.status(201).json({
      success: true,
      message: 'Application tracked successfully!',
      application: populatedApp,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status, notes, or interview date
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = async (req, res, next) => {
  try {
    const { status, notes, interviewDate } = req.body;
    let application = await Application.findOne({ _id: req.params.id, user: req.user._id });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application record not found.' });
    }

    if (status && status !== application.status) {
      application.status = status;
    }
    if (notes !== undefined) {
      application.notes = notes;
    }
    if (interviewDate !== undefined) {
      application.interviewDate = interviewDate;
    }

    await application.save();

    const populated = await Application.findById(application._id).populate('job');

    // Emit socket update
    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('notification', {
        type: 'APPLICATION_UPDATED',
        message: `Application for ${populated.job ? populated.job.title : 'job'} updated to ${application.status}`,
        createdAt: new Date(),
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully!',
      application: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete application record
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application record not found.' });
    }

    // Decrement application count
    await Job.findByIdAndUpdate(application.job, { $inc: { applicationsCount: -1 } });

    res.status(200).json({
      success: true,
      message: 'Application record removed successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get aggregate stats of user's applications
// @route   GET /api/applications/stats
// @access  Private
const getApplicationStats = async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.user._id });

    const stats = {
      Saved: 0,
      Applied: 0,
      Assessment: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
      total: applications.length,
    };

    applications.forEach(app => {
      if (stats[app.status] !== undefined) {
        stats[app.status]++;
      }
    });

    res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
  getApplicationStats,
};

