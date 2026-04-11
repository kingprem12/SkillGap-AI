export interface LinkedInProfile {
  name: string;
  headline: string;
  summary: string;
  experience: {
    title: string;
    company: string;
    duration: string;
    description: string;
  }[];
  education: {
    degree: string;
    school: string;
    year: string;
  }[];
  skills: string[];
  profileStrength: number;
  suggestions: string[];
  metrics: {
    profileViews: number;
    searchAppearances: number;
  };
}

export async function importLinkedInProfile(url: string): Promise<LinkedInProfile> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Basic validation
  if (!url.includes('linkedin.com/in/')) {
    throw new Error('Please enter a valid LinkedIn profile URL (e.g., https://linkedin.com/in/username)');
  }

  // Mock data representing scraped/API data
  return {
    name: "Alex Developer",
    headline: "Software Engineer | React & Node.js Enthusiast",
    summary: "Passionate software engineer with 3+ years of experience building scalable web applications. Strong focus on frontend architecture and user experience.",
    experience: [
      {
        title: "Frontend Developer",
        company: "Tech Innovators Inc.",
        duration: "2021 - Present",
        description: "Led the migration of legacy Angular app to React. Improved performance by 40% and implemented modern CI/CD pipelines."
      },
      {
        title: "Junior Web Developer",
        company: "Digital Solutions LLC",
        duration: "2019 - 2021",
        description: "Developed responsive web interfaces using HTML, CSS, and JavaScript. Collaborated with design team to implement pixel-perfect UI."
      }
    ],
    education: [
      {
        degree: "B.S. Computer Science",
        school: "State University",
        year: "2019"
      }
    ],
    skills: ["JavaScript", "TypeScript", "React", "Node.js", "HTML/CSS", "Git", "REST APIs", "Tailwind CSS"],
    profileStrength: 85,
    suggestions: [
      "Add more quantifiable metrics to your experience descriptions (e.g., 'increased sales by 20%')",
      "Include a 'Projects' section to showcase personal work",
      "Get at least 3 recommendations from former colleagues",
      "Add relevant certifications (e.g., AWS Developer Associate)"
    ],
    metrics: {
      profileViews: 142,
      searchAppearances: 38
    }
  };
}

export function profileToResumeText(profile: LinkedInProfile): string {
  let text = `${profile.name}\n${profile.headline}\n\n`;
  
  text += `SUMMARY\n${profile.summary}\n\n`;
  
  text += `EXPERIENCE\n`;
  profile.experience.forEach(exp => {
    text += `${exp.title} at ${exp.company}\n${exp.duration}\n${exp.description}\n\n`;
  });
  
  text += `EDUCATION\n`;
  profile.education.forEach(edu => {
    text += `${edu.degree}, ${edu.school} (${edu.year})\n\n`;
  });
  
  text += `SKILLS\n${profile.skills.join(', ')}\n`;
  
  return text;
}