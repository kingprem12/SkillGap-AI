export interface InterviewQuestion {
  id: string;
  type: 'technical' | 'behavioral' | 'system-design';
  question: string;
  focusArea?: string;
}

export interface InterviewEvaluation {
  score: number; // 1-10
  strengths: string[];
  weaknesses: string[];
  improvement: string;
  followUpQuestion?: string;
}

export interface InterviewSession {
  id: string;
  date: string;
  role: string;
  questions: {
    question: InterviewQuestion;
    answer?: string;
    evaluation?: InterviewEvaluation;
  }[];
  overallScore?: number;
}

// Mock question banks
const mockQuestions: Record<string, InterviewQuestion[]> = {
  technical: [
    { id: 't1', type: 'technical', question: 'Explain how you would optimize the performance of a slow web application.', focusArea: 'Performance' },
    { id: 't2', type: 'technical', question: 'Describe a complex technical problem you solved recently. What was your approach?', focusArea: 'Problem Solving' },
    { id: 't3', type: 'technical', question: 'How do you handle state management in a large-scale application?', focusArea: 'Architecture' },
    { id: 't4', type: 'technical', question: 'Explain the difference between synchronous and asynchronous programming.', focusArea: 'Core Concepts' },
  ],
  behavioral: [
    { id: 'b1', type: 'behavioral', question: 'Tell me about a time you disagreed with a team member. How did you resolve it?', focusArea: 'Conflict Resolution' },
    { id: 'b2', type: 'behavioral', question: 'Describe a situation where you had to meet a tight deadline. How did you prioritize your tasks?', focusArea: 'Time Management' },
    { id: 'b3', type: 'behavioral', question: 'Tell me about a time you failed or made a mistake. What did you learn from it?', focusArea: 'Growth Mindset' },
  ],
  'system-design': [
    { id: 's1', type: 'system-design', question: 'How would you design a scalable URL shortener service like bit.ly?', focusArea: 'System Architecture' },
    { id: 's2', type: 'system-design', question: 'Design a real-time chat application. What technologies and protocols would you choose?', focusArea: 'Real-time Systems' },
  ]
};

export async function generateQuestions(role: string, missingSkills: string[]): Promise<InterviewQuestion[]> {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1500));

  // In a real app, we'd send the role and missingSkills to OpenAI to get tailored questions
  // For the mockup, we'll select a mix of questions
  const selected: InterviewQuestion[] = [];
  
  // Add some targeted technical questions based on missing skills if any
  if (missingSkills.length > 0) {
    selected.push({
      id: `m1`,
      type: 'technical',
      question: `I see you're working on ${missingSkills[0]}. Can you explain the core concepts of ${missingSkills[0]} and how you'd apply them in a project?`,
      focusArea: missingSkills[0]
    });
  }

  // Add random mix
  selected.push(...mockQuestions.technical.slice(0, 2));
  selected.push(...mockQuestions.behavioral.slice(0, 2));
  
  if (role.includes('engineer') || role.includes('developer')) {
    selected.push(mockQuestions['system-design'][0]);
  }

  return selected;
}

export async function evaluateAnswer(question: InterviewQuestion, answer: string): Promise<InterviewEvaluation> {
  // Simulate AI processing
  await new Promise(resolve => setTimeout(resolve, 2000));

  const wordCount = answer.split(' ').length;
  
  // Very basic mock evaluation logic
  let score = 7;
  let strengths = ['Addressed the main topic'];
  let weaknesses = [];
  let improvement = 'Consider providing more specific, concrete examples to back up your points.';

  if (wordCount < 20) {
    score = 4;
    weaknesses.push('Answer was too brief');
    improvement = 'Expand on your thoughts. Use the STAR method (Situation, Task, Action, Result) to structure your response.';
  } else if (wordCount > 100) {
    score = 9;
    strengths.push('Provided detailed context', 'Showed depth of knowledge');
    improvement = 'Great answer! Just be careful to keep it concise and focused in a real interview.';
  } else {
    score = 7;
    weaknesses.push('Could use more depth in technical specifics');
  }

  if (answer.toLowerCase().includes('example') || answer.toLowerCase().includes('for instance')) {
    score += 1;
    strengths.push('Used good examples');
  }

  return {
    score: Math.min(10, score),
    strengths,
    weaknesses,
    improvement,
    followUpQuestion: 'Can you elaborate on the specific tools you used in that scenario?'
  };
}

const STORAGE_KEY = 'interview_sessions_history';

export function getSessionHistory(): InterviewSession[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

export function saveSession(session: InterviewSession) {
  try {
    const history = getSessionHistory();
    history.push(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save interview session', e);
  }
}
