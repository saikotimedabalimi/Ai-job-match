// Skill Aliases and Normalization Mapping
const SKILL_ALIASES = {
  'react.js': 'react',
  'reactjs': 'react',
  'react': 'react',
  'node.js': 'node.js',
  'nodejs': 'node.js',
  'node': 'node.js',
  'express.js': 'express.js',
  'expressjs': 'express.js',
  'express': 'express.js',
  'mongodb': 'mongodb',
  'mongo': 'mongodb',
  'javascript': 'javascript',
  'js': 'javascript',
  'es6': 'javascript',
  'typescript': 'typescript',
  'ts': 'typescript',
  'python': 'python',
  'py': 'python',
  'aws': 'aws',
  'amazon web services': 'aws',
  'gcp': 'gcp',
  'google cloud': 'gcp',
  'google cloud platform': 'gcp',
  'docker': 'docker',
  'kubernetes': 'kubernetes',
  'k8s': 'kubernetes',
  'ci/cd': 'ci/cd',
  'cicd': 'ci/cd',
  'continuous integration': 'ci/cd',
  'postgres': 'postgresql',
  'postgresql': 'postgresql',
  'mysql': 'mysql',
  'redis': 'redis',
  'sql': 'sql',
  'html': 'html',
  'html5': 'html',
  'css': 'css',
  'css3': 'css',
  'tailwind': 'tailwind css',
  'tailwindcss': 'tailwind css',
  'tailwind css': 'tailwind css',
  'rest': 'rest api',
  'restful': 'rest api',
  'rest api': 'rest api',
  'rest apis': 'rest api',
  'machine learning': 'machine learning',
  'ml': 'machine learning',
  'deep learning': 'deep learning',
  'dl': 'deep learning',
  'data analysis': 'data analysis',
  'data science': 'data science',
};

// Normalize a skill string
const normalizeSkill = (skill) => {
  if (!skill || typeof skill !== 'string') return '';
  const cleaned = skill.trim().toLowerCase();
  return SKILL_ALIASES[cleaned] || cleaned;
};

// Standard matching weights (configurable)
const DEFAULT_WEIGHTS = {
  skill: 0.40,
  experience: 0.20,
  education: 0.10,
  location: 0.10,
  roleRelevance: 0.20,
};

/**
 * Calculate AI Job Match Compatibility
 * @param {Object} candidate - Candidate user profile object
 * @param {Object} job - Job document object
 * @param {Object} customWeights - Optional configurable weights
 */
