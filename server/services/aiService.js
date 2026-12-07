const pdfParse = require('pdf-parse');

const SKILL_DICTIONARY = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'SQL',
  'HTML', 'CSS', 'Tailwind CSS', 'React', 'Next.js', 'Redux', 'Vue.js', 'Angular',
  'Node.js', 'Express.js', 'NestJS', 'Django', 'Flask', 'FastAPI', 'Spring Boot',
  'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'GraphQL', 'REST API',
  'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'CI/CD', 'Git', 'GitHub', 'Linux',
  'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Scikit-learn',
  'Pandas', 'NumPy', 'NLP', 'LangChain', 'OpenAI', 'Data Structures', 'Algorithms',
  'System Design', 'Microservices', 'Testing', 'Jest', 'Cypress', 'Playwright',
  'Figma', 'UI/UX', 'Agile', 'Scrum', 'Jira', 'Power BI', 'Tableau', 'Spark',
];

const SKILL_ALIASES = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  reactjs: 'React',
  'react.js': 'React',
  react: 'React',
  nextjs: 'Next.js',
  'next.js': 'Next.js',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  node: 'Node.js',
  expressjs: 'Express.js',
  'express.js': 'Express.js',
  express: 'Express.js',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  mongo: 'MongoDB',
  mongodb: 'MongoDB',
  py: 'Python',
  python: 'Python',
  cpp: 'C++',
  'c++': 'C++',
  ml: 'Machine Learning',
  'machine learning': 'Machine Learning',
  dl: 'Deep Learning',
  'deep learning': 'Deep Learning',
  dsa: 'Data Structures',
  'data structures': 'Data Structures',
  restful: 'REST API',
  'rest api': 'REST API',
  'rest apis': 'REST API',
  k8s: 'Kubernetes',
  kubernetes: 'Kubernetes',
};

const ROLE_BENCHMARKS = {
  'Full Stack Developer': ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'SQL', 'REST API', 'Git', 'Docker'],
  'Frontend Developer': ['JavaScript', 'TypeScript', 'React', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS', 'Redux', 'Git', 'Testing'],
  'Backend Developer': ['Node.js', 'Express.js', 'Python', 'SQL', 'PostgreSQL', 'MongoDB', 'Redis', 'REST API', 'Docker', 'System Design'],
  'Data Scientist': ['Python', 'SQL', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'Deep Learning', 'NLP', 'Power BI'],
  'AI/ML Engineer': ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 'NLP', 'LangChain', 'Docker', 'FastAPI', 'AWS'],
  'DevOps Engineer': ['Linux', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Git', 'Python', 'Microservices', 'System Design', 'Redis'],
};

const getAiConfigStatus = () => {
  const providerPref = (process.env.AI_PROVIDER || 'openai').toLowerCase();
  if (providerPref === 'gemini' && process.env.GEMINI_API_KEY) {
    return {
      configured: true,
      provider: 'gemini',
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
      setupInstructions: '',
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return {
      configured: true,
      provider: 'openai',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      setupInstructions: '',
    };
  }
  if (process.env.GEMINI_API_KEY) {
    return {
      configured: true,
      provider: 'gemini',
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
      setupInstructions: '',
    };
  }
  return {
    configured: false,
    provider: 'demo',
    model: 'CareerAI Smart Demo Engine',
    setupInstructions:
      'Live LLM API is not configured. Set OPENAI_API_KEY or GEMINI_API_KEY in server/.env to enable live AI generation. Running in intelligent Demo Mode.',
  };
};

const callConfiguredLLM = async ({ systemPrompt, userPrompt, temperature = 0.4, maxTokens = 900 }) => {
  const status = getAiConfigStatus();
  if (!status.configured) return null;

  if (status.provider === 'openai') {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: status.model,
        temperature,
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }
    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  }

  if (status.provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${status.model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
          },
        ],
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      }),
    });
    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  return null;
};

const extractSkillsFromText = (text = '') => {
  const lower = ` ${text.toLowerCase()} `;
  const found = new Set();

  for (const skill of SKILL_DICTIONARY) {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lower)) {
      found.add(skill);
    }
  }

  for (const [alias, canonical] of Object.entries(SKILL_ALIASES)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lower)) {
      found.add(canonical);
    }
  }

  return Array.from(found);
};

