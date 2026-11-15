const Job = require('../models/Job');
const JobCollectionLog = require('../models/JobCollectionLog');

// Common tech skills dictionary for automatic keyword extraction from descriptions
const TECH_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'React.js', 'Node.js', 'Express.js', 'MongoDB',
  'Python', 'Django', 'Flask', 'Java', 'Spring Boot', 'C++', 'C#', '.NET', 'PHP', 'Laravel',
  'Go', 'Golang', 'Rust', 'Ruby', 'Ruby on Rails', 'SQL', 'PostgreSQL', 'MySQL', 'Redis',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Git', 'GitHub', 'Linux',
  'HTML', 'CSS', 'Tailwind CSS', 'Bootstrap', 'GraphQL', 'REST API', 'Microservices',
  'Next.js', 'Vue.js', 'Angular', 'Machine Learning', 'AI', 'DevOps', 'Kafka', 'Terraform'
];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Extract matched tech skills from job tags and description
 */
const extractSkills = (tags = [], description = '') => {
  const matched = new Set();

  // Check tags first
  if (Array.isArray(tags)) {
    tags.forEach(tag => {
      if (!tag) return;
      const cleanTag = String(tag).trim();
      const found = TECH_SKILLS.find(s => s.toLowerCase() === cleanTag.toLowerCase());
      if (found) matched.add(found);
      else if (cleanTag.length > 2 && cleanTag.length < 25) matched.add(cleanTag);
    });
  }

  // Check description text
  if (description) {
    const descLower = description.toLowerCase();
    TECH_SKILLS.forEach(skill => {
      try {
        const escaped = escapeRegex(skill.toLowerCase());
        const regex = new RegExp(`\\b${escaped}\\b`, 'i');
        if (regex.test(descLower)) {
          matched.add(skill);
        }
      } catch (_) {}
    });
  }

  if (matched.size === 0) {
    return ['JavaScript', 'Web Development', 'Git'];
  }

  return Array.from(matched).slice(0, 10);
};

/**
 * Determine experience level based on title and description
 */
const detectExperienceLevel = (title = '', description = '') => {
  const text = `${title} ${description}`.toLowerCase();
  if (text.includes('senior') || text.includes('sr.') || text.includes('lead') || text.includes('architect')) {
    return { level: 'Senior-level', years: 5 };
  }
  if (text.includes('junior') || text.includes('jr.') || text.includes('associate') || text.includes('intern') || text.includes('fresher') || text.includes('entry level')) {
    return { level: 'Fresher', years: 0 };
  }
  return { level: 'Mid-level', years: 2 };
};

/**
 * 1. Fetch live jobs from Arbeitnow API (Free, Public REST API, ~300 jobs)
 */
