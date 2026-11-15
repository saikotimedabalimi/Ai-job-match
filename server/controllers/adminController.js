const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const JobCollectionLog = require('../models/JobCollectionLog');

// @desc    Get aggregate stats for Admin Dashboard
// @route   GET /api/admin/dashboard
// @access  Private / Admin
const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      disabledUsers,
      totalJobs,
      totalApplications,
      totalSavedJobs,
      recentUsers,
      recentApplications,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      Job.countDocuments(),
      Application.countDocuments(),
      SavedJob.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('-password'),
      Application.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email').populate('job', 'title company'),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        disabledUsers,
        totalJobs,
        totalApplications,
        totalSavedJobs,
      },
      recentUsers,
      recentApplications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with search & filters
// @route   GET /api/admin/users
// @access  Private / Admin
const getUsers = async (req, res, next) => {
  try {
    const { search, role, status, page = 1, limit = 15 } = req.query;
    const query = {};

    if (search && search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    if (role && role !== 'All') {
      query.role = role;
    }

    if (status && status !== 'All') {
      query.isActive = status === 'Active';
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [total, users] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .select('-password'),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user active/disabled status or role
// @route   PUT /api/admin/users/:id/status
// @access  Private / Admin
const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Prevent disabling the currently logged in admin user
    if (user._id.toString() === req.user._id.toString() && isActive === false) {
      return res.status(400).json({ success: false, message: 'You cannot disable your own admin account.' });
    }

    if (isActive !== undefined) {
      user.isActive = Boolean(isActive);
    }

    if (role && ['user', 'admin'].includes(role)) {
      user.role = role;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.name} is now ${user.isActive ? 'Active' : 'Disabled'}.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs (including inactive) for admin
// @route   GET /api/admin/jobs
// @access  Private / Admin
const getAdminJobs = async (req, res, next) => {
  try {
    const { search, jobType, page = 1, limit = 15 } = req.query;
    const query = {};

    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { company: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    if (jobType && jobType !== 'All') {
      query.jobType = jobType;
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [total, jobs] = await Promise.all([
      Job.countDocuments(query),
      Job.find(query).sort({ postedDate: -1 }).skip(skip).limit(limitNum),
    ]);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new job (Admin)
// @route   POST /api/admin/jobs
// @access  Private / Admin
const createJob = async (req, res, next) => {
  try {
    const {
      title,
      company,
      companyLogo,
      location,
      country = 'India',
      description,
      skills = [],
      salary = {},
      jobType = 'Full-time',
      experienceLevel = 'Entry-level',
      experienceYearsRequired = 0,
      educationRequired = "Bachelor's Degree",
      source = 'Direct',
      sourceUrl = 'https://example.com/apply',
      department = 'Engineering',
      requirements = [],
      responsibilities = [],
    } = req.body;

    const job = await Job.create({
      title,
      company,
      companyLogo,
      location,
      country,
      description,
      skills: Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim()),
      salary,
      jobType,
      experienceLevel,
      experienceYearsRequired,
      educationRequired,
      source,
      sourceUrl,
      department,
      requirements,
      responsibilities,
      postedDate: new Date(),
      isActive: true,
    });

    // Broadcast new job notification to all connected clients
    const io = req.app.get('io');
    if (io) {
      io.emit('notification', {
        type: 'NEW_JOB_POSTED',
        message: `New Opportunity: ${job.title} at ${job.company}`,
        jobId: job._id,
        createdAt: new Date(),
      });
    }

    res.status(201).json({
      success: true,
      message: 'Job posting published successfully!',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update job (Admin)
// @route   PUT /api/admin/jobs/:id
// @access  Private / Admin
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Job posting updated successfully!',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete job (Admin)
// @route   DELETE /api/admin/jobs/:id
// @access  Private / Admin
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    // Clean up associated applications and saved jobs
    await Promise.all([
      Application.deleteMany({ job: req.params.id }),
      SavedJob.deleteMany({ job: req.params.id }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Job posting and related records removed.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications across platform (Admin)
// @route   GET /api/admin/applications
// @access  Private / Admin
const getAllApplications = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [total, applications] = await Promise.all([
      Application.countDocuments(query),
      Application.find(query)
        .populate('user', 'name email profile.location')
        .populate('job', 'title company location salary')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limitNum),
    ]);

    res.status(200).json({
      success: true,
      count: applications.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Analytics data for charts
// @route   GET /api/admin/analytics
// @access  Private / Admin
const getAnalytics = async (req, res, next) => {
  try {
    // 1. Applications by status breakdown
    const appStatusAgg = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const applicationsByStatus = appStatusAgg.map(item => ({
      status: item._id,
      count: item.count,
    }));

    // 2. Jobs by jobType breakdown
    const jobTypeAgg = await Job.aggregate([
      { $group: { _id: '$jobType', count: { $sum: 1 } } }
    ]);
    const jobsByType = jobTypeAgg.map(item => ({
      type: item._id,
      count: item.count,
    }));

    // 3. Top requested skills in Jobs
    const jobs = await Job.find({ isActive: true }).select('skills');
    const skillCountMap = {};
    jobs.forEach(j => {
      (j.skills || []).forEach(s => {
        const cleaned = s.trim();
        skillCountMap[cleaned] = (skillCountMap[cleaned] || 0) + 1;
      });
    });

    const topSkills = Object.entries(skillCountMap)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // 4. Monthly simulated user registrations trend (last 6 months)
    const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    const monthlyRegistrations = months.map((m, idx) => ({
      month: m,
      users: 15 + idx * 8 + Math.floor(Math.random() * 6),
      applications: 25 + idx * 14 + Math.floor(Math.random() * 10),
    }));

    res.status(200).json({
      success: true,
      applicationsByStatus,
      jobsByType,
      topSkills,
      monthlyRegistrations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Collection Logs
// @route   GET /api/admin/collection-logs
// @access  Private / Admin
const getCollectionLogs = async (req, res, next) => {
  try {
    const logs = await JobCollectionLog.find()
      .sort({ collectedAt: -1 })
      .limit(30);

    res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get live MongoDB database status and collection stats
// @route   GET /api/admin/database
// @access  Private / Admin
const getDatabaseOverview = async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();

    const collectionStats = await Promise.all(
      collections.map(async (col) => {
        const count = await db.collection(col.name).countDocuments();
        return {
          name: col.name,
          count,
        };
      })
    );

    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jobmatch_ai';
    const isAtlas = uri.startsWith('mongodb+srv://') || uri.includes('.mongodb.net');

    res.status(200).json({
      success: true,
      database: {
        host: mongoose.connection.host,
        port: mongoose.connection.port || 27017,
        name: mongoose.connection.name,
        readyState: mongoose.connection.readyState,
        isAtlas,
        storageEngine: 'WiredTiger (Persistent)',
        totalCollections: collectionStats.length,
        collections: collectionStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get documents for a specific MongoDB collection
// @route   GET /api/admin/database/:collectionName
// @access  Private / Admin
const getCollectionDocuments = async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    const { collectionName } = req.params;
    const { limit = 50, page = 1, search = '' } = req.query;
    const db = mongoose.connection.db;

    let query = {};
    if (search && search.trim() !== '') {
      if (mongoose.Types.ObjectId.isValid(search.trim())) {
        query = { _id: new mongoose.Types.ObjectId(search.trim()) };
      }
    }

    const col = db.collection(collectionName);
    const total = await col.countDocuments(query);
    const documents = await col
      .find(query)
      .sort({ _id: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .toArray();

    res.status(200).json({
      success: true,
      collection: collectionName,
      total,
      page: Number(page),
      limit: Number(limit),
      documents,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getUsers,
  updateUserStatus,
  getAdminJobs,
  createJob,
  updateJob,
  deleteJob,
  getAllApplications,
  getAnalytics,
  getCollectionLogs,
  getDatabaseOverview,
  getCollectionDocuments,
};