const extractTextFromResumeBuffer = async (buffer, mimeType, fileName = '') => {
  if (!buffer) return '';
  if (mimeType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
    try {
      const parsed = await pdfParse(buffer);
      return (parsed.text || '').trim();
    } catch (err) {
      console.warn('PDF parse warning:', err.message);
      return '';
    }
  }
  return buffer.toString('utf8').replace(/[^\x20-\x7E\r\n]/g, ' ').trim();
};

const buildDeterministicResumeAnalysis = ({ text, targetRole = 'Full Stack Developer', targetJob = null }) => {
  const cleanText = (text || '').trim();
  const extractedSkills = extractSkillsFromText(cleanText);
  const benchmarkSkills =
    targetJob?.skills?.length > 0
      ? targetJob.skills
      : ROLE_BENCHMARKS[targetRole] || ROLE_BENCHMARKS['Full Stack Developer'];

  const lowerExtracted = new Set(extractedSkills.map((s) => s.toLowerCase()));
  const matchedBenchmark = benchmarkSkills.filter((s) => lowerExtracted.has(s.toLowerCase()));
  const missingSkills = benchmarkSkills.filter((s) => !lowerExtracted.has(s.toLowerCase()));

  const wordCount = cleanText ? cleanText.split(/\s+/).length : 0;
  const hasEmail = /\S+@\S+\.\S+/.test(cleanText);
  const hasPhone = /(\+?\d[\d\s\-()]{7,}\d)/.test(cleanText);
  const hasMetrics = /\b(\d+%|\d+\+|\$\d+|x\s|reduced|improved|increased|built|architected|deployed)\b/i.test(cleanText);
  const hasEducation = /\b(b\.?tech|bachelor|master|m\.?tech|b\.?sc|university|college|cgpa|gpa|degree)\b/i.test(cleanText);
  const hasExperience = /\b(experience|intern|internship|developer|engineer|project|projects|worked)\b/i.test(cleanText);
  const hasLinks = /\b(github|linkedin|portfolio|vercel|netlify|http)\b/i.test(cleanText);

  const formatting = Math.min(100, 45 + (hasEmail ? 15 : 0) + (hasPhone ? 10 : 0) + (hasLinks ? 15 : 0) + (wordCount >= 180 && wordCount <= 900 ? 15 : 5));
  const keywords = Math.min(100, Math.round(35 + (extractedSkills.length / Math.max(8, benchmarkSkills.length)) * 65));
  const impact = Math.min(100, 40 + (hasMetrics ? 40 : 10) + (wordCount > 250 ? 20 : 5));
  const experience = Math.min(100, 40 + (hasExperience ? 45 : 10) + (cleanText.toLowerCase().includes('project') ? 15 : 0));
  const education = hasEducation ? 90 : 50;

  const score = Math.round((formatting * 0.15) + (keywords * 0.35) + (impact * 0.2) + (experience * 0.2) + (education * 0.1));
  const atsScore = Math.round((formatting * 0.25) + (keywords * 0.5) + (education * 0.15) + (impact * 0.1));

  const strengths = [];
  if (extractedSkills.length >= 5) strengths.push(`Strong technical keyword coverage with ${extractedSkills.length} relevant skills detected.`);
  if (hasMetrics) strengths.push('Includes action verbs and measurable impact indicators.');
  if (hasEducation) strengths.push('Academic background and qualifications are clearly identifiable.');
  if (hasLinks) strengths.push('Includes professional links (GitHub/LinkedIn/Portfolio) for recruiter verification.');
  if (strengths.length === 0) strengths.push('Clean resume structure ready for targeted optimization.');

  const improvements = [];
  if (missingSkills.length > 0) {
    improvements.push(`Add or highlight experience with ${missingSkills.slice(0, 4).join(', ')} to align better with ${targetJob ? targetJob.title : targetRole} roles.`);
  }
  if (!hasMetrics) {
    improvements.push('Quantify achievements with numbers (e.g., "Reduced API latency by 35%" or "Served 5,000+ monthly users").');
  }
  if (!hasLinks) {
    improvements.push('Include clickable GitHub, LinkedIn, and live project deployment URLs in the header.');
  }
  if (wordCount < 180) {
    improvements.push('Expand project descriptions with architecture choices, tech stack, and your direct contributions.');
  }
  if (improvements.length === 0) {
    improvements.push('Tailor your professional summary specifically to the target job description for maximum ATS ranking.');
  }

  let jobComparison = undefined;
  if (targetJob) {
    const matchPercentage = benchmarkSkills.length > 0
      ? Math.round((matchedBenchmark.length / benchmarkSkills.length) * 100)
      : 70;
    jobComparison = {
      jobId: targetJob._id,
      jobTitle: targetJob.title,
      matchPercentage,
      matchedSkills: matchedBenchmark,
      missingSkills,
    };
  }

  return {
    score,
    atsScore,
    summary:
      cleanText.length > 40
        ? `Analyzed ${wordCount} words across your resume for ${targetJob ? targetJob.title : targetRole}. Found ${extractedSkills.length} technical skills with an ATS compatibility score of ${atsScore}%.`
        : 'Limited text could be extracted from the uploaded document. Ensure your PDF uses selectable text rather than scanned images.',
    extractedSkills,
    missingSkills: missingSkills.slice(0, 8),
    strengths,
    improvements,
    sectionScores: { formatting, keywords, impact, experience, education },
    targetRole: targetJob ? targetJob.title : targetRole,
    jobComparison,
    analyzedWith: 'demo',
    analyzedAt: new Date(),
  };
};

