export interface Skill {
  name: string;
  level: number;
  category: string;
}

export interface AnalysisResult {
  matchPercentage: number;
  detectedSkills: Skill[];
  missingSkills: Skill[];
  strengthAreas: { name: string; description: string }[];
  roadmap: RoadmapItem[];
}

export interface RoadmapItem {
  week: number;
  title: string;
  description: string;
  skills: string[];
  resources: string[];
}

const roleRequirements: Record<string, { required: Skill[], nice: Skill[] }> = {
  'frontend-developer': {
    required: [
      { name: 'JavaScript', level: 85, category: 'Languages' },
      { name: 'React', level: 80, category: 'Frameworks' },
      { name: 'TypeScript', level: 75, category: 'Languages' },
      { name: 'CSS/SCSS', level: 80, category: 'Styling' },
      { name: 'HTML5', level: 85, category: 'Markup' },
      { name: 'Git', level: 70, category: 'Tools' },
      { name: 'Responsive Design', level: 75, category: 'Design' },
      { name: 'REST APIs', level: 70, category: 'APIs' },
    ],
    nice: [
      { name: 'Next.js', level: 65, category: 'Frameworks' },
      { name: 'Testing (Jest/RTL)', level: 60, category: 'Testing' },
      { name: 'GraphQL', level: 55, category: 'APIs' },
      { name: 'Webpack/Vite', level: 60, category: 'Tools' },
    ]
  },
  'backend-developer': {
    required: [
      { name: 'Node.js', level: 85, category: 'Runtime' },
      { name: 'Python', level: 80, category: 'Languages' },
      { name: 'SQL', level: 80, category: 'Databases' },
      { name: 'REST APIs', level: 85, category: 'APIs' },
      { name: 'Git', level: 75, category: 'Tools' },
      { name: 'Docker', level: 70, category: 'DevOps' },
      { name: 'Authentication/Security', level: 75, category: 'Security' },
    ],
    nice: [
      { name: 'PostgreSQL', level: 70, category: 'Databases' },
      { name: 'Redis', level: 60, category: 'Databases' },
      { name: 'Kubernetes', level: 55, category: 'DevOps' },
      { name: 'AWS/GCP', level: 65, category: 'Cloud' },
    ]
  },
  'data-analyst': {
    required: [
      { name: 'Python', level: 80, category: 'Languages' },
      { name: 'SQL', level: 85, category: 'Databases' },
      { name: 'Excel/Sheets', level: 80, category: 'Tools' },
      { name: 'Data Visualization', level: 80, category: 'Visualization' },
      { name: 'Statistics', level: 75, category: 'Mathematics' },
      { name: 'Pandas', level: 75, category: 'Libraries' },
    ],
    nice: [
      { name: 'Tableau/Power BI', level: 70, category: 'Tools' },
      { name: 'Machine Learning', level: 60, category: 'ML' },
      { name: 'R', level: 55, category: 'Languages' },
      { name: 'A/B Testing', level: 65, category: 'Analytics' },
    ]
  },
  'fullstack-developer': {
    required: [
      { name: 'JavaScript', level: 85, category: 'Languages' },
      { name: 'React', level: 80, category: 'Frontend' },
      { name: 'Node.js', level: 80, category: 'Backend' },
      { name: 'TypeScript', level: 75, category: 'Languages' },
      { name: 'SQL', level: 75, category: 'Databases' },
      { name: 'REST APIs', level: 80, category: 'APIs' },
      { name: 'Git', level: 75, category: 'Tools' },
    ],
    nice: [
      { name: 'Docker', level: 65, category: 'DevOps' },
      { name: 'AWS/GCP', level: 60, category: 'Cloud' },
      { name: 'GraphQL', level: 55, category: 'APIs' },
      { name: 'CI/CD', level: 60, category: 'DevOps' },
    ]
  },
  'devops-engineer': {
    required: [
      { name: 'Docker', level: 85, category: 'Containers' },
      { name: 'Kubernetes', level: 80, category: 'Orchestration' },
      { name: 'Linux', level: 85, category: 'Systems' },
      { name: 'CI/CD', level: 80, category: 'Automation' },
      { name: 'AWS/GCP/Azure', level: 80, category: 'Cloud' },
      { name: 'Terraform', level: 75, category: 'IaC' },
      { name: 'Bash/Python', level: 75, category: 'Scripting' },
    ],
    nice: [
      { name: 'Monitoring (Prometheus)', level: 70, category: 'Observability' },
      { name: 'Ansible', level: 65, category: 'Configuration' },
      { name: 'Security Best Practices', level: 70, category: 'Security' },
    ]
  },
  'ml-engineer': {
    required: [
      { name: 'Python', level: 90, category: 'Languages' },
      { name: 'TensorFlow/PyTorch', level: 85, category: 'ML Frameworks' },
      { name: 'Machine Learning', level: 85, category: 'Core' },
      { name: 'Deep Learning', level: 80, category: 'Core' },
      { name: 'Statistics', level: 80, category: 'Mathematics' },
      { name: 'Data Processing', level: 80, category: 'Data' },
    ],
    nice: [
      { name: 'MLOps', level: 70, category: 'Operations' },
      { name: 'NLP', level: 65, category: 'Specialization' },
      { name: 'Computer Vision', level: 65, category: 'Specialization' },
      { name: 'Cloud ML Services', level: 60, category: 'Cloud' },
    ]
  }
};

