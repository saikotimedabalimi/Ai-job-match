const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

// Comprehensive dictionary of technical skills and aliases
const KNOWN_SKILLS = [
  // Programming Languages
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin', 'SQL', 'HTML', 'CSS', 'Sass', 'Bash', 'R',
  // Frontend Frameworks & Libraries
  'React', 'React.js', 'Next.js', 'Vue.js', 'Angular', 'Svelte', 'Redux', 'Tailwind CSS', 'Bootstrap', 'Material UI', 'Vite', 'Webpack',
  // Backend & APIs
  'Node.js', 'Express.js', 'Nest.js', 'Django', 'Flask', 'Spring Boot', 'FastAPI', 'GraphQL', 'REST API', 'Socket.IO', 'Microservices',
  // Databases & ORMs
  'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'SQLite', 'Oracle', 'Mongoose', 'Prisma', 'Sequelize', 'DynamoDB', 'Cassandra',
  // Cloud, DevOps & Containers
  'AWS', 'Azure', 'Google Cloud', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'GitHub Actions', 'Jenkins', 'Terraform', 'Linux', 'Nginx',
  // AI, ML & Data Science
  'Machine Learning', 'Deep Learning', 'Data Analysis', 'TensorFlow', 'PyTorch', 'Scikit-Learn', 'Pandas', 'NumPy', 'Computer Vision', 'NLP', 'Generative AI', 'LLM',
  // Testing & Quality
  'Jest', 'Mocha', 'Cypress', 'Playwright', 'Selenium', 'Unit Testing', 'TDD',
  // Tools & Methodologies
  'Git', 'GitHub', 'GitLab', 'Jira', 'Agile', 'Scrum', 'Postman', 'Figma'
];

// Degree & Education keywords
const DEGREE_PATTERNS = [
  { name: 'MCA (Master of Computer Applications)', regex: /\b(mca|master of computer applications?)\b/i },
  { name: 'B.Tech / B.E. (Computer Science / IT)', regex: /\b(b\.?tech|b\.?e\.?|bachelor of technology|bachelor of engineering)\b/i },
  { name: 'BCA (Bachelor of Computer Applications)', regex: /\b(bca|bachelor of computer applications?)\b/i },
  { name: 'M.Tech / M.E.', regex: /\b(m\.?tech|m\.?e\.?|master of technology)\b/i },
  { name: 'B.Sc / M.Sc Computer Science', regex: /\b(b\.?sc|m\.?sc|bachelor of science|master of science)\b/i },
  { name: 'Diploma in Computer Science', regex: /\b(diploma)\b/i },
];

/**
 * Extract text from uploaded PDF or DOCX file
 */
const extractTextFromFile = async (filePath, fileType) => {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found on server at: ${filePath}`);
  }

  const fileBuffer = fs.readFileSync(filePath);

  if (fileType === 'application/pdf' || filePath.endsWith('.pdf')) {
    const data = await pdfParse(fileBuffer);
    return data.text || '';
  } else if (
    fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    filePath.endsWith('.docx')
  ) {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    return result.value || '';
  } else {
    // Plain text or fallback
    return fileBuffer.toString('utf-8');
  }
};

/**
 * Analyze extracted resume text to extract skills, education, experience and gaps
 */
const analyzeResumeText = (rawText) => {
  if (!rawText || rawText.trim().length === 0) {
    return {
      skills: [],
      education: [],
      experienceYears: 0,
      summary: 'Could not extract readable text from resume. Please ensure it is a text-based PDF/DOCX or fill in details manually.',
      missingInformation: ['Contact details', 'Technical skills list', 'Education details'],
      suggestions: ['Ensure your resume is text-selectable, not a scanned image.'],
      recommendedRoles: ['Entry-level Software Developer']
    };
  }

  const cleanText = rawText.replace(/\s+/g, ' ');

  // 1. Extract Skills
  const identifiedSkills = [];
  const lowerText = cleanText.toLowerCase();

  KNOWN_SKILLS.forEach(skill => {
    // Word boundary regex for accurate match (e.g., avoid matching 'C' inside 'React')
    const escaped = skill.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9#+])${escaped}([^a-zA-Z0-9#+]|$)`, 'i');
    if (regex.test(lowerText) && !identifiedSkills.includes(skill)) {
      identifiedSkills.push(skill);
    }
  });

  // 2. Extract Education
  const identifiedEducation = [];
  DEGREE_PATTERNS.forEach(deg => {
    if (deg.regex.test(lowerText)) {
      identifiedEducation.push(deg.name);
    }
  });

  // 3. Extract Experience Years (Estimate from text)
  let experienceYears = 0;
  const expMatch = lowerText.match(/(\d+)\+?\s*(?:years?|yrs?)(?:\s*of)?\s*experience/i);
  if (expMatch && expMatch[1]) {
    experienceYears = Math.min(30, parseInt(expMatch[1], 10));
  } else if (/fresher|recent graduate|student/i.test(lowerText)) {
    experienceYears = 0;
  }

  // 4. Missing Information Check
  const missingInformation = [];
  if (!/linkedin\.com/i.test(lowerText)) missingInformation.push('LinkedIn Profile URL');
  if (!/github\.com/i.test(lowerText)) missingInformation.push('GitHub Portfolio URL');
  if (!/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(rawText)) missingInformation.push('Email address');
  if (!/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(rawText)) missingInformation.push('Phone number');
  if (identifiedSkills.length < 5) missingInformation.push('More specific technical skills');

  // 5. Suggestions
  const suggestions = [];
  if (identifiedSkills.length < 6) {
    suggestions.push('Add more specialized technical skills and frameworks you have used in academic or internship projects.');
  }
  if (!/achieved|improved|built|developed|delivered|reduced|increased/i.test(lowerText)) {
    suggestions.push('Include action verbs and quantifiable metrics (e.g. "improved loading speed by 30%") in your project bullets.');
  }
  if (!/docker|aws|cloud|ci\/cd|git/i.test(lowerText)) {
    suggestions.push('Modern employers look for Version Control (Git) and Cloud/Deployment basics.');
  }

  // 6. Recommended Roles
  const recommendedRoles = [];
  if (identifiedSkills.some(s => ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'].includes(s))) {
    recommendedRoles.push('Frontend Developer', 'React Developer');
  }
  if (identifiedSkills.some(s => ['Node.js', 'Express.js', 'MongoDB', 'SQL'].includes(s))) {
    recommendedRoles.push('Backend Developer', 'Node.js Developer');
  }
  if (identifiedSkills.some(s => ['React', 'Node.js', 'MongoDB'].includes(s))) {
    recommendedRoles.push('Full Stack MERN Developer');
  }
  if (identifiedSkills.some(s => ['Python', 'Machine Learning', 'Pandas', 'Data Analysis'].includes(s))) {
    recommendedRoles.push('Data Analyst', 'Junior ML Engineer');
  }
  if (recommendedRoles.length === 0) {
    recommendedRoles.push('Junior Software Engineer', 'Graduate Trainee');
  }

  const summary = `Resume contains ${cleanText.length} characters. Identified ${identifiedSkills.length} relevant technical skills and ${identifiedEducation.length > 0 ? identifiedEducation.join(', ') : 'general academic coursework'}. Estimated experience: ${experienceYears} years.`;

  return {
    skills: identifiedSkills,
    education: identifiedEducation,
    experienceYears,
    summary,
    missingInformation,
    suggestions,
    recommendedRoles,
  };
};

module.exports = {
  extractTextFromFile,
  analyzeResumeText,
  KNOWN_SKILLS,
};