const analyzeResume = async ({ text, targetRole = 'Full Stack Developer', targetJob = null }) => {
  const baseline = buildDeterministicResumeAnalysis({ text, targetRole, targetJob });
  const status = getAiConfigStatus();

  if (!status.configured || !text || text.trim().length < 50) {
    return {
      analysis: baseline,
      aiStatus: status,
    };
  }

  try {
    const systemPrompt =
      'You are an expert technical recruiter and ATS resume reviewer. Return ONLY valid JSON with keys: score (0-100), atsScore (0-100), summary (string), strengths (array of 3-4 strings), improvements (array of 3-5 strings), missingSkills (array of strings).';
    const userPrompt = `Target Role: ${targetJob ? targetJob.title : targetRole}
Target Job Skills: ${targetJob?.skills?.join(', ') || 'Standard industry skills'}
Detected Skills: ${baseline.extractedSkills.join(', ')}

Resume Text (truncated to 4000 chars):
${text.slice(0, 4000)}`;

    const raw = await callConfiguredLLM({ systemPrompt, userPrompt, temperature: 0.3, maxTokens: 700 });
    const jsonMatch = raw && raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        analysis: {
          ...baseline,
          score: typeof parsed.score === 'number' ? Math.min(100, Math.max(0, Math.round(parsed.score))) : baseline.score,
          atsScore: typeof parsed.atsScore === 'number' ? Math.min(100, Math.max(0, Math.round(parsed.atsScore))) : baseline.atsScore,
          summary: parsed.summary || baseline.summary,
          strengths: Array.isArray(parsed.strengths) && parsed.strengths.length ? parsed.strengths : baseline.strengths,
          improvements: Array.isArray(parsed.improvements) && parsed.improvements.length ? parsed.improvements : baseline.improvements,
          missingSkills: Array.isArray(parsed.missingSkills) && parsed.missingSkills.length ? parsed.missingSkills : baseline.missingSkills,
          analyzedWith: status.provider,
          analyzedAt: new Date(),
        },
        aiStatus: status,
      };
    }
  } catch (err) {
    console.warn('Live AI resume analysis fallback to deterministic mode:', err.message);
  }

  return {
    analysis: baseline,
    aiStatus: status,
  };
};

