import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Bot, CheckCircle2, Code2, FileSearch, MessageSquareCode, Target } from 'lucide-react';

const GUIDES = [
  {
    category: 'Resume & ATS',
    title: 'How to Beat Applicant Tracking Systems (ATS) in 2026',
    readTime: '6 min read',
    summary:
      'Structure clean single-column resumes, mirror role-specific technical keywords, and quantify engineering impact with measurable metrics.',
    bullets: [
      'Start every project bullet with an action verb (Architected, Reduced, Automated).',
      'Include live deployment links and GitHub repositories for verification.',
      'Target 75%+ keyword overlap with the job description.',
    ],
    ctaLabel: 'Open AI Resume Analyzer',
    ctaTo: '/student/resume-analyzer',
  },
  {
    category: 'Technical Prep',
    title: 'DSA & System Design Blueprint for Final Year CSE Placements',
    readTime: '8 min read',
    summary:
      'Balance LeetCode pattern mastery with real-world backend architecture concepts like caching, indexing, and JWT security.',
    bullets: [
      'Master Sliding Window, Two Pointers, Trees, Graphs, and Dynamic Programming.',
      'Understand SQL vs MongoDB schema trade-offs and compound indexing.',
      'Practice explaining time & space complexity aloud.',
    ],
    ctaLabel: 'Practice Technical Interviews',
    ctaTo: '/student/interview-prep',
  },
  {
    category: 'Career Strategy',
    title: 'Closing Your Skill Gaps with Targeted Learning Sprints',
    readTime: '5 min read',
    summary:
      'Instead of learning random frameworks, benchmark your current skillset against your target role and close the top 3 gaps first.',
    bullets: [
      'Pair TypeScript + Docker with MERN stack projects for higher shortlist rates.',
      'Build one end-to-end deployed project with CI/CD tests.',
      'Document architecture decisions in clear READMEs.',
    ],
    ctaLabel: 'Run Skill Gap Analysis',
    ctaTo: '/student/skill-gap',
  },
];

const ResourcesPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const categories = ['All', 'Resume & ATS', 'Technical Prep', 'Career Strategy'];
  const visible = selectedCategory === 'All' ? GUIDES : GUIDES.filter((g) => g.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#635BFF] dark:text-[#22D3EE]">
            Learning &amp; Prep Hub
          </span>
          <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white mt-1">
            Career Development Resources
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Curated playbooks, interview blueprints, and AI-powered tools built to accelerate your placement journey.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-[#635BFF] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Quick AI Tools Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { title: 'AI Resume Analyzer', desc: 'Upload PDF & score ATS fit', icon: FileSearch, to: '/student/resume-analyzer' },
          { title: 'Skill Gap Analysis', desc: 'Compare skills vs job market', icon: Target, to: '/student/skill-gap' },
          { title: 'AI Career Assistant', desc: '24/7 personalized roadmaps', icon: Bot, to: '/student/assistant' },
          { title: 'Interview Simulator', desc: 'Tech & HR feedback engine', icon: MessageSquareCode, to: '/student/interview-prep' },
        ].map((tool) => {
          const Icon = tool.icon;
          return (
            <Link key={tool.title} to={tool.to} className="saas-card p-5 hover:border-[#635BFF]/40 group">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#635BFF] dark:text-[#22D3EE] flex items-center justify-center mb-3">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-[#101828] dark:text-white group-hover:text-[#635BFF] transition-colors">
                {tool.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{tool.desc}</p>
            </Link>
          );
        })}
      </div>

      {/* Guides */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {visible.map((guide) => (
          <div key={guide.title} className="saas-card p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-[#635BFF] dark:text-[#22D3EE] font-semibold">
                  {guide.category}
                </span>
                <span className="text-slate-400 inline-flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> {guide.readTime}
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white leading-snug">
                {guide.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{guide.summary}</p>
              <ul className="space-y-2 pt-1">
                {guide.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link to={guide.ctaTo} className="mt-6 btn-secondary justify-center w-full !text-xs">
              {guide.ctaLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>

      {/* Coding Checklist Banner */}
      <div className="saas-card p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-r from-slate-900 to-[#1E1B4B] text-white border-0">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
            <Code2 className="w-6 h-6 text-[#22D3EE]" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold">Ready to test your skills on live jobs?</h3>
            <p className="text-sm text-slate-300 mt-1">
              Explore curated roles filtered by your exact tech stack and experience level.
            </p>
          </div>
        </div>
        <Link to="/jobs" className="btn-primary !bg-[#22D3EE] !text-[#101828] hover:!bg-cyan-300 shrink-0">
          Browse Live Jobs
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default ResourcesPage;