const calculateJobMatch = (candidate = {}, job = {}, customWeights = {}) => {
  const weights = { ...DEFAULT_WEIGHTS, ...customWeights };

  const candidateProfile = candidate.profile || candidate || {};
  const candidateSkills = (candidateProfile.skills || []).map(s => {
    if (typeof s === 'string') return { name: s, level: 'Intermediate' };
    return { name: s.name || '', level: s.level || 'Intermediate' };
  });

  // Extract unique normalized candidate skills
  const candidateSkillMap = new Map();
  candidateSkills.forEach(s => {
    const norm = normalizeSkill(s.name);
    if (norm) {
      candidateSkillMap.set(norm, s.level);
    }
  });

  // Also include skills from uploaded resume if available
  if (candidate.resume && candidate.resume.parsedData && Array.isArray(candidate.resume.parsedData.skills)) {
    candidate.resume.parsedData.skills.forEach(sName => {
      const norm = normalizeSkill(sName);
      if (norm && !candidateSkillMap.has(norm)) {
        candidateSkillMap.set(norm, 'Intermediate');
      }
    });
  }

  const jobSkills = (job.skills || []).map(s => normalizeSkill(s)).filter(Boolean);
  const uniqueJobSkills = [...new Set(jobSkills)];

  // 1. Skill Match Factor (40%)
  let matchedSkills = [];
  let missingSkills = [];
  let skillScore = 0;

  if (uniqueJobSkills.length === 0) {
    skillScore = 75; // Neutral baseline if job requirements are unspecified
  } else {
    let weightedMatches = 0;
    uniqueJobSkills.forEach(jobSkill => {
      if (candidateSkillMap.has(jobSkill)) {
        matchedSkills.push(jobSkill);
        const level = candidateSkillMap.get(jobSkill);
        // Level multipliers
        const multiplier = level === 'Advanced' ? 1.0 : level === 'Intermediate' ? 0.9 : 0.75;
        weightedMatches += multiplier;
      } else {
        missingSkills.push(jobSkill);
      }
    });

    const matchRatio = weightedMatches / uniqueJobSkills.length;
    skillScore = Math.min(100, Math.round(matchRatio * 100));
  }

  // 2. Experience Match Factor (20%)
  let experienceScore = 70;
  const candidateYears = Number(candidateProfile.experience) || 0;
  const candidateLevel = (candidateProfile.experienceLevel || 'Fresher').toLowerCase();
  const jobYearsRequired = Number(job.experienceYearsRequired) || 0;
  const jobLevel = (job.experienceLevel || 'Entry-level').toLowerCase();

  if (candidateLevel === 'fresher' && (jobLevel === 'fresher' || jobLevel === 'entry-level' || jobYearsRequired === 0)) {
    experienceScore = 100;
  } else if (candidateYears >= jobYearsRequired) {
    experienceScore = 100;
  } else if (jobYearsRequired > 0) {
    const ratio = candidateYears / jobYearsRequired;
    experienceScore = Math.max(35, Math.min(95, Math.round(ratio * 100)));
  } else {
    experienceScore = 80;
  }

  // 3. Education Match Factor (10%)
  let educationScore = 70;
  const candidateEducation = (candidateProfile.education || candidateProfile.degree || '').toLowerCase();
  const jobEducation = (job.educationRequired || "Bachelor's Degree").toLowerCase();

  if (!candidateEducation) {
    educationScore = 60;
  } else if (
    candidateEducation.includes('mca') ||
    candidateEducation.includes('master') ||
    candidateEducation.includes('b.tech') ||
    candidateEducation.includes('bachelor') ||
    candidateEducation.includes('computer')
  ) {
    educationScore = 95;
  } else if (candidateEducation.includes(jobEducation)) {
    educationScore = 100;
  } else {
    educationScore = 75;
  }

  // 4. Location Match Factor (10%)
  let locationScore = 60;
  const candidateLocation = (candidateProfile.location || '').toLowerCase();
  const jobLocation = (job.location || '').toLowerCase();
  const jobType = (job.jobType || '').toLowerCase();

  if (jobType === 'remote' || jobLocation.includes('remote')) {
    locationScore = 100;
  } else if (candidateLocation && jobLocation && (jobLocation.includes(candidateLocation) || candidateLocation.includes(jobLocation))) {
    locationScore = 100;
  } else if (jobType === 'hybrid') {
    locationScore = 80;
  } else if (!candidateLocation) {
    locationScore = 65;
  } else {
    locationScore = 50;
  }

  // 5. Role Relevance Factor (20%)
  let roleRelevanceScore = 65;
  const targetRole = (candidateProfile.targetRole || '').toLowerCase();
  const jobTitle = (job.title || '').toLowerCase();

  if (targetRole && jobTitle) {
    if (jobTitle.includes(targetRole) || targetRole.includes(jobTitle)) {
      roleRelevanceScore = 100;
    } else {
      // Token overlap
      const targetTokens = targetRole.split(/\s+/).filter(t => t.length > 2);
      const titleTokens = jobTitle.split(/\s+/).filter(t => t.length > 2);
      const matchingTokens = targetTokens.filter(t => titleTokens.some(jt => jt.includes(t) || t.includes(jt)));
      
      if (matchingTokens.length > 0) {
        roleRelevanceScore = Math.min(95, 60 + matchingTokens.length * 20);
      } else {
        roleRelevanceScore = 50;
      }
    }
  } else if (matchedSkills.length > 2) {
    roleRelevanceScore = 80;
  }

  // Final Composite Match Score Formula
  const rawScore =
    (skillScore * weights.skill) +
    (experienceScore * weights.experience) +
    (educationScore * weights.education) +
    (locationScore * weights.location) +
    (roleRelevanceScore * weights.roleRelevance);

  const matchScore = Math.min(100, Math.max(15, Math.round(rawScore)));

  // Generate Reasons and Concerns
  const reasons = [];
  const concerns = [];

  if (skillScore >= 80) {
    reasons.push(`Strong technical skill overlap (${matchedSkills.length} matching core skills)`);
  } else if (skillScore >= 50) {
    reasons.push(`Moderate technical foundation with key skills matched`);
  }

  if (experienceScore >= 90) {
    reasons.push(`Experience level matches position criteria`);
  }

  if (locationScore === 100) {
    reasons.push(jobType === 'remote' ? '100% remote flexibility matches preferences' : `Convenient location match in ${job.location}`);
  }

  if (roleRelevanceScore >= 85) {
    reasons.push(`Direct alignment with your target role '${candidateProfile.targetRole || job.title}'`);
  }

  if (missingSkills.length > 0) {
    concerns.push(`Missing key role requirements: ${missingSkills.slice(0, 3).join(', ')}`);
  }

  if (experienceScore < 60) {
    concerns.push(`Position requests higher experience (${job.experienceYearsRequired}+ years) than currently documented`);
  }

  if (locationScore <= 50 && jobType !== 'remote') {
    concerns.push(`On-site position located in ${job.location} may require relocation`);
  }

  if (reasons.length === 0) {
    reasons.push('Broad foundational alignment with technology domain');
  }

  return {
    matchScore,
    matchedSkills,
    missingSkills,
    suggestedSkills: missingSkills.slice(0, 4),
    reasons,
    concerns,
    breakdown: {
      skillScore,
      experienceScore,
      educationScore,
      locationScore,
      roleRelevanceScore,
    },
    disclaimer: 'Estimated compatibility score based on current profile data. Not a hiring guarantee.'
  };
};

module.exports = {
  calculateJobMatch,
  normalizeSkill,
  DEFAULT_WEIGHTS,
};

