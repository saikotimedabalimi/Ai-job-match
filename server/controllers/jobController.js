const Job = require('../models/Job');
const SavedJob = require('../models/SavedJob');
const User = require('../models/User');
const { calculateJobMatch } = require('../services/matchingEngine');

// @desc    Get all active jobs with search, filtering, sorting, pagination
// @route   GET /api/jobs
// @access  Public (optional user auth for match score)
const getJobs = async (req, res, next) => {
  try {
    const {
      search,
      location,
      jobType,
      experienceLevel,
      minSalary,
      maxSalary,
      skills,
      source,
      sort = 'latest',
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isActive: true };

    // Search keyword in title, company, description, or skills
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { company: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
        { skills: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    if (location && location.trim()) {
      query.location = { $regex: location.trim(), $options: 'i' };
    }

    if (jobType && jobType !== 'All') {
      query.jobType = jobType;
    }

    if (experienceLevel && experienceLevel !== 'All') {
      query.experienceLevel = experienceLevel;
    }

    if (source && source !== 'All') {
      query.source = source;
    }

    if (minSalary) {
      query['salary.max'] = { $gte: Number(minSalary) };
    }

    if (maxSalary) {
      query['salary.min'] = { $lte: Number(maxSalary) };
    }

    if (skills) {
      const skillsArr = skills.split(',').map(s => s.trim()).filter(Boolean);
      if (skillsArr.length > 0) {
        query.skills = { $in: skillsArr.map(s => new RegExp(s, 'i')) };
      }
    }

    // Determine sorting
    let sortOptions = { postedDate: -1 };
    if (sort === 'oldest') {
      sortOptions = { postedDate: 1 };
    } else if (sort === 'salary') {
      sortOptions = { 'salary.max': -1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [total, rawJobs] = await Promise.all([
      Job.countDocuments(query),
      Job.find(query).sort(sortOptions).skip(skip).limit(limitNum).lean()
    ]);

    // Check user saved jobs and calculate match scores if user is authenticated
    let userSavedJobIds = new Set();
    let candidateUser = null;

    if (req.user) {
      candidateUser = await User.findById(req.user._id).lean();
      const saved = await SavedJob.find({ user: req.user._id }).select('job').lean();
      userSavedJobIds = new Set(saved.map(s => s.job.toString()));
    }

    const jobs = rawJobs.map(job => {
      const isSaved = userSavedJobIds.has(job._id.toString());
      let matchInfo = null;

      if (candidateUser) {
        matchInfo = calculateJobMatch(candidateUser, job);
      }

      return {
        ...job,
        isSaved,
        matchScore: matchInfo ? matchInfo.matchScore : null,
        matchedSkills: matchInfo ? matchInfo.matchedSkills : [],
        missingSkills: matchInfo ? matchInfo.missingSkills : [],
      };
    });

    // If sorting by matchScore
    if (sort === 'match' && candidateUser) {
      jobs.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    }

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

// @desc    Get single job details
// @route   GET /api/jobs/:id
// @access  Public (optional user auth for match score)
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    let isSaved = false;
    let matchAnalysis = null;

    if (req.user) {
      const [saved, candidateUser] = await Promise.all([
        SavedJob.findOne({ user: req.user._id, job: job._id }),
        User.findById(req.user._id).lean()
      ]);
      isSaved = !!saved;
      if (candidateUser) {
        matchAnalysis = calculateJobMatch(candidateUser, job);
      }
    }

    res.status(200).json({
      success: true,
      job: {
        ...job.toObject(),
        isSaved,
        matchAnalysis,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get personalized job recommendations for authenticated user
// @route   GET /api/jobs/recommendations
// @access  Private
const getRecommendations = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const { minScore = 40, limit = 10, jobType, experienceLevel } = req.query;

    const query = { isActive: true };
    if (jobType && jobType !== 'All') query.jobType = jobType;
    if (experienceLevel && experienceLevel !== 'All') query.experienceLevel = experienceLevel;

    const [allJobs, saved] = await Promise.all([
      Job.find(query).lean(),
      SavedJob.find({ user: req.user._id }).select('job').lean()
    ]);

    const savedSet = new Set(saved.map(s => s.job.toString()));

    // Calculate match score for each job
    const recommended = allJobs.map(job => {
      const match = calculateJobMatch(user, job);
      return {
        ...job,
        isSaved: savedSet.has(job._id.toString()),
        matchScore: match.matchScore,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
        suggestedSkills: match.suggestedSkills,
        reasons: match.reasons,
        concerns: match.concerns,
        breakdown: match.breakdown,
        learningResources: generateLearningResources(match.missingSkills),
      };
    })
    .filter(job => job.matchScore >= Number(minScore))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, Number(limit));

    res.status(200).json({
      success: true,
      count: recommended.length,
      recommendations: recommended,
    });
  } catch (error) {
    next(error);
  }
};

// Helper: Curated learning resources for missing skills
const generateLearningResources = (skills = []) => {
  const resourceCatalog = {
    'docker': { title: 'Docker for Developers', type: 'Course / Hands-on', provider: 'Docker Docs & FreeCodeCamp', url: 'https://docker-curriculum.com' },
    'aws': { title: 'AWS Cloud Practitioner Essentials', type: 'Free Certification Prep', provider: 'AWS Skill Builder', url: 'https://aws.amazon.com/training' },
    'kubernetes': { title: 'Kubernetes Crash Course', type: 'Interactive Lab', provider: 'Kubernetes.io', url: 'https://kubernetes.io/docs/tutorials/' },
    'typescript': { title: 'TypeScript Handbook', type: 'Official Guide', provider: 'TypeScript Official', url: 'https://www.typescriptlang.org/docs/' },
    'redis': { title: 'Redis University & Cache Patterns', type: 'Interactive Course', provider: 'Redis', url: 'https://university.redis.com' },
    'graphql': { title: 'Fullstack GraphQL Tutorial', type: 'Project-based', provider: 'HowToGraphQL', url: 'https://www.howtographql.com' },
    'python': { title: 'Python for Software Engineering', type: 'Specialization', provider: 'Python.org', url: 'https://docs.python.org/3/tutorial/' },
    'machine learning': { title: 'Machine Learning Specialization', type: 'Course', provider: 'DeepLearning.AI', url: 'https://www.deeplearning.ai' },
    'ci/cd': { title: 'GitHub Actions & CI/CD Pipeline Mastery', type: 'Lab', provider: 'GitHub Learning', url: 'https://docs.github.com/en/actions' },
  };

  const resources = [];
  skills.forEach(s => {
    const key = s.toLowerCase();
    if (resourceCatalog[key]) {
      resources.push({ skill: s, ...resourceCatalog[key] });
    } else {
      resources.push({
        skill: s,
        title: `Mastering ${s} for Production`,
        type: 'Documentation & Tutorials',
        provider: 'Developer Community & MDN',
        url: `https://www.google.com/search?q=${encodeURIComponent(s + ' tutorial developer guide')}`,
      });
    }
  });

  return resources.slice(0, 3);
};

// @desc    Save a job
// @route   POST /api/jobs/save/:id
// @access  Private
const saveJob = async (req, res, next) => {
  try {
    const jobId = req.params.id;
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const existing = await SavedJob.findOne({ user: req.user._id, job: jobId });
    if (existing) {
      return res.status(200).json({ success: true, message: 'Job is already saved.', isSaved: true });
    }

    await SavedJob.create({ user: req.user._id, job: jobId });

    res.status(201).json({
      success: true,
      message: 'Job saved to your bookmarks!',
      isSaved: true,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unsave a job
// @route   DELETE /api/jobs/save/:id
// @access  Private
const unsaveJob = async (req, res, next) => {
  try {
    const jobId = req.params.id;
    await SavedJob.findOneAndDelete({ user: req.user._id, job: jobId });

    res.status(200).json({
      success: true,
      message: 'Job removed from saved bookmarks.',
      isSaved: false,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's saved jobs
// @route   GET /api/jobs/saved
// @access  Private
const getSavedJobs = async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ user: req.user._id })
      .populate('job')
      .sort({ savedAt: -1 });

    const user = await User.findById(req.user._id).lean();

    const jobs = saved
      .filter(item => item.job && item.job.isActive)
      .map(item => {
        const jobObj = item.job.toObject ? item.job.toObject() : item.job;
        const match = user ? calculateJobMatch(user, jobObj) : null;
        return {
          ...jobObj,
          isSaved: true,
          savedAt: item.savedAt,
          matchScore: match ? match.matchScore : null,
          matchedSkills: match ? match.matchedSkills : [],
          missingSkills: match ? match.missingSkills : [],
        };
      });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Sync real-time jobs from live online platforms (Arbeitnow, RemoteOK, Remotive)
// @route   POST /api/jobs/sync
// @access  Public / Protected
const syncRealTimeJobs = async (req, res, next) => {
  try {
    const { source = 'all', limitPerSource = 20 } = req.body || {};
    const { syncAllLiveJobs } = require('../services/jobAggregatorService');
    const result = await syncAllLiveJobs({ source, limitPerSource });

    res.status(200).json({
      success: true,
      message: `Successfully synced ${result.totalProcessed} real-time jobs from online feeds!`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  getRecommendations,
  saveJob,
  unsaveJob,
  getSavedJobs,
  syncRealTimeJobs,
};

