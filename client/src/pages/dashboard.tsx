// Dashboard imports
import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Upload, FileText, Target, TrendingUp, BookOpen, 
  CheckCircle2, XCircle, ChevronRight, LogOut, User, Clock,
  Zap, AlertCircle, Type, MonitorPlay, PlayCircle, ExternalLink, Briefcase, CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth-context';
import { analyzeResume, jobRoles, type AnalysisResult } from '@/lib/skill-analyzer';
import { analyzeATS, type ATSAnalysisResult } from '@/lib/ats-analyzer';
import { fetchMarketInsights, type MarketInsights } from '@/lib/job-market';
import { importLinkedInProfile, profileToResumeText, type LinkedInProfile } from '@/lib/linkedin-import';
import PDFUpload from '@/components/pdf-upload';
import InterviewPrep from '@/components/interview-prep';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { Award, DollarSign, MapPin, Building, Globe, TrendingDown, Minus, Linkedin } from 'lucide-react';

const getResourceIcon = (type: string) => {
  switch (type) {
    case 'course': return <MonitorPlay className="w-4 h-4" />;
    case 'video': return <PlayCircle className="w-4 h-4" />;
    case 'docs': return <FileText className="w-4 h-4" />;
    default: return <ExternalLink className="w-4 h-4" />;
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'critical': return 'bg-red-500/10 text-red-500 border-red-500/20';
    case 'important': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'nice-to-have': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

const sampleResume = `John Doe
Software Developer | john.doe@email.com

EXPERIENCE
Senior Frontend Developer at TechCorp (2021-Present)
- Built and maintained React applications with TypeScript
- Implemented responsive designs using CSS/SCSS and Tailwind
- Collaborated on REST API integrations

Full Stack Developer at StartupXYZ (2019-2021)
- Developed features using JavaScript and Node.js
- Managed PostgreSQL databases with SQL queries
- Used Git for version control and collaboration

SKILLS
JavaScript, TypeScript, React, HTML5, CSS, Node.js, Git, REST APIs

EDUCATION
BS Computer Science, State University (2019)`;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [resumeText, setResumeText] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [atsAnalysis, setAtsAnalysis] = useState<ATSAnalysisResult | null>(null);
  const [marketInsights, setMarketInsights] = useState<MarketInsights | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [step, setStep] = useState<'input' | 'results'>('input');
  const [inputMode, setInputMode] = useState<'upload' | 'paste' | 'linkedin'>('upload');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [linkedinError, setLinkedinError] = useState<string | null>(null);

  const [roadmapProgress, setRoadmapProgress] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('roadmapProgress');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleWeekProgress = (week: number) => {
    const newProgress = {
      ...roadmapProgress,
      [week]: !roadmapProgress[week]
    };
    setRoadmapProgress(newProgress);
    localStorage.setItem('roadmapProgress', JSON.stringify(newProgress));
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !selectedRole) return;
    
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const result = analyzeResume(resumeText, selectedRole);
    const atsResult = analyzeATS(resumeText, selectedRole);
    const marketResult = await fetchMarketInsights(selectedRole);
    
    setAnalysis(result);
    setAtsAnalysis(atsResult);
    setMarketInsights(marketResult);
    setIsAnalyzing(false);
    setStep('results');
  };

  const handleLogout = () => {
    logout();
    setLocation('/');
  };

  const handleUseSample = () => {
    setResumeText(sampleResume);
  };

  const resetAnalysis = () => {
    setStep('input');
    setAnalysis(null);
    setAtsAnalysis(null);
    setMarketInsights(null);
  };

  const matchData = analysis ? [
    { name: 'Match', value: analysis.matchPercentage, fill: 'hsl(250, 85%, 65%)' }
  ] : [];

  const skillDistribution = analysis ? [
    { name: 'Detected', value: analysis.detectedSkills.length, fill: 'hsl(172, 66%, 50%)' },
    { name: 'Missing', value: analysis.missingSkills.length, fill: 'hsl(0, 84%, 60%)' },
  ] : [];

  const radarData = analysis ? [
    ...analysis.detectedSkills.map(s => ({
      skill: s.name,
      current: s.level,
      target: roleRequirements[selectedRole]?.required.find(r => r.name === s.name)?.level || roleRequirements[selectedRole]?.nice.find(r => r.name === s.name)?.level || 100,
      fullMark: 100,
    })),
    ...analysis.missingSkills.map(s => ({
      skill: s.name,
      current: 0,
      target: s.level,
      fullMark: 100,
    }))
  ].slice(0, 6) : []; // Limit to 6 for better radar chart visibility

  const getSkillColor = (level: number, target: number) => {
    const percentage = (level / target) * 100;
    if (percentage >= 70) return 'bg-green-500';
    if (percentage >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getSkillTextColor = (level: number, target: number) => {
    const percentage = (level / target) * 100;
    if (percentage >= 70) return 'text-green-500';
    if (percentage >= 40) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 glass border-b border-border/30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer" data-testid="link-home">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-xl">SkillGap AI</span>
            </div>
          </Link>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/50">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm" data-testid="text-username">{user?.name || 'User'}</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={handleLogout}
              data-testid="button-logout"
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          {step === 'input' ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="text-center mb-10">
                <h1 className="font-display text-4xl font-bold mb-3">
                  Analyze Your <span className="text-gradient">Skill Gap</span>
                </h1>
                <p className="text-muted-foreground max-w-xl mx-auto">
                  Paste your resume below, select your target role, and get personalized insights
                </p>
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                <Card className="glass-strong border-border/30">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="font-display flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        Your Resume
                      </CardTitle>
                      <div className="flex items-center gap-1 p-1 rounded-lg bg-secondary/50">
                        <button
                          onClick={() => setInputMode('upload')}
                          data-testid="button-mode-upload"
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                            inputMode === 'upload' 
                              ? 'bg-primary text-white' 
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Upload
                        </button>
                        <button
                          onClick={() => setInputMode('paste')}
                          data-testid="button-mode-paste"
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                            inputMode === 'paste' 
                              ? 'bg-primary text-white' 
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <Type className="w-3.5 h-3.5" />
                          Paste
                        </button>
                        <button
                          onClick={() => setInputMode('linkedin')}
                          data-testid="button-mode-linkedin"
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                            inputMode === 'linkedin' 
                              ? 'bg-primary text-white' 
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <Linkedin className="w-3.5 h-3.5" />
                          LinkedIn
                        </button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {inputMode === 'upload' ? (
                      <div className="space-y-4">
                        <PDFUpload onTextExtracted={(text) => setResumeText(text)} />
                        {resumeText && (
                          <div className="p-4 rounded-xl bg-secondary/30 border border-border/50">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-accent flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4" />
                                Text Extracted
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {resumeText.length} characters
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-3">
                              {resumeText.substring(0, 200)}...
                            </p>
                          </div>
                        )}
                        <div className="flex justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleUseSample}
                            data-testid="button-sample-upload"
                            className="text-muted-foreground text-xs"
                          >
                            Or use sample resume
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Textarea
                          data-testid="textarea-resume"
                          placeholder="Paste your resume text here..."
                          value={resumeText}
                          onChange={(e) => setResumeText(e.target.value)}
                          className="min-h-[300px] bg-secondary/30 border-border/50 resize-none"
                        />
                        <div className="flex items-center justify-between mt-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleUseSample}
                            data-testid="button-sample"
                            className="text-muted-foreground"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Use Sample Resume
                          </Button>
                          <span className="text-xs text-muted-foreground">
                            {resumeText.length} characters
                          </span>
                        </div>
                      </>
                    )}
                    {inputMode === 'linkedin' && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">LinkedIn Profile URL</label>
                          <div className="flex gap-2">
                            <Input 
                              placeholder="https://linkedin.com/in/username" 
                              value={linkedinUrl}
                              onChange={(e) => setLinkedinUrl(e.target.value)}
                              className="bg-secondary/30"
                            />
                            <Button 
                              onClick={async () => {
                                if (!linkedinUrl) {
                                  setLinkedinError('Please enter a URL');
                                  return;
                                }
                                setIsImporting(true);
                                setLinkedinError(null);
                                try {
                                  const profile = await importLinkedInProfile(linkedinUrl);
                                  const text = profileToResumeText(profile);
                                  setResumeText(text);
                                } catch (err: any) {
                                  setLinkedinError(err.message);
                                } finally {
                                  setIsImporting(false);
                                }
                              }}
                              disabled={isImporting || !linkedinUrl}
                            >
                              {isImporting ? <span className="animate-spin mr-2">⟳</span> : <Linkedin className="w-4 h-4 mr-2" />}
                              Import
                            </Button>
                          </div>
                          {linkedinError && (
                            <p className="text-sm text-destructive mt-2 flex items-center gap-1.5">
                              <AlertCircle className="w-4 h-4" /> {linkedinError}
                            </p>
                          )}
                        </div>

                        {resumeText && !isImporting && !linkedinError && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 rounded-xl bg-accent/5 border border-accent/20 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-accent flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4" />
                                Profile Imported Successfully
                              </span>
                              <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">
                                Ready for Analysis
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-3">
                              {resumeText.substring(0, 200)}...
                            </p>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => {
                                setResumeText('');
                                setLinkedinUrl('');
                              }}
                              className="w-full text-xs"
                            >
                              Clear and try another profile
                            </Button>
                          </motion.div>
                        )}

                        <div className="p-4 rounded-lg bg-secondary/30 text-xs text-muted-foreground space-y-2">
                          <p className="font-medium text-foreground flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5" /> Privacy Note
                          </p>
                          <p>Your LinkedIn data is only used for this analysis session and is not stored permanently on our servers.</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="space-y-6">
                  <Card className="glass-strong border-border/30">
                    <CardHeader>
                      <CardTitle className="font-display flex items-center gap-2">
                        <Target className="w-5 h-5 text-accent" />
                        Target Role
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3">
                        {jobRoles.map(role => (
                          <button
                            key={role.id}
                            data-testid={`button-role-${role.id}`}
                            onClick={() => setSelectedRole(role.id)}
                            className={`p-4 rounded-xl text-left transition-all ${
                              selectedRole === role.id
                                ? 'bg-primary/20 border-2 border-primary'
                                : 'bg-secondary/30 border-2 border-transparent hover:bg-secondary/50'
                            }`}
                          >
                            <span className="text-2xl mb-2 block">{role.icon}</span>
                            <span className="font-medium text-sm">{role.name}</span>
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Button
                    onClick={handleAnalyze}
                    disabled={!resumeText.trim() || !selectedRole || isAnalyzing}
                    data-testid="button-analyze"
                    className="w-full h-14 gradient-primary hover:opacity-90 transition-opacity text-lg font-medium"
                  >
                    {isAnalyzing ? (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Analyzing...
                      </div>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 mr-2" />
                        Analyze My Skills
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="font-display text-3xl font-bold mb-2">
                    Your Skill Analysis
                  </h1>
                  <p className="text-muted-foreground">
                    Target: {jobRoles.find(r => r.id === selectedRole)?.name}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={resetAnalysis}
                  data-testid="button-new-analysis"
                >
                  New Analysis
                </Button>
              </div>

              <div className="grid lg:grid-cols-3 gap-6 mb-8">
                <Card className="glass-strong border-border/30 col-span-1 lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="font-display">Skill Match Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                          <PolarGrid stroke="hsl(var(--border))" />
                          <PolarAngleAxis dataKey="skill" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                          <Radar
                            name="Target Role"
                            dataKey="target"
                            stroke="hsl(var(--primary))"
                            fill="hsl(var(--primary))"
                            fillOpacity={0.1}
                          />
                          <Radar
                            name="Your Skills"
                            dataKey="current"
                            stroke="hsl(var(--accent))"
                            fill="hsl(var(--accent))"
                            fillOpacity={0.5}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-strong border-border/30 col-span-1">
                  <CardContent className="pt-6 h-full flex flex-col justify-center">
                    <div className="h-48 relative mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart
                          cx="50%"
                          cy="50%"
                          innerRadius="70%"
                          outerRadius="100%"
                          data={matchData}
                          startAngle={90}
                          endAngle={-270}
                        >
                          <RadialBar
                            background={{ fill: 'hsl(217, 33%, 17%)' }}
                            dataKey="value"
                            cornerRadius={10}
                          />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-4xl font-bold text-gradient" data-testid="text-match-percentage">
                          {analysis?.matchPercentage}%
                        </span>
                        <span className="text-sm text-muted-foreground">Match</span>
                      </div>
                    </div>
                    <div className="text-center">
                      <h3 className="font-display font-semibold">Overall Match</h3>
                      <p className="text-sm text-muted-foreground">
                        {analysis && analysis.matchPercentage >= 80 
                          ? 'Excellent match! You\'re well qualified.'
                          : analysis && analysis.matchPercentage >= 60
                          ? 'Good foundation with room to grow.'
                          : 'Focus on key skills to improve your match.'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid lg:grid-cols-3 gap-6 mb-8">
                <Card className="glass-strong border-border/30">
                  <CardHeader>
                    <CardTitle className="font-display flex items-center gap-2 text-green-500">
                      <TrendingUp className="w-5 h-5" />
                      Your Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysis?.detectedSkills.filter(s => (s.level / (roleRequirements[selectedRole]?.required.find(r => r.name === s.name)?.level || 100)) * 100 >= 70).map(skill => (
                        <div key={skill.name} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{skill.name}</span>
                            <span className="text-green-500">{skill.level}%</span>
                          </div>
                          <Progress value={skill.level} className="h-2 bg-secondary [&>div]:bg-green-500" />
                        </div>
                      ))}
                      {analysis?.detectedSkills.filter(s => (s.level / (roleRequirements[selectedRole]?.required.find(r => r.name === s.name)?.level || 100)) * 100 >= 70).length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">No significant strengths identified yet.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-strong border-border/30">
                  <CardHeader>
                    <CardTitle className="font-display flex items-center gap-2 text-yellow-500">
                      <BookOpen className="w-5 h-5" />
                      Skills to Improve
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysis?.detectedSkills.filter(s => {
                        const pct = (s.level / (roleRequirements[selectedRole]?.required.find(r => r.name === s.name)?.level || 100)) * 100;
                        return pct >= 40 && pct < 70;
                      }).map(skill => (
                        <div key={skill.name} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{skill.name}</span>
                            <span className="text-yellow-500">{skill.level}%</span>
                          </div>
                          <Progress value={skill.level} className="h-2 bg-secondary [&>div]:bg-yellow-500" />
                        </div>
                      ))}
                      {analysis?.detectedSkills.filter(s => {
                        const pct = (s.level / (roleRequirements[selectedRole]?.required.find(r => r.name === s.name)?.level || 100)) * 100;
                        return pct >= 40 && pct < 70;
                      }).length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">No partial skills identified.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-strong border-border/30">
                  <CardHeader>
                    <CardTitle className="font-display flex items-center gap-2 text-red-500">
                      <AlertCircle className="w-5 h-5" />
                      Critical Gaps
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysis?.missingSkills.map(skill => (
                        <div key={skill.name} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{skill.name}</span>
                            <span className="text-muted-foreground">Target: {skill.level}%</span>
                          </div>
                          <Progress value={0} className="h-2 bg-secondary [&>div]:bg-red-500" />
                          <p className="text-xs text-red-400 mt-1">Est. time: ~{Math.ceil(skill.level / 20)} weeks</p>
                        </div>
                      ))}
                      {analysis?.missingSkills.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">No critical gaps! You have all required skills.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="glass-strong p-1 flex overflow-x-auto whitespace-nowrap scrollbar-hide">
                  <TabsTrigger value="overview" data-testid="tab-overview" className="shrink-0">Overview</TabsTrigger>
                  <TabsTrigger value="market" data-testid="tab-market" className="shrink-0">Market Insights</TabsTrigger>
                  <TabsTrigger value="interview" data-testid="tab-interview" className="shrink-0">Interview Prep</TabsTrigger>
                  <TabsTrigger value="ats" data-testid="tab-ats" className="shrink-0">ATS Analysis</TabsTrigger>
                  <TabsTrigger value="skills" data-testid="tab-skills" className="shrink-0">Skills Breakdown</TabsTrigger>
                  <TabsTrigger value="missing" data-testid="tab-missing" className="shrink-0">Missing Skills</TabsTrigger>
                  <TabsTrigger value="roadmap" data-testid="tab-roadmap" className="shrink-0">Learning Roadmap</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                  <div className="grid lg:grid-cols-3 gap-6 mb-8">
                    <Card className="glass-strong border-border/30 col-span-1 lg:col-span-2">
                      <CardHeader>
                        <CardTitle className="font-display">Skill Match Analysis</CardTitle>
                      </CardHeader>
                      <CardContent className="pt-6">
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                              <PolarGrid stroke="hsl(var(--border))" />
                              <PolarAngleAxis dataKey="skill" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                              <Radar
                                name="Target Role"
                                dataKey="target"
                                stroke="hsl(var(--primary))"
                                fill="hsl(var(--primary))"
                                fillOpacity={0.1}
                              />
                              <Radar
                                name="Your Skills"
                                dataKey="current"
                                stroke="hsl(var(--accent))"
                                fill="hsl(var(--accent))"
                                fillOpacity={0.5}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="glass-strong border-border/30 col-span-1">
                      <CardContent className="pt-6 h-full flex flex-col justify-center">
                        <div className="h-48 relative mb-4">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadialBarChart
                              cx="50%"
                              cy="50%"
                              innerRadius="70%"
                              outerRadius="100%"
                              data={matchData}
                              startAngle={90}
                              endAngle={-270}
                            >
                              <RadialBar
                                background={{ fill: 'hsl(217, 33%, 17%)' }}
                                dataKey="value"
                                cornerRadius={10}
                              />
                            </RadialBarChart>
                          </ResponsiveContainer>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="font-display text-4xl font-bold text-gradient" data-testid="text-match-percentage">
                              {analysis?.matchPercentage}%
                            </span>
                            <span className="text-sm text-muted-foreground">Match</span>
                          </div>
                        </div>
                        <div className="text-center">
                          <h3 className="font-display font-semibold">Overall Match</h3>
                          <p className="text-sm text-muted-foreground">
                            {analysis && analysis.matchPercentage >= 80 
                              ? 'Excellent match! You\'re well qualified.'
                              : analysis && analysis.matchPercentage >= 60
                              ? 'Good foundation with room to grow.'
                              : 'Focus on key skills to improve your match.'}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-6 mb-8">
                    <Card className="glass-strong border-border/30">
                      <CardHeader>
                        <CardTitle className="font-display flex items-center gap-2 text-green-500">
                          <TrendingUp className="w-5 h-5" />
                          Your Strengths
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {analysis?.detectedSkills.filter(s => (s.level / (roleRequirements[selectedRole]?.required.find(r => r.name === s.name)?.level || 100)) * 100 >= 70).map(skill => (
                            <div key={skill.name} className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="font-medium">{skill.name}</span>
                                <span className="text-green-500">{skill.level}%</span>
                              </div>
                              <Progress value={skill.level} className="h-2 bg-secondary" indicatorClassName="bg-green-500" />
                            </div>
                          ))}
                          {analysis?.detectedSkills.filter(s => (s.level / (roleRequirements[selectedRole]?.required.find(r => r.name === s.name)?.level || 100)) * 100 >= 70).length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-4">No significant strengths identified yet.</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="glass-strong border-border/30">
                      <CardHeader>
                        <CardTitle className="font-display flex items-center gap-2 text-yellow-500">
                          <BookOpen className="w-5 h-5" />
                          Skills to Improve
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {analysis?.detectedSkills.filter(s => {
                            const pct = (s.level / (roleRequirements[selectedRole]?.required.find(r => r.name === s.name)?.level || 100)) * 100;
                            return pct >= 40 && pct < 70;
                          }).map(skill => (
                            <div key={skill.name} className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="font-medium">{skill.name}</span>
                                <span className="text-yellow-500">{skill.level}%</span>
                              </div>
                              <Progress value={skill.level} className="h-2 bg-secondary" indicatorClassName="bg-yellow-500" />
                            </div>
                          ))}
                          {analysis?.detectedSkills.filter(s => {
                            const pct = (s.level / (roleRequirements[selectedRole]?.required.find(r => r.name === s.name)?.level || 100)) * 100;
                            return pct >= 40 && pct < 70;
                          }).length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-4">No partial skills identified.</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="glass-strong border-border/30">
                      <CardHeader>
                        <CardTitle className="font-display flex items-center gap-2 text-red-500">
                          <AlertCircle className="w-5 h-5" />
                          Critical Gaps
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {analysis?.missingSkills.map(skill => (
                            <div key={skill.name} className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="font-medium">{skill.name}</span>
                                <span className="text-muted-foreground">Target: {skill.level}%</span>
                              </div>
                              <Progress value={0} className="h-2 bg-secondary" indicatorClassName="bg-red-500" />
                              <p className="text-xs text-red-400 mt-1">Est. time: ~{Math.ceil(skill.level / 20)} weeks</p>
                            </div>
                          ))}
                          {analysis?.missingSkills.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-4">No critical gaps! You have all required skills.</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="market">
                  {marketInsights && (
                    <div className="space-y-6 mb-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Card className="glass-strong border-border/30">
                          <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 bg-primary/20 rounded-xl text-primary">
                              <Target className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Active Postings</p>
                              <h4 className="text-2xl font-display font-bold">
                                {marketInsights.activePostings.toLocaleString()}
                              </h4>
                            </div>
                          </CardContent>
                        </Card>
                        
                        <Card className="glass-strong border-border/30">
                          <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 bg-green-500/20 rounded-xl text-green-500">
                              <DollarSign className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Median Salary</p>
                              <h4 className="text-2xl font-display font-bold">
                                ${marketInsights.salary.p50.toLocaleString()}
                              </h4>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="glass-strong border-border/30">
                          <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 bg-blue-500/20 rounded-xl text-blue-500">
                              <Globe className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Remote Roles</p>
                              <h4 className="text-2xl font-display font-bold">
                                {marketInsights.remotePercentage}%
                              </h4>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="glass-strong border-border/30">
                          <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 bg-accent/20 rounded-xl text-accent">
                              {marketInsights.outlook === 'Growing' ? <TrendingUp className="w-6 h-6" /> : 
                               marketInsights.outlook === 'Stable' ? <Minus className="w-6 h-6" /> : 
                               <TrendingDown className="w-6 h-6" />}
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Market Outlook</p>
                              <h4 className="text-2xl font-display font-bold">
                                {marketInsights.outlook}
                              </h4>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      <div className="grid lg:grid-cols-3 gap-6">
                        <Card className="glass-strong border-border/30 lg:col-span-2">
                          <CardHeader>
                            <CardTitle className="font-display">Demand Trend (Past 6 Months)</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="h-72">
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={marketInsights.trendData}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                                  <Tooltip 
                                    contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                                    formatter={(value: number) => [value.toLocaleString(), 'Postings']}
                                  />
                                  <Line 
                                    type="monotone" 
                                    dataKey="postings" 
                                    stroke="hsl(var(--primary))" 
                                    strokeWidth={3}
                                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2 }}
                                    activeDot={{ r: 6, fill: 'hsl(var(--accent))', strokeWidth: 0 }}
                                  />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="glass-strong border-border/30">
                          <CardHeader>
                            <CardTitle className="font-display">Salary Range</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-6">
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Entry Level (25th)</span>
                                <span className="font-medium">${marketInsights.salary.p25.toLocaleString()}</span>
                              </div>
                              <Progress value={25} className="h-2 bg-secondary" indicatorClassName="bg-blue-500" />
                            </div>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground font-medium">Median (50th)</span>
                                <span className="font-bold text-green-500">${marketInsights.salary.p50.toLocaleString()}</span>
                              </div>
                              <Progress value={50} className="h-2 bg-secondary" indicatorClassName="bg-green-500" />
                            </div>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Senior (75th)</span>
                                <span className="font-medium">${marketInsights.salary.p75.toLocaleString()}</span>
                              </div>
                              <Progress value={75} className="h-2 bg-secondary" indicatorClassName="bg-purple-500" />
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      <div className="grid lg:grid-cols-2 gap-6">
                        <Card className="glass-strong border-border/30">
                          <CardHeader>
                            <CardTitle className="font-display flex items-center gap-2">
                              <Building className="w-5 h-5 text-accent" />
                              Top Hiring Companies
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              {marketInsights.topCompanies.map((company, i) => (
                                <div key={i} className="flex items-center justify-between">
                                  <span className="font-medium text-sm">{company.name}</span>
                                  <div className="flex items-center gap-3">
                                    <Progress value={(company.count / marketInsights.topCompanies[0].count) * 100} className="w-24 h-1.5 bg-secondary" />
                                    <span className="text-xs text-muted-foreground w-12 text-right">{company.count} jobs</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="glass-strong border-border/30">
                          <CardHeader>
                            <CardTitle className="font-display flex items-center gap-2">
                              <MapPin className="w-5 h-5 text-accent" />
                              Top Locations
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              {marketInsights.topCities.map((city, i) => (
                                <div key={i} className="flex items-center justify-between">
                                  <span className="font-medium text-sm">{city.name}</span>
                                  <div className="flex items-center gap-3">
                                    <Progress value={(city.count / marketInsights.topCities[0].count) * 100} className="w-24 h-1.5 bg-secondary" />
                                    <span className="text-xs text-muted-foreground w-12 text-right">{city.count} jobs</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      <Card className="glass-strong border-border/30">
                        <CardHeader>
                          <CardTitle className="font-display flex items-center gap-2">
                            <Award className="w-5 h-5 text-accent" />
                            Most Demanded Skills
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-64 mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={marketInsights.skillDemand} layout="vertical" margin={{ left: 40, right: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} width={100} />
                                <Tooltip 
                                  contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                                  cursor={{ fill: 'hsl(var(--secondary))' }}
                                />
                                <Bar dataKey="frequency" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]}>
                                  {marketInsights.skillDemand.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={`hsl(var(--primary) / ${0.5 + (index * 0.1)})`} />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="interview">
                  <div className="mb-8">
                    <InterviewPrep 
                      role={selectedRole} 
                      missingSkills={analysis?.missingSkills || []} 
                    />
                  </div>
                </TabsContent>

                <TabsContent value="ats">
                  <div className="grid lg:grid-cols-3 gap-6 mb-8">
                    <Card className="glass-strong border-border/30 col-span-1">
                      <CardContent className="pt-6 h-full flex flex-col justify-center">
                        <div className="h-48 relative mb-4">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadialBarChart
                              cx="50%"
                              cy="50%"
                              innerRadius="70%"
                              outerRadius="100%"
                              data={[{ name: 'Score', value: atsAnalysis?.score || 0, fill: (atsAnalysis?.score || 0) >= 80 ? 'hsl(142, 71%, 45%)' : (atsAnalysis?.score || 0) >= 60 ? 'hsl(48, 96%, 53%)' : 'hsl(0, 84%, 60%)' }]}
                              startAngle={90}
                              endAngle={-270}
                            >
                              <RadialBar
                                background={{ fill: 'hsl(217, 33%, 17%)' }}
                                dataKey="value"
                                cornerRadius={10}
                              />
                            </RadialBarChart>
                          </ResponsiveContainer>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className={`font-display text-5xl font-bold ${(atsAnalysis?.score || 0) >= 80 ? 'text-green-500' : (atsAnalysis?.score || 0) >= 60 ? 'text-yellow-500' : 'text-red-500'}`}>
                              {atsAnalysis?.score}
                            </span>
                            <span className="text-sm text-muted-foreground">ATS Score</span>
                          </div>
                        </div>
                        <div className="text-center space-y-2">
                          <p className="text-sm font-medium">
                            {(atsAnalysis?.score || 0) >= 80 ? 'Great! High chance of passing ATS.' :
                             (atsAnalysis?.score || 0) >= 60 ? 'Needs improvement to pass reliably.' :
                             'High risk of being rejected by ATS.'}
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="glass-strong border-border/30 col-span-1 lg:col-span-2">
                      <CardHeader>
                        <CardTitle className="font-display">Recommendations</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-6">
                          <div>
                            <h4 className="font-medium text-sm text-muted-foreground mb-3 uppercase tracking-wider flex items-center gap-2">
                              <Target className="w-4 h-4 text-primary" /> Keywords to Add
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {atsAnalysis?.recommendations.keywords.map((kw, i) => (
                                <Badge key={i} variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">{kw}</Badge>
                              ))}
                              {atsAnalysis?.recommendations.keywords.length === 0 && (
                                <span className="text-sm text-green-500 flex items-center gap-2"><CheckCircle className="w-4 h-4" /> All key terms present!</span>
                              )}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium text-sm text-muted-foreground mb-3 uppercase tracking-wider flex items-center gap-2">
                              <FileText className="w-4 h-4 text-accent" /> Section Checks
                            </h4>
                            <div className="grid grid-cols-2 gap-3">
                              {atsAnalysis?.sectionChecks.map((sec, i) => (
                                <div key={i} className={`flex items-center gap-2 p-2 rounded-lg text-sm border ${sec.found ? 'bg-green-500/10 border-green-500/20 text-green-600' : 'bg-red-500/10 border-red-500/20 text-red-600'}`}>
                                  {sec.found ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                  {sec.section}
                                </div>
                              ))}
                            </div>
                          </div>

                          {atsAnalysis?.recommendations.formatting.length ? (
                            <div>
                              <h4 className="font-medium text-sm text-muted-foreground mb-3 uppercase tracking-wider flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-yellow-500" /> Formatting Issues
                              </h4>
                              <ul className="space-y-2">
                                {atsAnalysis.recommendations.formatting.map((issue, i) => (
                                  <li key={i} className="flex items-start gap-2 text-sm p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-600">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    {issue}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="grid lg:grid-cols-2 gap-6">
                    <Card className="glass-strong border-border/30">
                      <CardHeader>
                        <CardTitle className="font-display">Keyword Density Impact</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-6">
                          <div>
                            <p className="text-sm text-muted-foreground mb-4">Current Resume</p>
                            <div className="flex flex-wrap gap-2">
                              {atsAnalysis?.keywordDensity.before.map((item, i) => (
                                <span 
                                  key={i} 
                                  className="px-2 py-1 rounded-md text-xs font-medium bg-secondary/50 text-muted-foreground"
                                  style={{ opacity: Math.max(0.5, item.count / 3) }}
                                >
                                  {item.word} ({item.count})
                                </span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-primary mb-4">Optimized Version</p>
                            <div className="flex flex-wrap gap-2">
                              {atsAnalysis?.keywordDensity.after.map((item, i) => (
                                <span 
                                  key={i} 
                                  className="px-2 py-1 rounded-md text-xs font-medium bg-primary/20 text-primary border border-primary/20"
                                  style={{ opacity: Math.max(0.6, item.count / 4) }}
                                >
                                  {item.word} ({item.count})
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="glass-strong border-border/30">
                      <CardHeader>
                        <CardTitle className="font-display flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-accent" />
                          AI-Optimized Bullets
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {atsAnalysis?.optimizedBullets.map((bullet, i) => (
                            <div key={i} className="p-4 rounded-xl bg-secondary/20 border border-border/50 space-y-3">
                              <div>
                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Original</p>
                                <p className="text-sm line-through opacity-70">{bullet.original}</p>
                              </div>
                              <div className="pt-2 border-t border-border/50">
                                <p className="text-[10px] uppercase tracking-wider text-accent mb-1 font-medium">Optimized</p>
                                <p className="text-sm font-medium">{bullet.optimized}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="skills">
                  <Card className="glass-strong border-border/30">
                    <CardHeader>
                      <CardTitle className="font-display flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-accent" />
                        Your Current Skills
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-4">
                        {analysis?.detectedSkills.map((skill, i) => (
                          <motion.div
                            key={skill.name}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="p-4 rounded-xl bg-secondary/30"
                          >
                            <div className="flex justify-between mb-2">
                              <span className="font-medium">{skill.name}</span>
                              <span className={`text-sm ${getSkillTextColor(skill.level, roleRequirements[selectedRole]?.required.find(r => r.name === skill.name)?.level || roleRequirements[selectedRole]?.nice.find(r => r.name === skill.name)?.level || 100)}`}>
                                {skill.level}%
                              </span>
                            </div>
                            <Progress 
                              value={skill.level} 
                              className="h-2 bg-secondary"
                              indicatorClassName={getSkillColor(skill.level, roleRequirements[selectedRole]?.required.find(r => r.name === skill.name)?.level || roleRequirements[selectedRole]?.nice.find(r => r.name === skill.name)?.level || 100)}
                            />
                            <span className="text-xs text-muted-foreground mt-1 block">{skill.category}</span>
                          </motion.div>
                        ))}
                      </div>
                      {analysis?.detectedSkills.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p>No matching skills detected. Try adding more detail to your resume.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="missing">
                  <Card className="glass-strong border-border/30">
                    <CardHeader>
                      <CardTitle className="font-display flex items-center gap-2">
                        <XCircle className="w-5 h-5 text-destructive" />
                        Skills to Develop
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-4">
                        {analysis?.missingSkills.map((skill, i) => (
                          <motion.div
                            key={skill.name}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="p-4 rounded-xl bg-secondary/30 border-l-4 border-destructive/50"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <span className="font-medium">{skill.name}</span>
                              <span className="text-xs px-2 py-1 rounded-full bg-destructive/20 text-destructive">
                                Required
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Target className="w-3 h-3" />
                              <span>Target proficiency: {skill.level}%</span>
                            </div>
                            <span className="text-xs text-muted-foreground mt-1 block">{skill.category}</span>
                          </motion.div>
                        ))}
                      </div>
                      {analysis?.missingSkills.length === 0 && (
                        <div className="text-center py-8 text-accent">
                          <CheckCircle2 className="w-12 h-12 mx-auto mb-3" />
                          <p className="font-medium">Congratulations! You have all required skills.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="roadmap">
                  <Card className="glass-strong border-border/30">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="font-display flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary" />
                        Your 12-Week Learning Roadmap
                      </CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          ~{analysis?.roadmap.reduce((acc, curr) => acc + (curr.estimatedHours || 0), 0)} hours total
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Accordion type="single" collapsible className="w-full space-y-4">
                        {analysis?.roadmap.map((item, i) => (
                          <AccordionItem 
                            value={`week-${item.week}`} 
                            key={item.week}
                            className="bg-secondary/20 border border-border/50 rounded-xl px-4 overflow-hidden"
                          >
                            <AccordionTrigger className="hover:no-underline py-4">
                              <div className="flex items-center gap-4 w-full pr-4">
                                <div className="flex items-center gap-3">
                                  <Checkbox 
                                    checked={roadmapProgress[item.week]} 
                                    onCheckedChange={() => toggleWeekProgress(item.week)}
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-5 h-5 rounded-full data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                                  />
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                    roadmapProgress[item.week] ? 'bg-green-500 text-white' : 'gradient-primary text-white'
                                  }`}>
                                    {item.week}
                                  </div>
                                </div>
                                <div className="flex-1 text-left">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h4 className={`font-display font-semibold text-lg ${roadmapProgress[item.week] ? 'line-through text-muted-foreground' : ''}`}>
                                      {item.title}
                                    </h4>
                                    {item.priority && (
                                      <Badge variant="outline" className={`${getPriorityColor(item.priority)} border text-xs capitalize`}>
                                        {item.priority.replace('-', ' ')}
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {item.estimatedHours}h</span>
                                    <span>{item.skills.join(', ')}</span>
                                  </div>
                                </div>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent className="pb-4 pt-2">
                              <div className="pl-14 space-y-6">
                                <p className="text-sm text-muted-foreground">{item.description}</p>
                                
                                <div className="grid md:grid-cols-2 gap-6">
                                  <div className="space-y-3">
                                    <h5 className="font-medium text-sm flex items-center gap-2">
                                      <BookOpen className="w-4 h-4 text-primary" />
                                      Learning Resources
                                    </h5>
                                    <div className="space-y-2">
                                      {item.resources.map((resource: any, idx: number) => (
                                        <a 
                                          key={idx}
                                          href={resource.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="flex items-start gap-3 p-3 rounded-lg bg-background hover:bg-secondary/50 transition-colors border border-border/50 group"
                                        >
                                          <div className="mt-0.5 text-muted-foreground group-hover:text-primary transition-colors">
                                            {getResourceIcon(resource.type)}
                                          </div>
                                          <div className="flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                              <span className="text-sm font-medium group-hover:text-primary transition-colors line-clamp-1">
                                                {resource.name}
                                              </span>
                                              <Badge variant="secondary" className="text-[10px] uppercase">
                                                {resource.cost}
                                              </Badge>
                                            </div>
                                            <span className="text-xs text-muted-foreground capitalize">{resource.type}</span>
                                          </div>
                                        </a>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="space-y-3">
                                    <h5 className="font-medium text-sm flex items-center gap-2">
                                      <Briefcase className="w-4 h-4 text-accent" />
                                      Weekly Project
                                    </h5>
                                    <div className="p-4 rounded-lg bg-accent/5 border border-accent/20 h-[calc(100%-28px)]">
                                      <h6 className="font-medium text-sm mb-2">{item.project?.name || 'Integration Project'}</h6>
                                      <p className="text-sm text-muted-foreground">
                                        {item.project?.description || 'Build a small application applying the concepts learned this week.'}
                                      </p>
                                      {roadmapProgress[item.week] && (
                                        <div className="mt-4 flex items-center gap-2 text-sm text-green-500 font-medium">
                                          <CheckCircle className="w-4 h-4" />
                                          Completed
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>

                      {analysis?.roadmap.length === 0 && (
                        <div className="text-center py-12 text-accent bg-secondary/20 rounded-xl border border-border/50 mt-4">
                          <CheckCircle2 className="w-12 h-12 mx-auto mb-3" />
                          <p className="font-medium text-lg">You're already well-prepared for this role!</p>
                          <p className="text-sm text-muted-foreground mt-2">Focus on building projects to showcase your skills.</p>
                        </div>
                      )}

                      {analysis?.certifications && analysis.certifications.length > 0 && (
                        <div className="mt-8 pt-8 border-t border-border/50">
                          <h4 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
                            <Award className="w-5 h-5 text-yellow-500" />
                            Recommended Certifications
                          </h4>
                          <div className="grid sm:grid-cols-2 gap-4">
                            {analysis.certifications.map((cert, idx) => (
                              <div key={idx} className="p-4 rounded-xl bg-secondary/30 border border-border/50 flex items-start gap-3">
                                <Award className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                                <div>
                                  <p className="font-medium text-sm">{cert}</p>
                                  <p className="text-xs text-muted-foreground mt-1">Highly valued for {jobRoles.find(r => r.id === selectedRole)?.name} roles</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