const skillKeywords: Record<string, string[]> = {
  'JavaScript': ['javascript', 'js', 'es6', 'es2015', 'ecmascript', 'node.js', 'nodejs'],
  'TypeScript': ['typescript', 'ts'],
  'React': ['react', 'reactjs', 'react.js', 'redux', 'react native'],
  'Python': ['python', 'django', 'flask', 'fastapi'],
  'SQL': ['sql', 'mysql', 'postgresql', 'postgres', 'sqlite', 'database'],
  'Node.js': ['node', 'nodejs', 'node.js', 'express', 'expressjs'],
  'Git': ['git', 'github', 'gitlab', 'version control', 'bitbucket'],
  'Docker': ['docker', 'containers', 'containerization'],
  'AWS/GCP/Azure': ['aws', 'amazon web services', 'gcp', 'google cloud', 'azure', 'cloud'],
  'CSS/SCSS': ['css', 'scss', 'sass', 'less', 'styled-components', 'tailwind'],
  'HTML5': ['html', 'html5'],
  'REST APIs': ['rest', 'api', 'restful', 'api development'],
  'Kubernetes': ['kubernetes', 'k8s'],
  'CI/CD': ['ci/cd', 'jenkins', 'github actions', 'circleci', 'continuous integration'],
  'Machine Learning': ['machine learning', 'ml', 'scikit-learn', 'sklearn'],
  'TensorFlow/PyTorch': ['tensorflow', 'pytorch', 'keras'],
  'Data Visualization': ['matplotlib', 'seaborn', 'plotly', 'd3', 'data visualization', 'charts'],
  'Pandas': ['pandas', 'numpy', 'data analysis'],
  'Statistics': ['statistics', 'statistical analysis', 'hypothesis testing'],
  'Excel/Sheets': ['excel', 'spreadsheet', 'google sheets'],
  'Linux': ['linux', 'ubuntu', 'centos', 'unix', 'bash'],
  'Responsive Design': ['responsive', 'mobile-first', 'media queries'],
  'Testing (Jest/RTL)': ['jest', 'testing', 'unit test', 'react testing library', 'cypress'],
  'Next.js': ['next.js', 'nextjs', 'next'],
  'GraphQL': ['graphql', 'apollo'],
  'Terraform': ['terraform', 'infrastructure as code', 'iac'],
  'Deep Learning': ['deep learning', 'neural network', 'cnn', 'rnn', 'lstm'],
  'PostgreSQL': ['postgresql', 'postgres'],
  'Redis': ['redis', 'caching'],
  'Authentication/Security': ['auth', 'authentication', 'oauth', 'jwt', 'security'],
  'Webpack/Vite': ['webpack', 'vite', 'bundler', 'rollup'],
};