const generateCareerAssistantReply = async ({ message, history = [], studentProfile = null, user = null }) => {
  const status = getAiConfigStatus();
  const userSkills = studentProfile?.skills || [];
  const headline = studentProfile?.headline || 'Computer Science Student';
  const targetRoles = studentProfile?.preferredRoles?.join(', ') || 'Software Engineer / Full Stack Developer';

  if (status.configured) {
    try {
      const systemPrompt = `You are CareerAI Assistant, a concise, practical career coach for tech students and graduates.
User: ${user?.name || 'Student'} (${headline})
Current Skills: ${userSkills.join(', ') || 'Not listed yet'}
Target Roles: ${targetRoles}
Provide actionable, structured advice using markdown bullet points. Keep answers focused and encouraging.`;

      const recentContext = history
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content}`)
        .join('\n');

      const reply = await callConfiguredLLM({
        systemPrompt,
        userPrompt: `${recentContext ? recentContext + '\n' : ''}Student: ${message}`,
        temperature: 0.6,
        maxTokens: 700,
      });
      if (reply) {
        return { reply, mode: status.provider, aiStatus: status };
      }
    } catch (err) {
      console.warn('AI Career Assistant fallback:', err.message);
    }
  }

  // Smart Demo Mode response tailored to user prompt & actual profile
  const q = message.toLowerCase();
  const skillsText = userSkills.length ? userSkills.slice(0, 6).join(', ') : 'JavaScript, React, Node.js, Data Structures';
  let reply = '';

  if (q.includes('roadmap') || q.includes('learn') || q.includes('path')) {
    reply = `### Personalized 8-Week Career Roadmap\nBased on your current profile (**${headline}**) and skills (${skillsText}):\n\n- **Weeks 1–2 (Core Strengthening):** Master Data Structures & Algorithms (arrays, trees, graphs, dynamic programming) and solve 25+ medium problems.\n- **Weeks 3–4 (Production Backend & APIs):** Build secure REST APIs with JWT authentication, database indexing, and validation.\n- **Weeks 5–6 (System Design & Cloud):** Containerize one full-stack project with Docker, set up CI/CD on GitHub Actions, and deploy.\n- **Weeks 7–8 (Mock Interviews & Applications):** Complete 4 mock technical interviews in our **Interview Prep** module and apply to high-match roles.\n\n*Tip: Add any newly completed projects to your CareerAI profile to immediately boost your Job Match scores.*`;
  } else if (q.includes('resume') || q.includes('cv') || q.includes('ats')) {
    reply = `### High-Impact Resume Optimization Checklist\nTo pass ATS filters for **${targetRoles}** roles:\n\n- **Quantify Every Bullet:** Replace *"Built a web app"* with *"Engineered a MERN job platform with JWT auth and MongoDB indexing, cutting query latency by 40%."* \n- **Mirror Job Keywords:** Your profile currently lists **${skillsText}**. Ensure each skill appears inside project bullets, not just in a comma-separated list.\n- **Project Links Matter:** Include live demo URLs and clean GitHub READMEs with architecture diagrams.\n- **Next Step:** Upload your PDF in the **AI Resume Analyzer** tab to get a section-by-section ATS score.`;
  } else if (q.includes('interview') || q.includes('prepare') || q.includes('dsa')) {
    reply = `### Structured Interview Preparation Plan\nFor **${targetRoles}** interviews, divide your preparation into three tracks:\n\n1. **DSA & Problem Solving (45%):** Focus on Sliding Window, Two Pointers, BFS/DFS, Hash Maps, and Recursion.\n2. **Core Stack & System Design (35%):** Be ready to explain REST vs GraphQL, SQL vs NoSQL trade-offs, JWT security, caching with Redis, and React rendering.\n3. **Behavioral / HR (20%):** Prepare 4 stories using the **STAR method** (Situation, Task, Action, Result) covering conflict resolution, ownership, and tight deadlines.\n\nHead to **Interview Preparation** in the sidebar to practice answering questions with instant feedback!`;
  } else if (q.includes('skill') || q.includes('gap') || q.includes('missing')) {
    const missingSuggested = ['TypeScript', 'Docker', 'System Design', 'AWS', 'Testing (Jest)'].filter(
      (s) => !userSkills.some((us) => us.toLowerCase() === s.toLowerCase())
    );
    reply = `### Skill Gap & Market Demand Insights\nYou currently showcase **${skillsText}**.\n\nTo stand out in campus placements and entry-level engineering roles, consider prioritizing:\n${missingSuggested.map((s) => `- **${s}** — Frequently requested in top full-stack & cloud job listings.`).join('\n')}\n\nCheck the **Skill Gap Analysis** page to compare your exact profile against live jobs on CareerAI.`;
  } else {
    reply = `### CareerAI Guidance for ${user?.name || 'You'}\nI reviewed your profile (**${headline}**) with skills in **${skillsText}**.\n\nHere are the highest-leverage actions you can take today:\n- **Target High-Match Jobs:** Visit **Find Jobs** to filter openings where your skill match exceeds 75%.\n- **Run ATS Check:** Upload your latest PDF in **Resume Analyzer** to spot missing keywords.\n- **Practice Daily:** Complete 2 technical and 1 HR question in **Interview Prep**.\n\nAsk me for a **career roadmap**, **resume feedback**, **skill gap plan**, or **interview strategy** anytime!`;
  }

  return { reply, mode: 'demo', aiStatus: status };
};

