import { Link } from 'react-router-dom';
import { Award, Cpu, Database, Lock, Sparkles, Layers } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#635BFF] dark:text-[#22D3EE]">
          About CareerAI
        </span>
        <h1 className="font-display text-4xl font-bold text-[#101828] dark:text-white mt-2">
          Reimagining Campus &amp; Early-Career Hiring with Transparent AI
        </h1>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          CareerAI is a full-stack MERN + AI Career Development &amp; Recruitment Platform designed as a Final Year
          B.Tech Computer Science Engineering project. It bridges the gap between university talent and technology
          recruiters using explainable job matching, automated PDF resume diagnostics, skill gap roadmaps, and AI
          interview coaching.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Cpu,
            title: 'Explainable AI Matching',
            desc: 'Transparent weighted scoring across skills, experience, location, and education—never opaque black-box numbers.',
          },
          {
            icon: Database,
            title: 'Production MERN Architecture',
            desc: 'Built on MongoDB, Mongoose schemas with compound indexes, Express REST APIs, and React + Tailwind CSS.',
          },
          {
            icon: Lock,
            title: 'Role-Based Security',
            desc: 'JWT authentication, bcrypt password hashing, protected APIs, and dedicated Student, Recruiter, and Admin workspaces.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="saas-card p-6 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#635BFF] dark:text-[#22D3EE] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-[#101828] dark:text-white">{card.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="saas-card p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#635BFF] dark:text-[#22D3EE]">
            <Layers className="w-4 h-4" />
            Technology Stack
          </div>
          <h2 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Engineered Like a Modern SaaS Product
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Every workflow—from PDF parsing and Recharts analytics to recruiter interview scheduling and admin
            content moderation—is backed by real MongoDB persistence and REST endpoints.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Recharts', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Cloudinary', 'OpenAI / Gemini'].map(
              (tech) => (
                <span
                  key={tech}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  {tech}
                </span>
              )
            )}
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-gradient-to-br from-[#101828] to-[#312E81] text-white space-y-4">
          <div className="flex items-center gap-2 text-[#22D3EE] text-sm font-semibold">
            <Award className="w-5 h-5" />
            Three Dedicated Portals
          </div>
          <ul className="space-y-2.5 text-sm text-slate-200">
            <li>• <strong>Student Portal:</strong> AI Resume Analyzer, Skill Gap, Career Assistant, Interview Prep, Application Tracker.</li>
            <li>• <strong>Recruiter Portal:</strong> Job Publishing, Candidate Search, Applicant Pipeline, Interview Scheduler, Analytics.</li>
            <li>• <strong>Admin Portal:</strong> User Moderation, Job Approvals, Platform Reports, System-wide Analytics.</li>
          </ul>
          <Link to="/register" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#22D3EE] text-[#101828] font-semibold text-sm">
            <Sparkles className="w-4 h-4" />
            Get Started Free
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