export function analyzeResume(resumeText: string, targetRole: string): AnalysisResult {
  const requirements = roleRequirements[targetRole];
  if (!requirements) {
    return {
      matchPercentage: 0,
      detectedSkills: [],
      missingSkills: [],
      strengthAreas: [],
      roadmap: []
    };
  }

  const normalizedText = resumeText.toLowerCase();
  const allRequired = [...requirements.required, ...requirements.nice];
  
  const detectedSkills: Skill[] = [];
  const missingSkills: Skill[] = [];

  allRequired.forEach(skill => {
    const keywords = skillKeywords[skill.name] || [skill.name.toLowerCase()];
    const found = keywords.some(keyword => normalizedText.includes(keyword));
    
    if (found) {
      const experienceBonus = normalizedText.includes('senior') || normalizedText.includes('lead') ? 15 : 
                              normalizedText.includes('years') ? 10 : 0;
      detectedSkills.push({
        ...skill,
        level: Math.min(100, skill.level + Math.floor(Math.random() * 15) - 5 + experienceBonus)
      });
    } else {
      missingSkills.push(skill);
    }
  });

  const requiredCount = requirements.required.length;
  const detectedRequiredCount = detectedSkills.filter(s => 
    requirements.required.some(r => r.name === s.name)
  ).length;
  
  const matchPercentage = Math.round((detectedRequiredCount / requiredCount) * 100);

  const strengthAreas = generateStrengthAreas(detectedSkills);
  const roadmap = generateRoadmap(missingSkills, targetRole);

  return {
    matchPercentage,
    detectedSkills,
    missingSkills,
    strengthAreas,
    roadmap
  };
}

function generateStrengthAreas(detectedSkills: Skill[]): { name: string; description: string }[] {
  const categories = new Map<string, Skill[]>();
  detectedSkills.forEach(skill => {
    const existing = categories.get(skill.category) || [];
    existing.push(skill);
    categories.set(skill.category, existing);
  });

  const strengths: { name: string; description: string }[] = [];
  
  categories.forEach((skills, category) => {
    if (skills.length >= 2) {
      const avgLevel = skills.reduce((sum, s) => sum + s.level, 0) / skills.length;
      if (avgLevel >= 70) {
        strengths.push({
          name: category,
          description: `Strong foundation with ${skills.map(s => s.name).join(', ')}`
        });
      }
    }
  });

  if (detectedSkills.some(s => s.level >= 85)) {
    strengths.push({
      name: 'Expert-Level Skills',
      description: `Advanced proficiency in ${detectedSkills.filter(s => s.level >= 85).map(s => s.name).join(', ')}`
    });
  }

  return strengths.slice(0, 4);
}

function generateRoadmap(missingSkills: Skill[], targetRole: string): RoadmapItem[] {
  const prioritized = [...missingSkills].sort((a, b) => b.level - a.level);
  const roadmap: RoadmapItem[] = [];
  
  const roleContext: Record<string, string> = {
    'frontend-developer': 'building modern web interfaces',
    'backend-developer': 'developing scalable server applications',
    'data-analyst': 'data-driven decision making',
    'fullstack-developer': 'end-to-end application development',
    'devops-engineer': 'infrastructure automation and reliability',
    'ml-engineer': 'machine learning systems'
  };

  for (let i = 0; i < Math.min(prioritized.length, 8); i += 2) {
    const weekSkills = prioritized.slice(i, i + 2);
    const weekNum = Math.floor(i / 2) + 1;
    
    roadmap.push({
      week: weekNum,
      title: `Week ${weekNum}: ${weekSkills.map(s => s.name).join(' & ')}`,
      description: `Focus on ${weekSkills.map(s => s.name.toLowerCase()).join(' and ')} fundamentals for ${roleContext[targetRole] || 'your career goals'}`,
      skills: weekSkills.map(s => s.name),
      resources: weekSkills.map(s => `${s.name} Documentation & Tutorials`),
    });
  }

  if (roadmap.length > 0) {
    roadmap.push({
      week: roadmap.length + 1,
      title: `Week ${roadmap.length + 1}: Project Integration`,
      description: `Build a portfolio project combining your new skills to demonstrate practical application`,
      skills: prioritized.slice(0, 4).map(s => s.name),
      resources: ['GitHub Portfolio', 'Personal Project Documentation'],
    });
  }

  return roadmap;
}

export const jobRoles = [
  { id: 'frontend-developer', name: 'Frontend Developer', icon: '🎨' },
  { id: 'backend-developer', name: 'Backend Developer', icon: '⚙️' },
  { id: 'fullstack-developer', name: 'Full Stack Developer', icon: '🔄' },
  { id: 'data-analyst', name: 'Data Analyst', icon: '📊' },
  { id: 'devops-engineer', name: 'DevOps Engineer', icon: '🚀' },
  { id: 'ml-engineer', name: 'ML Engineer', icon: '🤖' },
];