const fetchArbeitnowJobs = async (limit = 25) => {
  try {
    const res = await fetch('https://www.arbeitnow.com/api/job-board-api', {
      headers: { 'User-Agent': 'JobMatchAI/1.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`Arbeitnow API returned HTTP ${res.status}`);
    const data = await res.json();
    const items = (data.data || []).slice(0, limit);

    return items.map(item => {
      const exp = detectExperienceLevel(item.title, item.description);
      const skills = extractSkills(item.tags, item.description);

      return {
        title: item.title,
        company: item.company_name || 'Global Tech Partner',
        location: item.location || (item.remote ? 'Remote' : 'Bengaluru, India'),
        country: item.remote ? 'Global' : 'Germany',
        description: item.description ? item.description.replace(/<[^>]*>?/gm, '').slice(0, 2000) : 'Exciting software engineering opportunity with scalable architecture and collaborative agile workflows.',
        skills,
        salary: {
          min: exp.years >= 4 ? 18 : 6,
          max: exp.years >= 4 ? 35 : 14,
          currency: 'INR',
          period: 'LPA',
        },
        jobType: item.remote ? 'Remote' : 'Full-time',
        experienceLevel: exp.level,
        experienceYearsRequired: exp.years,
        educationRequired: "Bachelor's Degree or MCA in Computer Science",
        source: 'Arbeitnow',
        sourceUrl: item.url,
        postedDate: item.created_at ? new Date(item.created_at * 1000) : new Date(),
        isActive: true,
      };
    });
  } catch (err) {
    console.warn('[Aggregator] Arbeitnow feed fetch failed:', err.message);
    return [];
  }
};

/**
 * 2. Fetch live jobs from RemoteOK API (Free, Public REST API, ~100 jobs)
 */
const fetchRemoteOKJobs = async (limit = 25) => {
  try {
    const res = await fetch('https://remoteok.com/api', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) JobMatchAI/1.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`RemoteOK API returned HTTP ${res.status}`);
    const data = await res.json();
    const items = data.filter(d => d.id && d.position).slice(0, limit);

    return items.map(item => {
      const exp = detectExperienceLevel(item.position, item.description);
      const skills = extractSkills(item.tags, item.description);

      return {
        title: item.position,
        company: item.company || 'Remote Tech Company',
        companyLogo: item.logo || '',
        location: item.location || 'Remote (Worldwide)',
        country: 'Worldwide',
        description: item.description ? item.description.replace(/<[^>]*>?/gm, '').slice(0, 2000) : 'Join our high-performing remote team delivering scalable web applications and cloud microservices.',
        skills,
        salary: {
          min: item.salary_min ? Math.round(item.salary_min / 100000) : 10,
          max: item.salary_max ? Math.round(item.salary_max / 100000) : 24,
          currency: 'INR',
          period: 'LPA',
        },
        jobType: 'Remote',
        experienceLevel: exp.level,
        experienceYearsRequired: exp.years,
        educationRequired: "Bachelor's Degree or MCA",
        source: 'RemoteOK',
        sourceUrl: item.url || `https://remoteok.com/remote-jobs/${item.id}`,
        postedDate: item.date ? new Date(item.date) : new Date(),
        isActive: true,
      };
    });
  } catch (err) {
    console.warn('[Aggregator] RemoteOK feed fetch failed:', err.message);
    return [];
  }
};

/**
 * 3. Fetch live jobs from Remotive API (Free, Public REST API)
 */
const fetchRemotiveJobs = async (limit = 20) => {
  try {
    const res = await fetch('https://remotive.com/api/remote-jobs?limit=30', {
      headers: { 'User-Agent': 'JobMatchAI/1.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`Remotive API returned HTTP ${res.status}`);
    const data = await res.json();
    const items = (data.jobs || []).slice(0, limit);

    return items.map(item => {
      const exp = detectExperienceLevel(item.title, item.description);
      const skills = extractSkills(item.tags, item.description);

      return {
        title: item.title,
        company: item.company_name || 'Innovate Remote Lab',
        companyLogo: item.company_logo || '',
        location: item.candidate_required_location || 'Remote',
        country: 'Worldwide',
        description: item.description ? item.description.replace(/<[^>]*>?/gm, '').slice(0, 2000) : 'Fast-paced software engineering position working with modern cloud and web stacks.',
        skills,
        salary: {
          min: exp.years >= 4 ? 16 : 8,
          max: exp.years >= 4 ? 32 : 16,
          currency: 'INR',
          period: 'LPA',
        },
        jobType: 'Remote',
        experienceLevel: exp.level,
        experienceYearsRequired: exp.years,
        educationRequired: "Bachelor's Degree or MCA",
        source: 'Remotive',
        sourceUrl: item.url,
        postedDate: item.publication_date ? new Date(item.publication_date) : new Date(),
        isActive: true,
      };
    });
  } catch (err) {
    console.warn('[Aggregator] Remotive feed fetch failed:', err.message);
    return [];
  }
};

/**
 * Orchestrate multi-platform real-time job sync
 */
const syncAllLiveJobs = async (options = {}) => {
  const { source = 'all', limitPerSource = 20 } = options;
  console.log(`[Aggregator] Starting real-time job sync (source: ${source})...`);

  const startTime = Date.now();
  let collectedJobs = [];
  const sourceStats = {};

  if (source === 'all' || source === 'arbeitnow') {
    const arbeitnowJobs = await fetchArbeitnowJobs(limitPerSource);
    sourceStats['Arbeitnow'] = arbeitnowJobs.length;
    collectedJobs.push(...arbeitnowJobs);
  }

  if (source === 'all' || source === 'remoteok') {
    const remoteokJobs = await fetchRemoteOKJobs(limitPerSource);
    sourceStats['RemoteOK'] = remoteokJobs.length;
    collectedJobs.push(...remoteokJobs);
  }

  if (source === 'all' || source === 'remotive') {
    const remotiveJobs = await fetchRemotiveJobs(limitPerSource);
    sourceStats['Remotive'] = remotiveJobs.length;
    collectedJobs.push(...remotiveJobs);
  }

  console.log(`[Aggregator] Ingested ${collectedJobs.length} raw jobs from online feeds.`);

  let insertedCount = 0;
  let updatedCount = 0;

  for (const jobData of collectedJobs) {
    try {
      const res = await Job.findOneAndUpdate(
        { title: jobData.title, company: jobData.company },
        { $set: jobData },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      if (res.isNew) insertedCount++;
      else updatedCount++;
    } catch (e) {
      // Ignore individual duplicate key / validation err
    }
  }

  const durationMs = Date.now() - startTime;

  // Record audit log in JobCollectionLog
  await JobCollectionLog.create({
    source: source === 'all' ? 'Live Multi-Platform Aggregator (Arbeitnow, RemoteOK, Remotive)' : `${source} Live Feed`,
    status: collectedJobs.length > 0 ? 'SUCCESS' : 'PARTIAL',
    recordsCollected: collectedJobs.length,
    errorDetails: collectedJobs.length > 0 ? 'None' : 'External network timeout or rate limit',
    details: {
      sourceStats,
      insertedCount,
      updatedCount,
      durationMs,
      timestamp: new Date().toISOString(),
    },
  });

  console.log(`[Aggregator] ✅ Sync complete. ${collectedJobs.length} jobs processed (${insertedCount} new, ${updatedCount} updated).`);

  return {
    success: true,
    totalProcessed: collectedJobs.length,
    insertedCount,
    updatedCount,
    sourceStats,
    durationMs,
  };
};

module.exports = {
  fetchArbeitnowJobs,
  fetchRemoteOKJobs,
  fetchRemotiveJobs,
  syncAllLiveJobs,
};

