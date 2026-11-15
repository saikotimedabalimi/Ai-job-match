// Specialized career domain knowledge profiles
const CAREER_DOMAIN_KNOWLEDGE = {
  'mern': {
    title: 'Full Stack MERN Developer',
    coreSkills: ['JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'REST API', 'Tailwind CSS', 'Git', 'JWT'],
    advancedSkills: ['Docker', 'AWS', 'Redis', 'TypeScript', 'GraphQL', 'CI/CD', 'Jest'],
    certifications: [
      { name: 'Meta Front-End / Back-End Developer Professional Certificate', issuer: 'Coursera / Meta', importance: 'High' },
      { name: 'MongoDB Certified Associate Developer', issuer: 'MongoDB Inc.', importance: 'High' },
      { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', importance: 'Medium' }
    ],
    projects: [
      {
        title: 'Full Stack E-Commerce & Subscription SaaS',
        difficulty: 'Advanced',
        description: 'Build a production multi-tenant SaaS application with stripe payments, JWT authentication, cart state management, and MongoDB aggregations.',
        techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Stripe', 'Tailwind CSS']
      },
      {
        title: 'Real-Time Collaborative Workspace',
        difficulty: 'Intermediate',
        description: 'Create a team task board with live drag-and-drop Kanban updates powered by Socket.IO, role-based permissions, and activity feeds.',
        techStack: ['React', 'Socket.IO', 'Express.js', 'MongoDB']
      }
    ],
    roadmap: [
      { step: 1, title: 'JavaScript & Modern ES6+ Deep Dive', timeframe: 'Weeks 1-3', description: 'Master closures, async/await, event loops, array methods, and DOM manipulation.', actions: ['Build 3 mini JS projects', 'Understand V8 engine call stack'] },
      { step: 2, title: 'React 18 & State Management', timeframe: 'Weeks 4-7', description: 'Deepen knowledge of custom hooks, Context API, performance memoization, and Tailwind CSS.', actions: ['Refactor state to Context API', 'Implement responsive UI designs'] },
      { step: 3, title: 'Node.js, Express & Database Architecture', timeframe: 'Weeks 8-11', description: 'Build secure RESTful APIs, JWT in HTTP cookies, Mongoose schemas, and indexing.', actions: ['Write role-based middleware', 'Add automated input validation'] },
      { step: 4, title: 'DevOps, Testing & Production Deployment', timeframe: 'Weeks 12-14', description: 'Dockerize applications, deploy on cloud/VPS, configure SSL, Nginx, and CI/CD pipelines.', actions: ['Write Jest integration tests', 'Deploy to Render or AWS EC2'] },
    ],
    interviewPrep: [
      'Explain the difference between SQL and NoSQL indexing strategies.',
      'How does React reconciliation and virtual DOM diffing work?',
      'Walk through how JWT authentication works securely with HTTP-only cookies and CSRF prevention.',
      'How would you scale a Node.js single-threaded server under high I/O traffic?'
    ]
  },
  'frontend': {
    title: 'Frontend React Developer',
    coreSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS', 'Vite', 'Git', 'Responsive Design'],
    advancedSkills: ['TypeScript', 'Next.js', 'Redux Toolkit', 'Testing Library', 'Webpack', 'Web Performance'],
    certifications: [
      { name: 'Meta Front-End Developer Professional Certificate', issuer: 'Coursera / Meta', importance: 'High' },
      { name: 'FreeCodeCamp Front End Development Libraries', issuer: 'FreeCodeCamp', importance: 'Medium' }
    ],
    projects: [
      {
        title: 'Interactive Analytics & Financial Dashboard',
        difficulty: 'Intermediate',
        description: 'Build a dynamic dashboard featuring real-time charts using Recharts, dark/light theme switching, and responsive filter drawers.',
        techStack: ['React', 'Tailwind CSS', 'Recharts', 'Vite']
      }
    ],
    roadmap: [
      { step: 1, title: 'HTML5, Modern CSS & Responsive Layouts', timeframe: 'Weeks 1-2', description: 'Flexbox, CSS Grid, mobile-first design, accessibility (a11y).', actions: ['Master Tailwind CSS utility classes'] },
      { step: 2, title: 'Advanced React State & Custom Hooks', timeframe: 'Weeks 3-6', description: 'Component lifecycles, memo, useCallback, useMemo, custom hooks.', actions: ['Build reusable UI component library'] },
      { step: 3, title: 'TypeScript for React', timeframe: 'Weeks 7-9', description: 'Types, Interfaces, Generics, typed React props and events.', actions: ['Migrate an existing JS project to TS'] },
    ],
    interviewPrep: [
      'Explain the React component lifecycle and useEffect cleanup.',
      'How does the browser rendering pipeline work (DOM, CSSOM, Render Tree, Paint)?',
      'What are the core web vitals and how do you optimize LCP and CLS?'
    ]
  },
  'data': {
    title: 'Data Analyst / Junior Data Scientist',
    coreSkills: ['Python', 'SQL', 'Pandas', 'NumPy', 'Data Visualization', 'Excel', 'Statistics'],
    advancedSkills: ['Power BI', 'Tableau', 'Scikit-Learn', 'Machine Learning', 'BigQuery', 'R'],
    certifications: [
      { name: 'Google Data Analytics Professional Certificate', issuer: 'Coursera / Google', importance: 'High' },
      { name: 'IBM Data Analyst Professional Certificate', issuer: 'Coursera / IBM', importance: 'High' }
    ],
    projects: [
      {
        title: 'Consumer Churn Analysis & Predictive Dashboard',
        difficulty: 'Intermediate',
        description: 'Perform exploratory data analysis on a 100k-row telecom dataset with Pandas, identify churn factors, and visualize findings.',
        techStack: ['Python', 'Pandas', 'Matplotlib', 'Seaborn', 'SQL']
      }
    ],
    roadmap: [
      { step: 1, title: 'Advanced SQL Querying & Joins', timeframe: 'Weeks 1-3', description: 'Window functions, CTEs, indexing, aggregation queries.', actions: ['Solve 50+ LeetCode SQL challenges'] },
      { step: 2, title: 'Python for Data Wrangling', timeframe: 'Weeks 4-7', description: 'Pandas dataframes, cleaning missing values, outliers, NumPy operations.', actions: ['Analyze 2 open Kaggle datasets'] },
      { step: 3, title: 'Business Intelligence & Storytelling', timeframe: 'Weeks 8-10', description: 'Create executive dashboards in Power BI or Tableau with clear insights.', actions: ['Publish a public Tableau / Streamlit dashboard'] },
    ],
    interviewPrep: [
      'Explain the difference between WHERE and HAVING in SQL.',
      'How do you handle missing values and outliers in a business dataset?',
      'Walk through how you would measure the success of a new product feature using A/B testing.'
    ]
  },
  'ml': {
    title: 'Machine Learning Engineer',
    coreSkills: ['Python', 'Machine Learning', 'Scikit-Learn', 'Pandas', 'NumPy', 'Mathematics', 'Linear Algebra'],
    advancedSkills: ['TensorFlow', 'PyTorch', 'Deep Learning', 'NLP', 'Computer Vision', 'Docker', 'MLflow', 'FastAPI'],
    certifications: [
      { name: 'DeepLearning.AI Machine Learning Specialization', issuer: 'Andrew Ng / Coursera', importance: 'High' },
      { name: 'TensorFlow Developer Certificate', issuer: 'Google', importance: 'High' }
    ],
    projects: [
      {
        title: 'End-to-End Resume Intelligence & Ranking API',
        difficulty: 'Advanced',
        description: 'Train an NLP entity extraction model to parse job descriptions, compute vector cosine similarities, and serve predictions via FastAPI.',
        techStack: ['Python', 'PyTorch', 'Hugging Face Transformers', 'FastAPI', 'Docker']
      }
    ],
    roadmap: [
      { step: 1, title: 'Mathematical Foundations & Algorithms', timeframe: 'Weeks 1-4', description: 'Linear algebra, multivariate calculus, probability distributions.', actions: ['Implement linear & logistic regression from scratch'] },
      { step: 2, title: 'Classical Machine Learning', timeframe: 'Weeks 5-8', description: 'Random Forests, XGBoost, SVM, clustering, hyperparameter tuning.', actions: ['Compete in a Kaggle tabular competition'] },
      { step: 3, title: 'Deep Learning & Neural Networks', timeframe: 'Weeks 9-13', description: 'Backpropagation, CNNs, Transformers, Transfer Learning with PyTorch.', actions: ['Fine-tune an open-source Hugging Face model'] },
      { step: 4, title: 'MLOps & Serving Models in Production', timeframe: 'Weeks 14-16', description: 'Dockerizing ML APIs, latency optimization, ONNX runtime.', actions: ['Deploy ML API to cloud endpoint'] },
    ],
    interviewPrep: [
      'Explain the Bias-Variance tradeoff and techniques to combat overfitting.',
      'How does the Self-Attention mechanism in Transformers operate mathematically?',
      'How do you handle severe class imbalance in a classification problem?'
    ]
  }
};

/**
 * Generate intelligent career guidance recommendations
 */
const generateCareerAdvice = async ({
  targetRole = '',
  currentSkills = [],
  experienceYears = 0,
  education = '',
  interests = [],
  customQuestion = '',
}) => {
  // Normalize skills list
  const userSkillNames = (currentSkills || []).map(s => {
    return (typeof s === 'string' ? s : (s.name || '')).trim();
  }).filter(Boolean);

  const lowerSkills = userSkillNames.map(s => s.toLowerCase());
  const combinedText = `${targetRole} ${interests.join(' ')} ${customQuestion} ${lowerSkills.join(' ')}`.toLowerCase();

  // Match domain knowledge
  let domainKey = 'mern';
  if (combinedText.includes('data') || combinedText.includes('analyst') || combinedText.includes('sql') || combinedText.includes('tableau')) {
    domainKey = 'data';
  } else if (combinedText.includes('machine learning') || combinedText.includes('ml') || combinedText.includes('ai') || combinedText.includes('deep learning')) {
    domainKey = 'ml';
  } else if (combinedText.includes('frontend') || combinedText.includes('ui') || combinedText.includes('css')) {
    domainKey = 'frontend';
  } else {
    domainKey = 'mern';
  }

  const domain = CAREER_DOMAIN_KNOWLEDGE[domainKey];

  // Compute Strong Skills vs Skill Gaps
  const strongSkills = [];
  const skillsToImprove = [];
  const skillGaps = [];

  domain.coreSkills.forEach(reqSkill => {
    if (lowerSkills.some(ls => ls.includes(reqSkill.toLowerCase()) || reqSkill.toLowerCase().includes(ls))) {
      strongSkills.push(reqSkill);
    } else {
      skillGaps.push(reqSkill);
    }
  });

  domain.advancedSkills.forEach(advSkill => {
    if (lowerSkills.some(ls => ls.includes(advSkill.toLowerCase()))) {
      strongSkills.push(advSkill);
    } else {
      skillsToImprove.push(advSkill);
    }
  });

  // Summary
  const effectiveTarget = targetRole.trim() || domain.title;
  const summary = `Based on your profile with ${userSkillNames.length} cataloged technical skills and ${experienceYears} years of experience, you have established solid foundational knowledge for becoming a professional ${effectiveTarget}. By systematically closing your current skill gaps in ${skillGaps.slice(0, 3).join(', ')}, your market compatibility will elevate into the top 10% percentile.`;

  // Custom question specific notes
  const resumeGuidance = [
    `Explicitly highlight projects leveraging ${strongSkills.length > 0 ? strongSkills.slice(0, 3).join(', ') : 'modern tech stacks'} in your top resume section.`,
    'Include quantifiable metrics for every project (e.g. "Reduced API response times by 35% through caching").',
    'Structure your GitHub repositories with clean README files, live demo links, and architectural diagrams.',
    'Align your target title directly with job postings rather than generic "Student" or "Fresher".'
  ];

  const suggestedRoles = [
    effectiveTarget,
    `Junior ${effectiveTarget}`,
    domainKey === 'mern' ? 'Frontend Engineer' : domainKey === 'data' ? 'Business Intelligence Analyst' : 'AI Software Engineer',
    'Technical Graduate Trainee'
  ];

  return {
    summary,
    strongSkills: strongSkills.length > 0 ? strongSkills : ['Problem Solving', 'Computer Science Fundamentals'],
    skillsToImprove: skillsToImprove.length > 0 ? skillsToImprove : domain.advancedSkills.slice(0, 3),
    skillGaps: skillGaps.length > 0 ? skillGaps : ['Cloud Architecture (AWS)', 'CI/CD Pipelines'],
    requiredTechnologies: [...domain.coreSkills, ...domain.advancedSkills.slice(0, 3)],
    careerRoadmap: domain.roadmap,
    recommendedProjects: domain.projects,
    certifications: domain.certifications,
    resumeGuidance,
    interviewPreparation: domain.interviewPrep,
    suggestedRoles,
    disclaimer: 'These recommendations are generated to accelerate your professional growth. Hiring outcomes depend on rigorous continuous practice and portfolio execution.'
  };
};

module.exports = {
  generateCareerAdvice,
  CAREER_DOMAIN_KNOWLEDGE,
};

