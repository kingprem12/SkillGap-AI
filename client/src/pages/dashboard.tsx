import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Upload, FileText, Target, TrendingUp, BookOpen, 
  CheckCircle2, XCircle, ChevronRight, LogOut, User, Clock,
  Zap, AlertCircle, Type
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth-context';
import { analyzeResume, jobRoles, type AnalysisResult } from '@/lib/skill-analyzer';
import PDFUpload from '@/components/pdf-upload';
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
} from 'recharts';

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
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [step, setStep] = useState<'input' | 'results'>('input');
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !selectedRole) return;
    
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const result = analyzeResume(resumeText, selectedRole);
    setAnalysis(result);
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

              <Tabs defaultValue="roadmap" className="space-y-6">
                <TabsList className="glass-strong p-1">
                  <TabsTrigger value="skills" data-testid="tab-skills">Skills Breakdown</TabsTrigger>
                  <TabsTrigger value="missing" data-testid="tab-missing">Missing Skills</TabsTrigger>
                  <TabsTrigger value="roadmap" data-testid="tab-roadmap">Learning Roadmap</TabsTrigger>
                </TabsList>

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
                    <CardHeader>
                      <CardTitle className="font-display flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary" />
                        Your Learning Roadmap
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="relative">
                        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-accent to-primary/30" />
                        <div className="space-y-6">
                          {analysis?.roadmap.map((item, i) => (
                            <motion.div
                              key={item.week}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.1 }}
                              className="relative pl-16"
                            >
                              <div className="absolute left-3 top-1 w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-sm font-bold">
                                {item.week}
                              </div>
                              <div className="p-5 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors">
                                <div className="flex items-center gap-2 mb-2">
                                  <Clock className="w-4 h-4 text-muted-foreground" />
                                  <span className="text-sm text-muted-foreground">Week {item.week}</span>
                                </div>
                                <h4 className="font-display font-semibold text-lg mb-2">{item.title}</h4>
                                <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                                <div className="flex flex-wrap gap-2 mb-3">
                                  {item.skills.map(skill => (
                                    <span key={skill} className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-medium">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <ChevronRight className="w-3 h-3" />
                                  <span>{item.resources.join(' • ')}</span>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                      {analysis?.roadmap.length === 0 && (
                        <div className="text-center py-8 text-accent">
                          <CheckCircle2 className="w-12 h-12 mx-auto mb-3" />
                          <p className="font-medium">You're already well-prepared for this role!</p>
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
