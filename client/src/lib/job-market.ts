export interface MarketInsights {
  activePostings: number;
  trendData: { month: string; postings: number }[];
  salary: {
    p25: number;
    p50: number;
    p75: number;
  };
  topCompanies: { name: string; count: number }[];
  remotePercentage: number;
  topCities: { name: string; count: number }[];
  skillDemand: { name: string; frequency: number }[];
  outlook: 'Growing' | 'Stable' | 'Declining';
}

const mockMarketData: Record<string, MarketInsights> = {
  'frontend-developer': {
    activePostings: 14500,
    trendData: [
      { month: 'Oct', postings: 12000 },
      { month: 'Nov', postings: 12500 },
      { month: 'Dec', postings: 11800 },
      { month: 'Jan', postings: 13200 },
      { month: 'Feb', postings: 14100 },
      { month: 'Mar', postings: 14500 },
    ],
    salary: { p25: 75000, p50: 95000, p75: 125000 },
    topCompanies: [
      { name: 'TechCorp', count: 120 },
      { name: 'Innovate LLC', count: 95 },
      { name: 'FinTech Solutions', count: 80 },
      { name: 'E-Shop Global', count: 65 },
      { name: 'HealthApp', count: 50 },
    ],
    remotePercentage: 65,
    topCities: [
      { name: 'San Francisco, CA', count: 2100 },
      { name: 'New York, NY', count: 1800 },
      { name: 'Austin, TX', count: 1200 },
      { name: 'Seattle, WA', count: 950 },
      { name: 'Remote', count: 8450 },
    ],
    skillDemand: [
      { name: 'React', frequency: 85 },
      { name: 'TypeScript', frequency: 78 },
      { name: 'CSS/Tailwind', frequency: 70 },
      { name: 'Next.js', frequency: 65 },
      { name: 'Node.js', frequency: 45 },
    ],
    outlook: 'Growing'
  },
  'backend-developer': {
    activePostings: 16200,
    trendData: [
      { month: 'Oct', postings: 14000 },
      { month: 'Nov', postings: 14200 },
      { month: 'Dec', postings: 13900 },
      { month: 'Jan', postings: 15100 },
      { month: 'Feb', postings: 15800 },
      { month: 'Mar', postings: 16200 },
    ],
    salary: { p25: 85000, p50: 110000, p75: 145000 },
    topCompanies: [
      { name: 'CloudNet', count: 150 },
      { name: 'FinTech Solutions', count: 110 },
      { name: 'DataSys', count: 90 },
      { name: 'TechCorp', count: 85 },
      { name: 'SecurePay', count: 70 },
    ],
    remotePercentage: 55,
    topCities: [
      { name: 'San Francisco, CA', count: 2400 },
      { name: 'New York, NY', count: 2100 },
      { name: 'Seattle, WA', count: 1500 },
      { name: 'Austin, TX', count: 1100 },
      { name: 'Remote', count: 8910 },
    ],
    skillDemand: [
      { name: 'Node.js', frequency: 82 },
      { name: 'Python', frequency: 75 },
      { name: 'PostgreSQL', frequency: 70 },
      { name: 'AWS', frequency: 68 },
      { name: 'Docker', frequency: 60 },
    ],
    outlook: 'Growing'
  },
  'data-analyst': {
    activePostings: 11800,
    trendData: [
      { month: 'Oct', postings: 10500 },
      { month: 'Nov', postings: 10800 },
      { month: 'Dec', postings: 10200 },
      { month: 'Jan', postings: 11100 },
      { month: 'Feb', postings: 11500 },
      { month: 'Mar', postings: 11800 },
    ],
    salary: { p25: 65000, p50: 82000, p75: 105000 },
    topCompanies: [
      { name: 'DataSys', count: 140 },
      { name: 'FinTech Solutions', count: 105 },
      { name: 'HealthApp', count: 85 },
      { name: 'E-Shop Global', count: 75 },
      { name: 'MarketingPro', count: 60 },
    ],
    remotePercentage: 45,
    topCities: [
      { name: 'New York, NY', count: 1900 },
      { name: 'San Francisco, CA', count: 1600 },
      { name: 'Chicago, IL', count: 1200 },
      { name: 'Boston, MA', count: 900 },
      { name: 'Remote', count: 5310 },
    ],
    skillDemand: [
      { name: 'SQL', frequency: 90 },
      { name: 'Python', frequency: 85 },
      { name: 'Excel', frequency: 80 },
      { name: 'Tableau', frequency: 75 },
      { name: 'Power BI', frequency: 65 },
    ],
    outlook: 'Stable'
  },
  'fullstack-developer': {
    activePostings: 18500,
    trendData: [
      { month: 'Oct', postings: 16000 },
      { month: 'Nov', postings: 16500 },
      { month: 'Dec', postings: 15800 },
      { month: 'Jan', postings: 17200 },
      { month: 'Feb', postings: 18100 },
      { month: 'Mar', postings: 18500 },
    ],
    salary: { p25: 85000, p50: 115000, p75: 150000 },
    topCompanies: [
      { name: 'TechCorp', count: 180 },
      { name: 'Innovate LLC', count: 130 },
      { name: 'CloudNet', count: 110 },
      { name: 'StartupXYZ', count: 95 },
      { name: 'E-Shop Global', count: 80 },
    ],
    remotePercentage: 60,
    topCities: [
      { name: 'San Francisco, CA', count: 2800 },
      { name: 'New York, NY', count: 2200 },
      { name: 'Austin, TX', count: 1600 },
      { name: 'Seattle, WA', count: 1400 },
      { name: 'Remote', count: 11100 },
    ],
    skillDemand: [
      { name: 'JavaScript/TypeScript', frequency: 88 },
      { name: 'React', frequency: 82 },
      { name: 'Node.js', frequency: 78 },
      { name: 'SQL/NoSQL', frequency: 75 },
      { name: 'AWS/Azure', frequency: 65 },
    ],
    outlook: 'Growing'
  },
  'devops-engineer': {
    activePostings: 12400,
    trendData: [
      { month: 'Oct', postings: 11000 },
      { month: 'Nov', postings: 11200 },
      { month: 'Dec', postings: 10900 },
      { month: 'Jan', postings: 11800 },
      { month: 'Feb', postings: 12100 },
      { month: 'Mar', postings: 12400 },
    ],
    salary: { p25: 95000, p50: 125000, p75: 160000 },
    topCompanies: [
      { name: 'CloudNet', count: 160 },
      { name: 'TechCorp', count: 120 },
      { name: 'SecurePay', count: 95 },
      { name: 'DataSys', count: 80 },
      { name: 'StreamFlix', count: 65 },
    ],
    remotePercentage: 70,
    topCities: [
      { name: 'San Francisco, CA', count: 1900 },
      { name: 'Seattle, WA', count: 1600 },
      { name: 'New York, NY', count: 1400 },
      { name: 'Austin, TX', count: 900 },
      { name: 'Remote', count: 8680 },
    ],
    skillDemand: [
      { name: 'AWS/GCP', frequency: 85 },
      { name: 'Docker/K8s', frequency: 82 },
      { name: 'CI/CD', frequency: 78 },
      { name: 'Terraform', frequency: 75 },
      { name: 'Linux/Bash', frequency: 70 },
    ],
    outlook: 'Growing'
  },
  'ml-engineer': {
    activePostings: 9800,
    trendData: [
      { month: 'Oct', postings: 7500 },
      { month: 'Nov', postings: 8100 },
      { month: 'Dec', postings: 7900 },
      { month: 'Jan', postings: 8800 },
      { month: 'Feb', postings: 9400 },
      { month: 'Mar', postings: 9800 },
    ],
    salary: { p25: 110000, p50: 145000, p75: 185000 },
    topCompanies: [
      { name: 'TechCorp', count: 140 },
      { name: 'AI Innovators', count: 115 },
      { name: 'DataSys', count: 90 },
      { name: 'FinTech Solutions', count: 75 },
      { name: 'HealthApp', count: 60 },
    ],
    remotePercentage: 50,
    topCities: [
      { name: 'San Francisco, CA', count: 2100 },
      { name: 'New York, NY', count: 1400 },
      { name: 'Seattle, WA', count: 1200 },
      { name: 'Boston, MA', count: 800 },
      { name: 'Remote', count: 4900 },
    ],
    skillDemand: [
      { name: 'Python', frequency: 92 },
      { name: 'PyTorch/TensorFlow', frequency: 85 },
      { name: 'Machine Learning', frequency: 80 },
      { name: 'Data Processing', frequency: 75 },
      { name: 'MLOps', frequency: 65 },
    ],
    outlook: 'Growing'
  }
};

export async function fetchMarketInsights(roleId: string): Promise<MarketInsights> {
  // In a real application, this would fetch from Adzuna API or scrape LinkedIn/Indeed
  // For the mockup, we simulate an API delay and return realistic data
  await new Promise(resolve => setTimeout(resolve, 800));
  
  return mockMarketData[roleId] || mockMarketData['frontend-developer'];
}