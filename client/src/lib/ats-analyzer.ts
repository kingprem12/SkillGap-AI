export interface ATSAnalysisResult {
  score: number;
  missingKeywords: string[];
  presentKeywords: string[];
  formattingIssues: { issue: string; impact: 'high' | 'medium' | 'low' }[];
  sectionChecks: { section: string; found: boolean }[];
  recommendations: {
    keywords: string[];
    sections: string[];
    formatting: string[];
  };
  keywordDensity: {
    before: { word: string; count: number }[];
    after: { word: string; count: number }[];
  };
  optimizedBullets: { original: string; optimized: string }[];
}

const roleKeywords: Record<string, string[]> = {
  'frontend-developer': ['React', 'TypeScript', 'Responsive Design', 'CSS', 'HTML', 'Accessibility', 'Redux', 'Webpack', 'Jest', 'UI/UX'],
  'backend-developer': ['Node.js', 'API', 'SQL', 'PostgreSQL', 'Docker', 'Microservices', 'AWS', 'Security', 'Redis', 'Python'],
  'data-analyst': ['SQL', 'Python', 'Tableau', 'Data Visualization', 'Statistics', 'Excel', 'Pandas', 'Dashboard', 'Reporting', 'A/B Testing'],
  'fullstack-developer': ['React', 'Node.js', 'API', 'TypeScript', 'Database', 'Docker', 'Git', 'CI/CD', 'AWS', 'System Design'],
  'devops-engineer': ['Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Terraform', 'Linux', 'Jenkins', 'Monitoring', 'Ansible', 'Bash'],
  'ml-engineer': ['Python', 'Machine Learning', 'TensorFlow', 'PyTorch', 'Data Pipeline', 'Deep Learning', 'NLP', 'Model Deployment', 'AWS', 'Scikit-learn']
};

export function analyzeATS(resumeText: string, targetRole: string): ATSAnalysisResult {
  const normalizedText = resumeText.toLowerCase();
  
  // Section checks
  const sections = [
    { name: 'Experience', keywords: ['experience', 'work history', 'employment'] },
    { name: 'Education', keywords: ['education', 'university', 'degree', 'college'] },
    { name: 'Skills', keywords: ['skills', 'technologies', 'tools'] },
    { name: 'Summary', keywords: ['summary', 'profile', 'objective'] }
  ];

  const sectionChecks = sections.map(sec => ({
    section: sec.name,
    found: sec.keywords.some(kw => normalizedText.includes(kw))
  }));

  // Keyword analysis
  const targetKeywords = roleKeywords[targetRole] || roleKeywords['frontend-developer'];
  const presentKeywords: string[] = [];
  const missingKeywords: string[] = [];
  
  targetKeywords.forEach(kw => {
    if (normalizedText.includes(kw.toLowerCase())) {
      presentKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  });

  // Calculate score based on findings
  let score = 100;
  
  // Deduct for missing sections (10 points each)
  const missingSectionsCount = sectionChecks.filter(s => !s.found).length;
  score -= missingSectionsCount * 10;
  
  // Deduct for missing keywords (up to 30 points)
  const keywordPenalty = Math.min(30, Math.floor((missingKeywords.length / targetKeywords.length) * 30));
  score -= keywordPenalty;

  // Mock formatting issues based on text length and some randomness
  const formattingIssues: { issue: string; impact: 'high' | 'medium' | 'low' }[] = [];
  if (normalizedText.length < 1000) {
    formattingIssues.push({ issue: 'Resume is too short, potentially lacking detail.', impact: 'medium' });
  }
  // Random simulated issues for the mockup
  if (Math.random() > 0.5) {
    formattingIssues.push({ issue: 'Complex formatting (tables/columns) detected which may confuse ATS parsers.', impact: 'high' });
    score -= 15;
  }
  if (Math.random() > 0.7) {
    formattingIssues.push({ issue: 'Non-standard fonts may not render correctly in all ATS systems.', impact: 'low' });
    score -= 5;
  }

  score = Math.max(0, Math.round(score));

  // Keyword density mock
  const densityBefore = presentKeywords.map(kw => ({
    word: kw,
    count: Math.floor(Math.random() * 3) + 1
  }));
  
  const densityAfter = [
    ...densityBefore.map(d => ({ word: d.word, count: d.count + 2 })),
    ...missingKeywords.slice(0, 3).map(kw => ({ word: kw, count: 2 }))
  ].sort((a, b) => b.count - a.count);

  // Mock optimized bullets
  const optimizedBullets = [
    {
      original: "Worked on frontend application using React",
      optimized: "Developed and maintained responsive frontend architecture using React and TypeScript, improving page load speed by 25%"
    },
    {
      original: "Fixed bugs and made API calls",
      optimized: "Engineered robust REST API integrations and resolved critical system defects, reducing application downtime"
    },
    {
      original: "Managed team tasks and timeline",
      optimized: "Led agile development sprints for a team of 5, ensuring 100% on-time delivery of product milestones"
    }
  ];

  return {
    score,
    presentKeywords,
    missingKeywords,
    formattingIssues,
    sectionChecks,
    recommendations: {
      keywords: missingKeywords.slice(0, 5),
      sections: sectionChecks.filter(s => !s.found).map(s => s.section),
      formatting: formattingIssues.map(f => f.issue)
    },
    keywordDensity: {
      before: densityBefore,
      after: densityAfter
    },
    optimizedBullets
  };
}