require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Resume = require('../models/Resume');
const Notification = require('../models/Notification');
const Interview = require('../models/Interview');
const ChatMessage = require('../models/ChatMessage');
const Report = require('../models/Report');
const { analyzeResume } = require('../services/aiService');

const seedDatabase = async () => {
  await connectDB();

  console.log('Clearing existing CareerAI collections...');
  await Promise.all([
    User.deleteMany({}),
    StudentProfile.deleteMany({}),
    RecruiterProfile.deleteMany({}),
    Company.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
    SavedJob.deleteMany({}),
    Resume.deleteMany({}),
    Notification.deleteMany({}),
    Interview.deleteMany({}),
    ChatMessage.deleteMany({}),
    Report.deleteMany({}),
  ]);

  const demoPassword = 'Password@123';

  // 1. Create Users
  const [student1, student2, student3, recruiter1, recruiter2, recruiter3, adminUser] =
    await User.create([
      {
        name: 'Arjun Sharma',
        email: 'arjun.sharma@careerai.app',
        password: demoPassword,
        role: 'student',
        status: 'active',
      },
      {
        name: 'Priya Nair',
        email: 'priya.nair@careerai.app',
        password: demoPassword,
        role: 'student',
        status: 'active',
      },
      {
        name: 'Rohan Verma',
        email: 'rohan.verma@careerai.app',
        password: demoPassword,
        role: 'student',
        status: 'active',
      },
      {
        name: 'Ananya Iyer',
        email: 'ananya.iyer@careerai.app',
        password: demoPassword,
        role: 'recruiter',
        status: 'active',
      },
      {
        name: 'Vikram Mehta',
        email: 'vikram.mehta@careerai.app',
        password: demoPassword,
        role: 'recruiter',
        status: 'active',
      },
      {
        name: 'Sneha Kapoor',
        email: 'sneha.kapoor@careerai.app',
        password: demoPassword,
        role: 'recruiter',
        status: 'active',
      },
      {
        name: 'CareerAI Admin',
        email: 'admin@careerai.app',
        password: demoPassword,
        role: 'admin',
        status: 'active',
      },
    ]);

  // 2. Create Companies
  const companies = await Company.create([
    {
      name: 'NovaPay Tech',
      industry: 'FinTech & Payments',
      size: '501-1000',
      website: 'https://novapay.example.com',
      headquarters: 'Bengaluru, India',
      locations: ['Bengaluru', 'Mumbai', 'Remote'],
      description: 'Building next-generation real-time payment rails and developer-first financial infrastructure across South Asia.',
      culture: 'High-ownership engineering squads, blameless postmortems, and weekly demo days.',
      benefits: ['Health Insurance', 'Learning Budget', 'Flexible Hybrid Work', 'ESOPs'],
      techStack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Kubernetes'],
      foundedYear: 2019,
      createdBy: recruiter1._id,
      isVerified: true,
    },
    {
      name: 'CloudScale AI',
      industry: 'Artificial Intelligence & Cloud',
      size: '201-500',
      website: 'https://cloudscale.example.com',
      headquarters: 'Hyderabad, India',
      locations: ['Hyderabad', 'Bengaluru', 'Remote'],
      description: 'Enterprise MLOps and autonomous AI workflow orchestration platform powering Fortune 500 engineering teams.',
      culture: 'Research-backed engineering with open-source contributions and rapid experimentation.',
      benefits: ['Remote Stipend', 'GPU Compute Credits', 'Conference Travel', 'Wellness Bonus'],
      techStack: ['Python', 'PyTorch', 'FastAPI', 'React', 'Docker', 'Kubernetes'],
      foundedYear: 2021,
      createdBy: recruiter2._id,
      isVerified: true,
    },
    {
      name: 'FinVerse Labs',
      industry: 'WealthTech & SaaS',
      size: '51-200',
      website: 'https://finverse.example.com',
      headquarters: 'Pune, India',
      locations: ['Pune', 'Mumbai'],
      description: 'AI-driven personal finance analytics and algorithmic portfolio management for modern retail investors.',
      culture: 'Transparent product metrics, mentorship-heavy onboarding, and clean design systems.',
      benefits: ['Hybrid Schedule', 'Performance Bonus', 'Mentorship Program'],
      techStack: ['Next.js', 'Node.js', 'MongoDB', 'Redis', 'Tailwind CSS'],
      foundedYear: 2020,
      createdBy: recruiter3._id,
      isVerified: true,
    },
    {
      name: 'PixelCraft Studio',
      industry: 'Design Tools & SaaS',
      size: '51-200',
      website: 'https://pixelcraft.example.com',
      headquarters: 'Gurugram, India',
      locations: ['Gurugram', 'Remote'],
      description: 'Collaborative browser-based UI prototyping and design-to-code platform built for modern product teams.',
      culture: 'Design-obsessed engineering where performance and micro-interactions come first.',
      benefits: ['MacBook Pro Setup', '4-Day Summer Fridays', 'Health Coverage'],
      techStack: ['React', 'TypeScript', 'WebGL', 'Tailwind CSS', 'GraphQL'],
      foundedYear: 2022,
      createdBy: recruiter1._id,
      isVerified: true,
    },
    {
      name: 'QuantumGrid Systems',
      industry: 'Cloud Infrastructure',
      size: '1000+',
      website: 'https://quantumgrid.example.com',
      headquarters: 'Chennai, India',
      locations: ['Chennai', 'Bengaluru', 'Noida'],
      description: 'High-availability distributed databases and edge telemetry pipelines serving 2B+ daily API requests.',
      culture: 'Deep systems engineering, rigorous testing, and global engineering collaboration.',
      benefits: ['Relocation Support', 'Comprehensive Insurance', 'Patent Bonuses'],
      techStack: ['Go', 'Node.js', 'Docker', 'Kubernetes', 'AWS', 'PostgreSQL'],
      foundedYear: 2016,
      createdBy: recruiter2._id,
      isVerified: true,
    },
    {
      name: 'GreenPulse Mobility',
      industry: 'CleanTech & IoT',
      size: '201-500',
      website: 'https://greenpulse.example.com',
      headquarters: 'Bengaluru, India',
      locations: ['Bengaluru', 'Pune'],
      description: 'Smart EV fleet telemetry and predictive battery health platform accelerating sustainable urban transport.',
      culture: 'Mission-driven builders solving climate and mobility challenges with real-time IoT data.',
      benefits: ['EV Commute Allowance', 'Stock Options', 'Flexible Hours'],
      techStack: ['Python', 'React', 'MongoDB', 'AWS', 'Machine Learning'],
      foundedYear: 2020,
      createdBy: recruiter3._id,
      isVerified: true,
    },
  ]);

  // 3. Create Recruiter Profiles
  await RecruiterProfile.create([
    {
      user: recruiter1._id,
      company: companies[0]._id,
      title: 'Lead Technical Recruiter',
      department: 'Engineering Hiring',
      phone: '+91 98765 43210',
      isVerified: true,
      bio: 'Hiring full-stack and backend engineers for NovaPay Tech.',
    },
    {
      user: recruiter2._id,
      company: companies[1]._id,
      title: 'Talent Acquisition Partner',
      department: 'AI & Platform Hiring',
      phone: '+91 98201 11223',
      isVerified: true,
      bio: 'Connecting ML researchers and cloud engineers with CloudScale AI.',
    },
    {
      user: recruiter3._id,
      company: companies[2]._id,
      title: 'People Operations Manager',
      department: 'Talent & Campus',
      phone: '+91 97654 88990',
      isVerified: true,
      bio: 'Leading university placements and early-career engineering hiring at FinVerse Labs.',
    },
  ]);

  // 4. Create Sample Resume File + Record for Student 1
  const resumeDir = path.join(__dirname, '..', 'uploads', 'resumes');
  fs.mkdirSync(resumeDir, { recursive: true });
  const sampleResumeText = `ARJUN SHARMA
Bengaluru, India | arjun.sharma@careerai.app | github.com/arjunsharma | linkedin.com/in/arjunsharma

EDUCATION
B.Tech in Computer Science and Engineering — National Institute of Technology (2022 - 2026) | CGPA: 8.9/10

TECHNICAL SKILLS
Languages: JavaScript, TypeScript, Python, SQL, C++
Frontend: React, Next.js, Tailwind CSS, HTML, CSS, Redux
Backend: Node.js, Express.js, REST API, MongoDB, PostgreSQL
Tools & Cloud: Git, GitHub, Docker, AWS, Jest

EXPERIENCE
Software Engineering Intern — ByteWave Solutions (May 2025 - July 2025)
- Built modular React dashboard components and Node.js REST APIs, improving page load speed by 38%.
- Implemented JWT role-based authentication and MongoDB aggregation pipelines serving 12,000+ users.

PROJECTS
CareerAI Job Platform — Built full-stack MERN application with AI resume analysis and real-time job matching.
CloudDeploy CLI — Containerized microservice deployment tool using Docker and GitHub Actions.`;

  const sampleResumeFileName = 'Arjun_Sharma_Resume.txt';
  fs.writeFileSync(path.join(resumeDir, sampleResumeFileName), sampleResumeText, 'utf8');
  const { analysis: sampleAnalysis } = await analyzeResume({
    text: sampleResumeText,
    targetRole: 'Full Stack Developer',
  });

  const resume1 = await Resume.create({
    user: student1._id,
    fileName: sampleResumeFileName,
    fileUrl: `/uploads/resumes/${sampleResumeFileName}`,
    publicId: `resumes/${sampleResumeFileName}`,
    storageType: 'local',
    fileSize: Buffer.byteLength(sampleResumeText, 'utf8'),
    mimeType: 'text/plain',
    extractedText: sampleResumeText,
    isPrimary: true,
    analysis: sampleAnalysis,
  });

  // 5. Create Student Profiles
  const sp1 = new StudentProfile({
    user: student1._id,
    headline: 'Final Year B.Tech CSE Student | Full Stack MERN & TypeScript Developer',
    bio: 'Passionate Computer Science undergraduate building scalable SaaS products with React, Node.js, TypeScript, and MongoDB. Seeking full-time Software Engineer roles.',
    phone: '+91 98111 22334',
    location: 'Bengaluru, India',
    preferredLocations: ['Bengaluru', 'Hyderabad', 'Remote'],
    preferredJobTypes: ['Full-time', 'Internship'],
    preferredRoles: ['Full Stack Developer', 'Software Engineer', 'Frontend Engineer'],
    expectedSalary: 1200000,
    yearsOfExperience: 1,
    skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'REST API', 'Git', 'Data Structures'],
    education: [
      {
        institution: 'National Institute of Technology',
        degree: 'B.Tech',
        fieldOfStudy: 'Computer Science & Engineering',
        startYear: '2022',
        endYear: '2026',
        grade: '8.9 CGPA',
      },
    ],
    experience: [
      {
        company: 'ByteWave Solutions',
        role: 'Software Engineering Intern',
        location: 'Bengaluru',
        startDate: 'May 2025',
        endDate: 'Jul 2025',
        current: false,
        description: 'Engineered React analytics dashboards and Express REST APIs; reduced API latency by 38%.',
      },
    ],
    projects: [
      {
        title: 'DevCollab Real-Time IDE',
        description: 'Collaborative code editor using React, Node.js, and WebSockets supporting 50+ concurrent rooms.',
        techStack: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS'],
        link: 'https://github.com/example/devcollab',
      },
    ],
    certifications: ['AWS Cloud Practitioner', 'Meta Front-End Developer Certificate'],
    githubUrl: 'https://github.com/arjun-demo',
    linkedinUrl: 'https://linkedin.com/in/arjun-demo',
    portfolioUrl: 'https://arjun-demo.dev',
    activeResume: resume1._id,
  });
  sp1.calculateCompletion();
  await sp1.save();

  const sp2 = new StudentProfile({
    user: student2._id,
    headline: 'AI/ML & Data Science Graduate | Python, PyTorch, NLP',
    bio: 'Focused on applied machine learning, LLM pipelines, and scalable Python backends.',
    location: 'Hyderabad, India',
    preferredLocations: ['Hyderabad', 'Bengaluru', 'Remote'],
    preferredJobTypes: ['Full-time'],
    yearsOfExperience: 1,
    skills: ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'NLP', 'SQL', 'FastAPI', 'Docker'],
    education: [
      {
        institution: 'IIIT Hyderabad',
        degree: 'B.Tech',
        fieldOfStudy: 'Computer Science & AI',
        startYear: '2022',
        endYear: '2026',
        grade: '9.1 CGPA',
      },
    ],
  });
  sp2.calculateCompletion();
  await sp2.save();

  const sp3 = new StudentProfile({
    user: student3._id,
    headline: 'Cloud & Backend Engineer | Node.js, Go, Docker, Kubernetes',
    bio: 'Building resilient distributed backend services and automated CI/CD pipelines.',
    location: 'Pune, India',
    preferredLocations: ['Pune', 'Mumbai', 'Remote'],
    preferredJobTypes: ['Full-time', 'Contract'],
    yearsOfExperience: 2,
    skills: ['Node.js', 'Go', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'CI/CD'],
    education: [
      {
        institution: 'COEP Technological University',
        degree: 'B.Tech',
        fieldOfStudy: 'Information Technology',
        startYear: '2021',
        endYear: '2025',
        grade: '8.5 CGPA',
      },
    ],
  });
  sp3.calculateCompletion();
  await sp3.save();

  // 6. Create 14 Realistic Jobs (12 approved + 2 pending for Admin review)
  const jobsData = [
    {
      title: 'Full Stack Software Engineer (MERN)',
      company: companies[0]._id,
      recruiter: recruiter1._id,
      description: 'Join NovaPay Tech to architect customer-facing merchant dashboards and high-throughput Node.js payment APIs.',
      responsibilities: [
        'Build responsive React and TypeScript interfaces with Stripe-grade polish.',
        'Design scalable RESTful APIs in Node.js, Express, and MongoDB/PostgreSQL.',
        'Collaborate with product designers and security engineers in agile sprints.',
      ],
      requirements: [
        'Strong proficiency in JavaScript/TypeScript, React, and Node.js.',
        'Solid understanding of database indexing, JWT auth, and REST principles.',
        'Experience with Git and automated testing frameworks.',
      ],
      skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'REST API', 'Git'],
      category: 'Software Engineering',
      jobType: 'Full-time',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      experienceLevel: '0-2 years',
      minExperience: 0,
      maxExperience: 2,
      salaryMin: 1000000,
      salaryMax: 1600000,
      isFeatured: true,
      moderationStatus: 'approved',
      applicantsCount: 1,
      viewsCount: 142,
    },
    {
      title: 'Frontend Engineer — Design Systems',
      company: companies[3]._id,
      recruiter: recruiter1._id,
      description: 'Craft silky-smooth collaborative UI components, animations, and accessible design primitives for PixelCraft Studio.',
      responsibilities: [
        'Develop reusable React + Tailwind CSS component libraries.',
        'Optimize rendering performance and Framer Motion transitions.',
        'Partner with designers to translate Figma tokens into production code.',
      ],
      requirements: [
        'Hands-on experience with React, TypeScript, and modern CSS/Tailwind.',
        'Attention to visual detail, accessibility, and web performance.',
      ],
      skills: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML', 'CSS', 'Figma'],
      category: 'Frontend Development',
      jobType: 'Full-time',
      workMode: 'Remote',
      location: 'Remote',
      experienceLevel: '0-2 years',
      minExperience: 0,
      maxExperience: 2,
      salaryMin: 900000,
      salaryMax: 1400000,
      isFeatured: true,
      moderationStatus: 'approved',
      viewsCount: 98,
    },
    {
      title: 'AI / ML Engineer — LLM Workflows',
      company: companies[1]._id,
      recruiter: recruiter2._id,
      description: 'Build production RAG pipelines, prompt evaluation harnesses, and scalable inference APIs for enterprise AI agents.',
      responsibilities: [
        'Design retrieval-augmented generation and NLP evaluation pipelines.',
        'Deploy FastAPI microservices in Docker and Kubernetes clusters.',
        'Benchmark model latency, accuracy, and cost trade-offs.',
      ],
      requirements: [
        'Strong Python foundations and experience with PyTorch or LangChain.',
        'Understanding of vector search, REST APIs, and containerization.',
      ],
      skills: ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'NLP', 'LangChain', 'FastAPI', 'Docker'],
      category: 'AI & Machine Learning',
      jobType: 'Full-time',
      workMode: 'Hybrid',
      location: 'Hyderabad, India',
      experienceLevel: '0-2 years',
      minExperience: 0,
      maxExperience: 3,
      salaryMin: 1400000,
      salaryMax: 2200000,
      isFeatured: true,
      moderationStatus: 'approved',
      applicantsCount: 1,
      viewsCount: 215,
    },
    {
      title: 'Software Engineer Intern (Summer/Final Year)',
      company: companies[2]._id,
      recruiter: recruiter3._id,
      description: '6-month paid engineering internship with full-time PPO conversion opportunity at FinVerse Labs.',
      responsibilities: [
        'Ship real features across our Next.js web app and Node.js backend.',
        'Write unit and integration tests for financial analytics APIs.',
      ],
      requirements: [
        'Final year B.Tech/BE CSE or IT student with strong DSA fundamentals.',
        'Familiarity with React, Node.js, and MongoDB or SQL.',
      ],
      skills: ['React', 'Node.js', 'JavaScript', 'MongoDB', 'Data Structures', 'Git'],
      category: 'Internship',
      jobType: 'Internship',
      workMode: 'Hybrid',
      location: 'Pune, India',
      experienceLevel: 'Fresher',
      minExperience: 0,
      maxExperience: 1,
      salaryMin: 40000,
      salaryMax: 60000,
      salaryPeriod: 'month',
      isFeatured: true,
      moderationStatus: 'approved',
      viewsCount: 310,
    },
    {
      title: 'Backend Engineer — Distributed Systems',
      company: companies[4]._id,
      recruiter: recruiter2._id,
      description: 'Engineer low-latency microservices and event-driven pipelines handling millions of concurrent requests.',
      responsibilities: [
        'Design resilient APIs in Node.js or Go backed by PostgreSQL and Redis.',
        'Implement observability, rate limiting, and horizontal scaling.',
      ],
      requirements: [
        'Strong knowledge of databases, caching, and distributed systems.',
        'Experience with Docker, Kubernetes, and AWS.',
      ],
      skills: ['Node.js', 'Go', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'System Design'],
      category: 'Backend Development',
      jobType: 'Full-time',
      workMode: 'On-site',
      location: 'Chennai, India',
      experienceLevel: '2-5 years',
      minExperience: 1,
      maxExperience: 4,
      salaryMin: 1500000,
      salaryMax: 2400000,
      isFeatured: true,
      moderationStatus: 'approved',
      applicantsCount: 1,
      viewsCount: 164,
    },
    {
      title: 'Data Scientist — Predictive Analytics',
      company: companies[5]._id,
      recruiter: recruiter3._id,
      description: 'Analyze real-time EV battery telemetry and build predictive maintenance models for fleet operators.',
      responsibilities: [
        'Develop time-series forecasting and anomaly detection models.',
        'Build executive dashboards in Power BI and Python.',
      ],
      requirements: [
        'Proficiency in Python, Pandas, Scikit-learn, and SQL.',
        'Strong statistical modeling and data visualization skills.',
      ],
      skills: ['Python', 'SQL', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-learn', 'Power BI'],
      category: 'Data Science',
      jobType: 'Full-time',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      experienceLevel: '0-2 years',
      minExperience: 0,
      maxExperience: 2,
      salaryMin: 1100000,
      salaryMax: 1700000,
      isFeatured: true,
      moderationStatus: 'approved',
      viewsCount: 120,
    },
    {
      title: 'Cloud DevOps Engineer',
      company: companies[0]._id,
      recruiter: recruiter1._id,
      description: 'Automate CI/CD pipelines, Kubernetes clusters, and zero-downtime cloud infrastructure at NovaPay Tech.',
      responsibilities: [
        'Manage multi-region AWS clusters with Terraform and Kubernetes.',
        'Streamline GitHub Actions CI/CD and security scanning.',
      ],
      requirements: [
        'Hands-on experience with Linux, Docker, Kubernetes, and AWS.',
        'Scripting proficiency in Python or Bash.',
      ],
      skills: ['Linux', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Python', 'Git'],
      category: 'DevOps & Cloud',
      jobType: 'Full-time',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      experienceLevel: '2-5 years',
      minExperience: 2,
      maxExperience: 5,
      salaryMin: 1600000,
      salaryMax: 2500000,
      moderationStatus: 'approved',
      viewsCount: 89,
    },
    {
      title: 'Next.js Product Engineer',
      company: companies[2]._id,
      recruiter: recruiter3._id,
      description: 'Own end-to-end product features for our wealth analytics dashboard used by 200K+ retail investors.',
      responsibilities: [
        'Deliver high-conversion SSR pages in Next.js and TypeScript.',
        'Integrate Node.js APIs and Redis caching.',
      ],
      requirements: [
        'Strong React, Next.js, TypeScript, and Tailwind CSS portfolio.',
      ],
      skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Redis'],
      category: 'Software Engineering',
      jobType: 'Full-time',
      workMode: 'Hybrid',
      location: 'Mumbai, India',
      experienceLevel: '0-2 years',
      minExperience: 0,
      maxExperience: 2,
      salaryMin: 1000000,
      salaryMax: 1500000,
      moderationStatus: 'approved',
      viewsCount: 77,
    },
    {
      title: 'QA Automation Engineer',
      company: companies[4]._id,
      recruiter: recruiter2._id,
      description: 'Build end-to-end automated test suites using Playwright, Cypress, and Jest for enterprise cloud APIs.',
      responsibilities: [
        'Write resilient E2E and API contract test suites.',
        'Integrate automated quality gates in CI/CD pipelines.',
      ],
      requirements: [
        'Experience with JavaScript/TypeScript, Playwright or Cypress, and REST APIs.',
      ],
      skills: ['JavaScript', 'TypeScript', 'Playwright', 'Cypress', 'Jest', 'REST API', 'CI/CD'],
      category: 'QA & Testing',
      jobType: 'Full-time',
      workMode: 'Remote',
      location: 'Remote',
      experienceLevel: '0-2 years',
      minExperience: 0,
      maxExperience: 2,
      salaryMin: 800000,
      salaryMax: 1200000,
      moderationStatus: 'approved',
      viewsCount: 64,
    },
    {
      title: 'Junior Python Backend Developer',
      company: companies[1]._id,
      recruiter: recruiter2._id,
      description: 'Develop high-performance FastAPI services and PostgreSQL schemas powering AI workflow automations.',
      responsibilities: [
        'Implement asynchronous APIs with FastAPI and SQLAlchemy.',
        'Write clean unit tests and API documentation.',
      ],
      requirements: [
        'Strong Python, SQL, and REST API fundamentals.',
      ],
      skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'REST API', 'Git'],
      category: 'Backend Development',
      jobType: 'Full-time',
      workMode: 'Hybrid',
      location: 'Hyderabad, India',
      experienceLevel: 'Fresher',
      minExperience: 0,
      maxExperience: 1,
      salaryMin: 850000,
      salaryMax: 1250000,
      moderationStatus: 'approved',
      viewsCount: 112,
    },
    {
      title: 'UI/UX & Product Design Intern',
      company: companies[3]._id,
      recruiter: recruiter1._id,
      description: 'Work alongside senior product designers to prototype workflows, design systems, and user journeys.',
      responsibilities: [
        'Create wireframes, interactive Figma prototypes, and design specs.',
        'Conduct usability reviews with engineering squads.',
      ],
      requirements: [
        'Strong Figma portfolio demonstrating SaaS web design.',
      ],
      skills: ['Figma', 'UI/UX', 'HTML', 'CSS', 'Tailwind CSS'],
      category: 'Design',
      jobType: 'Internship',
      workMode: 'Remote',
      location: 'Remote',
      experienceLevel: 'Fresher',
      minExperience: 0,
      maxExperience: 1,
      salaryMin: 30000,
      salaryMax: 45000,
      salaryPeriod: 'month',
      moderationStatus: 'approved',
      viewsCount: 91,
    },
    {
      title: 'Associate Cloud Solutions Architect',
      company: companies[4]._id,
      recruiter: recruiter2._id,
      description: 'Partner with enterprise customers to architect secure, scalable cloud deployments on AWS.',
      responsibilities: [
        'Design cloud reference architectures and migration blueprints.',
        'Optimize workloads for security, reliability, and cost.',
      ],
      requirements: [
        'AWS knowledge, networking fundamentals, Linux, and Docker.',
      ],
      skills: ['AWS', 'Linux', 'Docker', 'System Design', 'Microservices'],
      category: 'DevOps & Cloud',
      jobType: 'Full-time',
      workMode: 'On-site',
      location: 'Noida, India',
      experienceLevel: '0-2 years',
      minExperience: 0,
      maxExperience: 2,
      salaryMin: 1100000,
      salaryMax: 1650000,
      moderationStatus: 'approved',
      viewsCount: 55,
    },
    // 2 Pending Jobs for Admin Approval Demonstration
    {
      title: 'Graduate Software Engineer — Platform Core',
      company: companies[0]._id,
      recruiter: recruiter1._id,
      description: 'Newly submitted graduate engineering role awaiting administrator review before going live.',
      responsibilities: ['Build core backend services and developer tooling.'],
      requirements: ['B.Tech CSE/IT 2026 graduate with strong DSA and Node.js/Java skills.'],
      skills: ['Node.js', 'TypeScript', 'PostgreSQL', 'Data Structures', 'Docker'],
      category: 'Software Engineering',
      jobType: 'Full-time',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      experienceLevel: 'Fresher',
      minExperience: 0,
      maxExperience: 1,
      salaryMin: 1100000,
      salaryMax: 1500000,
      moderationStatus: 'pending',
    },
    {
      title: 'AI Research Intern — Computer Vision',
      company: companies[5]._id,
      recruiter: recruiter3._id,
      description: 'Research internship focused on real-time road safety and edge vision models.',
      responsibilities: ['Train and quantize PyTorch vision models for edge hardware.'],
      requirements: ['Python, PyTorch, OpenCV, and Deep Learning coursework.'],
      skills: ['Python', 'PyTorch', 'Deep Learning', 'Machine Learning'],
      category: 'AI & Machine Learning',
      jobType: 'Internship',
      workMode: 'On-site',
      location: 'Bengaluru, India',
      experienceLevel: 'Fresher',
      minExperience: 0,
      maxExperience: 1,
      salaryMin: 35000,
      salaryMax: 50000,
      salaryPeriod: 'month',
      moderationStatus: 'pending',
    },
  ];

  const createdJobs = await Job.create(jobsData);

  // 7. Create Sample Applications & Interviews
  const app1 = await Application.create({
    job: createdJobs[0]._id,
    student: student1._id,
    studentProfile: sp1._id,
    recruiter: recruiter1._id,
    company: companies[0]._id,
    resume: resume1._id,
    resumeUrl: resume1.fileUrl,
    resumeFileName: resume1.fileName,
    coverLetter: 'I built full-stack MERN and TypeScript apps during my internship and would love to contribute to NovaPay Tech.',
    status: 'Interview',
    matchScore: 94,
    statusHistory: [
      { status: 'Applied', note: 'Application submitted', updatedBy: student1._id },
      { status: 'Shortlisted', note: 'Strong MERN & TypeScript profile', updatedBy: recruiter1._id },
      { status: 'Interview', note: 'Technical Round 1 scheduled', updatedBy: recruiter1._id },
    ],
  });

  await Application.create([
    {
      job: createdJobs[2]._id,
      student: student2._id,
      studentProfile: sp2._id,
      recruiter: recruiter2._id,
      company: companies[1]._id,
      coverLetter: 'Excited to bring my PyTorch and NLP experience to CloudScale AI.',
      status: 'Shortlisted',
      matchScore: 92,
      statusHistory: [
        { status: 'Applied', note: 'Application submitted', updatedBy: student2._id },
        { status: 'Shortlisted', note: 'Top AI/ML match', updatedBy: recruiter2._id },
      ],
    },
    {
      job: createdJobs[4]._id,
      student: student3._id,
      studentProfile: sp3._id,
      recruiter: recruiter2._id,
      company: companies[4]._id,
      coverLetter: 'Experienced in Node.js, Go, and Kubernetes production workloads.',
      status: 'Under Review',
      matchScore: 89,
      statusHistory: [
        { status: 'Applied', note: 'Application submitted', updatedBy: student3._id },
        { status: 'Under Review', note: 'Reviewing backend portfolio', updatedBy: recruiter2._id },
      ],
    },
  ]);

  const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  await Interview.create({
    application: app1._id,
    job: createdJobs[0]._id,
    student: student1._id,
    recruiter: recruiter1._id,
    company: companies[0]._id,
    scheduledAt: futureDate,
    durationMinutes: 45,
    mode: 'Video',
    meetingLink: 'https://meet.careerai.app/novapay-tech-round1',
    round: 'Technical Round 1',
    notes: 'Focus on React state management, REST API design, and MongoDB indexing.',
    status: 'Scheduled',
  });

  // 8. Saved Jobs for Arjun
  await SavedJob.create([
    { user: student1._id, job: createdJobs[1]._id },
    { user: student1._id, job: createdJobs[3]._id },
  ]);

  // 9. Notifications
  await Notification.create([
    {
      user: student1._id,
      type: 'interview',
      title: 'Interview Scheduled with NovaPay Tech',
      message: 'Your Technical Round 1 video interview for Full Stack Software Engineer (MERN) is scheduled.',
      link: '/student/applications',
      isRead: false,
    },
    {
      user: student1._id,
      type: 'system',
      title: 'Resume Analysis Complete',
      message: `Your primary resume scored ${sampleAnalysis.score}% overall with ${sampleAnalysis.extractedSkills.length} verified skills.`,
      link: '/student/resume-analyzer',
      isRead: false,
    },
    {
      user: recruiter1._id,
      type: 'application',
      title: 'New High-Match Applicant',
      message: 'Arjun Sharma applied for Full Stack Software Engineer (MERN) with a 94% match score.',
      link: '/recruiter/applicants',
      isRead: false,
    },
  ]);

  // 10. Sample Chat History
  await ChatMessage.create([
    {
      user: student1._id,
      role: 'user',
      content: 'How can I prepare for Full Stack MERN interviews in 4 weeks?',
      contextType: 'career_assistant',
    },
    {
      user: student1._id,
      role: 'assistant',
      content:
        '### 4-Week MERN Interview Sprint\n- **Week 1:** Core JavaScript (closures, event loop, promises) & TypeScript.\n- **Week 2:** React hooks, rendering optimization, and state architecture.\n- **Week 3:** Node.js/Express security, JWT auth, and MongoDB indexing.\n- **Week 4:** Mock interviews & system design basics in **Interview Prep**.',
      contextType: 'career_assistant',
      metadata: { mode: 'demo' },
    },
  ]);

  // 11. Sample Platform Reports for Admin
  await Report.create([
    {
      reporter: student2._id,
      targetType: 'job',
      targetId: createdJobs[11]._id,
      targetTitle: createdJobs[11].title,
      reason: 'Unclear salary range details',
      description: 'Requested clarification on bonus breakdown in job description.',
      status: 'open',
    },
  ]);

  console.log('CareerAI database seeded successfully!');
  console.log('Demo Credentials (Password for all: Password@123):');
  console.log('  Student:   arjun.sharma@careerai.app');
  console.log('  Recruiter: ananya.iyer@careerai.app');
  console.log('  Admin:     admin@careerai.app');

  await mongoose.connection.close();
};

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = seedDatabase;
