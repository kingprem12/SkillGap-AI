import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Target, BookOpen, TrendingUp, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen gradient-hero">
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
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
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button data-testid="button-dashboard" className="gradient-primary hover:opacity-90 transition-opacity">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" data-testid="button-login" className="text-muted-foreground hover:text-foreground">
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button data-testid="button-signup" className="gradient-primary hover:opacity-90 transition-opacity">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="pt-24">
        <section className="max-w-7xl mx-auto px-6 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-strong text-sm mb-6">
                <Sparkles className="w-4 h-4 text-accent" />
                <span>AI-Powered Career Intelligence</span>
              </div>
              
              <h1 className="font-display text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Bridge Your
                <span className="text-gradient block">Skill Gap</span>
                Land Your Dream Job
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-lg">
                Upload your resume, select your target role, and receive an instant AI-powered analysis with a personalized roadmap to career success.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href={isAuthenticated ? "/dashboard" : "/signup"}>
                  <Button size="lg" data-testid="button-get-started" className="gradient-primary hover:opacity-90 transition-opacity text-lg px-8 py-6 h-auto">
                    Analyze My Skills
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 h-auto border-border/50 hover:bg-secondary/50">
                  Watch Demo
                </Button>
              </div>

              <div className="flex items-center gap-8 mt-10 pt-10 border-t border-border/30">
                <div>
                  <div className="font-display text-3xl font-bold text-gradient">10K+</div>
                  <div className="text-sm text-muted-foreground">Resumes Analyzed</div>
                </div>
                <div>
                  <div className="font-display text-3xl font-bold text-gradient">95%</div>
                  <div className="text-sm text-muted-foreground">Accuracy Rate</div>
                </div>
                <div>
                  <div className="font-display text-3xl font-bold text-gradient">6</div>
                  <div className="text-sm text-muted-foreground">Job Roles</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-accent/20 rounded-3xl blur-3xl" />
              <div className="relative glass-strong rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display font-semibold">Skill Match Analysis</span>
                  <span className="text-accent font-bold">78%</span>
                </div>
                
                {['React', 'TypeScript', 'Node.js', 'Python', 'SQL'].map((skill, i) => (
                  <div key={skill} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{skill}</span>
                      <span className="text-muted-foreground">{[85, 72, 68, 45, 60][i]}%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${[85, 72, 68, 45, 60][i]}%` }}
                        transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                        className={`h-full rounded-full ${[85, 72, 68, 45, 60][i] >= 70 ? 'gradient-accent' : 'gradient-primary'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to understand your career trajectory and close the skill gap
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Target, title: 'Upload Resume', desc: 'Paste or upload your resume in any format. Our AI parses and understands your experience.' },
              { icon: TrendingUp, title: 'Select Target Role', desc: 'Choose from Frontend, Backend, Data Analyst, DevOps, and more career paths.' },
              { icon: BookOpen, title: 'Get Your Roadmap', desc: 'Receive a detailed skill gap analysis with a personalized weekly learning plan.' },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass-strong rounded-2xl p-8 text-center group hover:scale-105 transition-transform"
              >
                <div className="w-14 h-14 rounded-xl gradient-primary mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <item.icon className="w-7 h-7 text-white" />
                </div>
                <div className="font-display text-sm text-accent mb-2">Step {i + 1}</div>
                <h3 className="font-display text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="glass-strong rounded-3xl p-12 text-center"
          >
            <h2 className="font-display text-4xl font-bold mb-4">
              Ready to <span className="text-gradient">Accelerate</span> Your Career?
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto mb-8">
              Join thousands of professionals who've transformed their careers with personalized skill analysis
            </p>
            
            <div className="flex flex-wrap justify-center gap-4 mb-10">
              {['Personalized Analysis', 'Weekly Roadmap', 'Resource Links', 'Progress Tracking'].map(feature => (
                <div key={feature} className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>

            <Link href={isAuthenticated ? "/dashboard" : "/signup"}>
              <Button size="lg" data-testid="button-cta-bottom" className="gradient-primary hover:opacity-90 transition-opacity text-lg px-10 py-6 h-auto">
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </section>

        <footer className="border-t border-border/30 mt-20">
          <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold">SkillGap AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 SkillGap AI. Empowering career growth with intelligent analysis.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