const evaluateInterviewAnswer = async ({ question, answer, category = 'Technical', technology = 'General' }) => {
  const status = getAiConfigStatus();

  if (status.configured) {
    try {
      const systemPrompt =
        'You are a senior technical interviewer. Evaluate the candidate answer and return ONLY valid JSON with keys: score (0-100), verdict (string), strengths (array of strings), improvements (array of strings), sampleAnswer (string).';
      const userPrompt = `Category: ${category}\nTechnology: ${technology}\nQuestion: ${question}\nCandidate Answer: ${answer}`;
      const raw = await callConfiguredLLM({ systemPrompt, userPrompt, temperature: 0.3, maxTokens: 600 });
      const jsonMatch = raw && raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          evaluation: {
            score: typeof parsed.score === 'number' ? Math.min(100, Math.max(0, Math.round(parsed.score))) : 75,
            verdict: parsed.verdict || 'Solid Answer',
            strengths: parsed.strengths || [],
            improvements: parsed.improvements || [],
            sampleAnswer: parsed.sampleAnswer || '',
          },
          mode: status.provider,
          aiStatus: status,
        };
      }
    } catch (err) {
      console.warn('Interview evaluation fallback:', err.message);
    }
  }

  // Transparent rubric evaluation in demo mode
  const trimmed = (answer || '').trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const hasStructure = /\b(because|therefore|example|first|second|result|situation|action|scale|performance|complexity)\b/i.test(trimmed);
  const techTerms = extractSkillsFromText(trimmed);

  let score = 45;
  if (words >= 25) score += 15;
  if (words >= 55) score += 12;
  if (hasStructure) score += 15;
  if (techTerms.length > 0 || category === 'HR') score += 10;
  score = Math.min(96, score);

  const verdict = score >= 82 ? 'Strong & Interview-Ready' : score >= 65 ? 'Good Foundation' : 'Needs More Depth';
  const strengths = [];
  if (words >= 30) strengths.push('Good level of detail and explanation length.');
  if (hasStructure) strengths.push('Structured reasoning with clear cause-and-effect or examples.');
  if (techTerms.length > 0) strengths.push(`Referenced relevant technical concepts (${techTerms.slice(0, 3).join(', ')}).`);
  if (strengths.length === 0) strengths.push('Directly addressed the core question prompt.');

  const improvements = [];
  if (words < 35) improvements.push('Elaborate further with a concrete real-world or project example.');
  if (!hasStructure) {
    improvements.push(
      category === 'HR'
        ? 'Use the STAR framework (Situation, Task, Action, Result) to make your answer memorable.'
        : 'Include trade-offs, time/space complexity, or edge cases to show senior-level thinking.'
    );
  }
  improvements.push('Conclude with the measurable outcome or business impact.');

  const sampleAnswer =
    category === 'HR'
      ? 'Start with the Situation and your specific Task, detail the concrete Actions you took (communication, prioritization, execution), and finish with a measurable Result (e.g., delivered ahead of deadline with zero regressions).'
      : `A strong ${technology} response defines the core concept clearly, contrasts alternative approaches with trade-offs (performance, scalability, maintainability), and cites a practical implementation example from a project.`;

  return {
    evaluation: { score, verdict, strengths, improvements, sampleAnswer },
    mode: 'demo',
    aiStatus: status,
  };
};

module.exports = {
  SKILL_DICTIONARY,
  ROLE_BENCHMARKS,
  getAiConfigStatus,
  extractSkillsFromText,
  extractTextFromResumeBuffer,
  analyzeResume,
  generateCareerAssistantReply,
  evaluateInterviewAnswer,
};
