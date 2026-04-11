import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, MicOff, Video, VideoOff, Play, Square, 
  CheckCircle2, ChevronRight, History, TrendingUp, AlertCircle, MessageSquare
} from 'lucide-react';
import { 
  type InterviewQuestion, type InterviewSession, 
  generateQuestions, evaluateAnswer, getSessionHistory, saveSession 
} from '@/lib/interview';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

interface InterviewPrepProps {
  role: string;
  missingSkills: { name: string; level: number }[];
}

export default function InterviewPrep({ role, missingSkills }: InterviewPrepProps) {
  const [view, setView] = useState<'overview' | 'session' | 'results'>('overview');
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluations, setEvaluations] = useState<Record<string, any>>({});
  const [history, setHistory] = useState<InterviewSession[]>([]);
  
  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setHistory(getSessionHistory());
    
    // Initialize speech recognition if available
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscript) {
          setTranscript(prev => prev + finalTranscript);
          handleAnswerChange(transcript + finalTranscript);
        }
      };
    }
  }, []);

  const startSession = async () => {
    setIsLoading(true);
    const generated = await generateQuestions(role, missingSkills.map(s => s.name));
    setQuestions(generated);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setEvaluations({});
    setTranscript('');
    setView('session');
    setIsLoading(false);
  };

  const toggleVideo = async () => {
    if (isVideoEnabled) {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
      setIsVideoEnabled(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsVideoEnabled(true);
      } catch (err) {
        console.error("Error accessing media devices.", err);
      }
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
      setIsRecording(false);
    } else {
      if (recognitionRef.current) recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleAnswerChange = (value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questions[currentQuestionIndex].id]: value
    }));
  };

  const submitAnswer = async () => {
    const q = questions[currentQuestionIndex];
    const a = answers[q.id] || '';
    
    if (!a.trim()) return;

    if (isRecording) toggleRecording();
    setIsLoading(true);
    
    const evaluation = await evaluateAnswer(q, a);
    setEvaluations(prev => ({
      ...prev,
      [q.id]: evaluation
    }));
    
    setIsLoading(false);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTranscript('');
    } else {
      finishSession();
    }
  };

  const finishSession = () => {
    // Calculate overall score
    const evaluatedAnswers = Object.values(evaluations);
    const avgScore = evaluatedAnswers.length > 0 
      ? evaluatedAnswers.reduce((sum, ev) => sum + ev.score, 0) / evaluatedAnswers.length 
      : 0;

    const newSession: InterviewSession = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      role,
      questions: questions.map(q => ({
        question: q,
        answer: answers[q.id],
        evaluation: evaluations[q.id]
      })),
      overallScore: Math.round(avgScore * 10) / 10
    };

    saveSession(newSession);
    setHistory(getSessionHistory());
    setView('results');
  };

  const trendData = history.map((h, i) => ({
    session: `Session ${i + 1}`,
    score: h.overallScore || 0,
    date: new Date(h.date).toLocaleDateString()
  }));

  if (view === 'overview') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-display font-bold">AI Interview Preparation</h2>
            <p className="text-muted-foreground text-sm">Practice role-specific questions tailored to your skills.</p>
          </div>
          <Button onClick={startSession} disabled={isLoading} className="gap-2">
            {isLoading ? <span className="animate-spin text-xl leading-none">⟳</span> : <Play className="w-4 h-4" />}
            Start Mock Interview
          </Button>
        </div>

        {history.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="glass-strong border-border/30">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Performance Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="session" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} domain={[0, 10]} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} />
                      <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-strong border-border/30">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <History className="w-5 h-5 text-accent" />
                  Recent Sessions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {history.slice(-5).reverse().map(session => (
                    <div key={session.id} className="flex justify-between items-center p-3 rounded-lg bg-secondary/30">
                      <div>
                        <p className="font-medium text-sm">{new Date(session.date).toLocaleDateString()}</p>
                        <p className="text-xs text-muted-foreground">{session.role} • {session.questions.length} questions</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="font-bold text-primary">{session.overallScore}/10</p>
                          <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Avg Score</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="glass-strong border-border/30 text-center py-12">
            <CardContent>
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="font-medium text-lg mb-2">No past sessions found</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
                Start a mock interview to get tailored questions, AI evaluation, and actionable feedback to improve your chances.
              </p>
              <Button onClick={startSession} variant="outline">Start Your First Session</Button>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  if (view === 'session' && questions.length > 0) {
    const currentQ = questions[currentQuestionIndex];
    const isAnswered = !!evaluations[currentQ.id];
    const currentAnswer = answers[currentQ.id] || transcript;

    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-primary/20 text-primary uppercase tracking-wider">
              {currentQ.type}
            </span>
          </div>
          <Progress value={((currentQuestionIndex + 1) / questions.length) * 100} className="w-32 h-2 bg-secondary" />
        </div>

        <Card className="glass-strong border-border/30 overflow-hidden">
          <div className="bg-primary/5 p-6 border-b border-border/30">
            <h3 className="text-xl font-display font-medium leading-relaxed">{currentQ.question}</h3>
            {currentQ.focusArea && (
              <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Focus Area: {currentQ.focusArea}
              </p>
            )}
          </div>
          
          <CardContent className="p-6">
            {!isAnswered ? (
              <div className="space-y-4">
                <div className="flex gap-2 mb-2">
                  <Button 
                    variant={isVideoEnabled ? "default" : "outline"} 
                    size="sm" 
                    onClick={toggleVideo}
                    className="gap-2"
                  >
                    {isVideoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                    {isVideoEnabled ? 'Camera On' : 'Enable Camera'}
                  </Button>
                  <Button 
                    variant={isRecording ? "destructive" : "secondary"} 
                    size="sm" 
                    onClick={toggleRecording}
                    className="gap-2"
                  >
                    {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    {isRecording ? 'Stop Recording' : 'Record Answer'}
                  </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {isVideoEnabled && (
                    <div className="relative rounded-xl overflow-hidden bg-black aspect-video border border-border/50">
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        muted 
                        playsInline 
                        className="w-full h-full object-cover"
                      />
                      {isRecording && (
                        <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/80 backdrop-blur-sm text-white text-xs font-medium">
                          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                          Recording
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className={isVideoEnabled ? "" : "lg:col-span-2"}>
                    <Textarea 
                      placeholder="Type your answer here or use the microphone to record..."
                      className="min-h-[200px] resize-y bg-secondary/20"
                      value={currentAnswer}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      disabled={isRecording || isLoading}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button 
                    onClick={submitAnswer} 
                    disabled={!currentAnswer.trim() || isLoading || isRecording}
                    className="gap-2"
                  >
                    {isLoading ? <span className="animate-spin text-xl leading-none">⟳</span> : <CheckCircle2 className="w-4 h-4" />}
                    Submit & Evaluate
                  </Button>
                </div>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="p-4 rounded-lg bg-secondary/30 text-sm">
                    <p className="font-medium mb-2 text-muted-foreground">Your Answer:</p>
                    <p className="whitespace-pre-wrap">{answers[currentQ.id]}</p>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 flex flex-col items-center justify-center text-center">
                      <span className="text-xs font-medium text-accent uppercase tracking-wider mb-2">AI Score</span>
                      <span className="text-4xl font-display font-bold text-accent">{evaluations[currentQ.id].score}/10</span>
                    </div>
                    
                    <div className="md:col-span-2 space-y-4">
                      <div>
                        <h4 className="text-sm font-medium text-green-500 mb-2 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Strengths</h4>
                        <ul className="list-disc pl-5 text-sm space-y-1 text-muted-foreground">
                          {evaluations[currentQ.id].strengths.map((s: string, i: number) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                      
                      {evaluations[currentQ.id].weaknesses.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-red-500 mb-2 flex items-center gap-1.5"><AlertCircle className="w-4 h-4" /> Areas to Improve</h4>
                          <ul className="list-disc pl-5 text-sm space-y-1 text-muted-foreground">
                            {evaluations[currentQ.id].weaknesses.map((w: string, i: number) => <li key={i}>{w}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                    <h4 className="text-sm font-medium text-primary mb-2">Suggested Improvement</h4>
                    <p className="text-sm">{evaluations[currentQ.id].improvement}</p>
                  </div>

                  {evaluations[currentQ.id].followUpQuestion && (
                    <div className="p-4 rounded-lg bg-secondary/50 border-l-4 border-l-accent">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Potential Follow-up Question</p>
                      <p className="text-sm italic">"{evaluations[currentQ.id].followUpQuestion}"</p>
                    </div>
                  )}

                  <div className="flex justify-end pt-4">
                    <Button onClick={nextQuestion} className="gap-2">
                      {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Session'}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (view === 'results' && history.length > 0) {
    const currentSession = history[history.length - 1];
    
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 text-primary mb-4">
            <Award className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-display font-bold mb-2">Interview Completed!</h2>
          <p className="text-muted-foreground">Great job practicing. Here's how you did.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="glass-strong border-border/30 flex flex-col items-center justify-center py-8">
            <span className="text-sm font-medium text-muted-foreground mb-2">Overall Score</span>
            <span className="text-5xl font-display font-bold text-gradient">{currentSession.overallScore}/10</span>
          </Card>
          <Card className="glass-strong border-border/30 flex flex-col items-center justify-center py-8">
            <span className="text-sm font-medium text-muted-foreground mb-2">Questions Answered</span>
            <span className="text-4xl font-display font-bold">{currentSession.questions.length}</span>
          </Card>
          <Card className="glass-strong border-border/30 flex flex-col items-center justify-center py-8">
            <span className="text-sm font-medium text-muted-foreground mb-2">Role</span>
            <span className="text-xl font-medium text-center px-4">{currentSession.role}</span>
          </Card>
        </div>

        <h3 className="text-xl font-display font-bold mb-4">Detailed Review</h3>
        <div className="space-y-4">
          {currentSession.questions.map((q, i) => (
            <Card key={i} className="glass-strong border-border/30">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-medium pr-8">{q.question.question}</h4>
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-accent/20 text-accent font-bold shrink-0">
                    {q.evaluation?.score}
                  </div>
                </div>
                <div className="text-sm space-y-3">
                  <div className="p-3 bg-secondary/30 rounded-md">
                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Your Answer</p>
                    <p className="line-clamp-3">{q.answer}</p>
                  </div>
                  <div>
                    <p className="text-green-500 text-xs font-medium mb-1">Top Strength</p>
                    <p>{q.evaluation?.strengths[0]}</p>
                  </div>
                  <div>
                    <p className="text-primary text-xs font-medium mb-1">How to Improve</p>
                    <p>{q.evaluation?.improvement}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-center pt-6">
          <Button onClick={() => setView('overview')} variant="outline" className="mr-4">
            View Dashboard
          </Button>
          <Button onClick={startSession}>
            Start Another Session
          </Button>
        </div>
      </div>
    );
  }

  return null;
}

// Ensure Award icon is imported
import { Award } from 'lucide-react';