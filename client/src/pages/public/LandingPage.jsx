import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  Layers,
  MapPin,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import JobCard from '../../components/jobs/JobCard';
import { JobCardSkeleton } from '../../components/common/Skeleton';
import { getInitials } from '../../utils/formatters';

const FAQS = [
  {
    q: 'How does the CareerAI Resume Analyzer calculate my ATS score?',
    a: 'Our backend extracts text from your uploaded PDF/DOCX resume, detects verified technical skills, evaluates formatting, measurable impact metrics, and section completeness, and compares your profile against target role benchmarks or live job descriptions.',
  },
  {
    q: 'Is the AI Job Recommendation engine transparent?',
    a: 'Yes. Every match score breaks down exact percentages across Skill Overlap (55%), Experience Alignment (20%), Location/Remote Preference (15%), and Education/Role Fit (10%)—plus shows which skills matched and which to learn next.',
  },
  {
    q: 'Can recruiters schedule interviews directly through CareerAI?',
    a: 'Yes! Recruiters can shortlist applicants, update pipeline stages from Applied to Selected, and schedule video/in-person interviews with automatic in-app and email notifications.',
  },
  {
    q: 'Does CareerAI work if an external OpenAI or Gemini API key is not configured?',
    a: 'Yes. When an API key is provided in server/.env, CareerAI uses the live LLM API. When unconfigured, it clearly notifies you and runs an intelligent deterministic Demo Mode so every workflow stays testable.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Aarav Kulkarni',
    role: 'SDE-1 at NovaPay Tech',
    quote:
      'CareerAI’s Skill Gap Analysis highlighted that I was missing Docker and TypeScript for full-stack roles. Two weeks after updating my resume, I landed three shortlists.',
  },
  {
    name: 'Meera Krishnan',
    role: 'ML Engineer at CloudScale AI',
    quote:
      'The AI Interview Prep module gave me structured feedback on my PyTorch and system design answers—it felt like having a senior engineer mentor available 24/7.',
  },
  {
    name: 'Siddharth Rao',
    role: 'Engineering Recruiter',
    quote:
      'Transparent match scores save our hiring team hours every week. We can filter applicants by verified skills and schedule interviews in two clicks.',
  },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('all');
  const [landingData, setLandingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const fetchLanding = async () => {
      try {
        const { data } = await api.get('/jobs/landing');
        setLandingData(data);
      } catch (err) {
        console.error('Failed to load landing data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLanding();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (location.trim()) params.set('location', location.trim());
    if (category && category !== 'all') params.set('category', category);
    navigate(`/jobs?${params.toString()}`);
  };

  const stats = [
    {
      label: 'Active Opportunities',
      value: `${landingData?.stats?.totalJobs ?? 12}+`,
      icon: Briefcase,
      color: 'text-[#635BFF] bg-indigo-50 dark:bg-indigo-950/60',
    },
    {
      label: 'Registered Students',
      value: `${landingData?.stats?.totalStudents ?? 100}+`,
      icon: Users,
      color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60 dark:text-[#22D3EE]',
    },
    {
      label: 'Hiring Companies',
      value: `${landingData?.stats?.totalCompanies ?? 6}+`,
      icon: Building2,
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60',
    },
    {
      label: 'AI Match Accuracy',
      value: '94%',
      icon: TrendingUp,
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60',
    },
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-[#101828] text-white pt-16 pb-24 lg:pt-24 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-[#635BFF]/30 blur-3xl" />
          <div className="absolute top-1/3 right-0 w-96 h-96 rounded-full bg-[#22D3EE]/20 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-medium text-[#22D3EE] mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Career Intelligence &amp; Talent Matching
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
              Build Your Future.{' '}
              <span className="bg-gradient-to-r from-[#818CF8] via-[#22D3EE] to-emerald-300 bg-clip-text text-transparent">
                Find Your Dream Career.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              CareerAI combines transparent skill-based job recommendations, instant ATS resume analysis,
              and an interactive AI career coach to take you from campus to offer letter.
            </p>
          </motion.div>

          {/* Hero Job Search Bar */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="mt-10 max-w-5xl mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-3 rounded-2xl shadow-2xl border border-white/20 grid grid-cols-1 md:grid-cols-12 gap-2.5"
          >
            <div className="md:col-span-5 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Job title, skills (React, Python)..."
                className="w-full bg-transparent text-sm text-[#101828] dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or Remote"
                className="w-full bg-transparent text-sm text-[#101828] dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <Layers className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-transparent text-sm text-[#101828] dark:text-white focus:outline-none"
              >
                <option value="all" className="dark:bg-slate-900">All Categories</option>
                <option value="Software Engineering" className="dark:bg-slate-900">Software Eng</option>
                <option value="Frontend Development" className="dark:bg-slate-900">Frontend</option>
                <option value="Backend Development" className="dark:bg-slate-900">Backend</option>
                <option value="AI & Machine Learning" className="dark:bg-slate-900">AI &amp; ML</option>
                <option value="Data Science" className="dark:bg-slate-900">Data Science</option>
                <option value="Internship" className="dark:bg-slate-900">Internship</option>
              </select>
            </div>

            <button type="submit" className="md:col-span-2 btn-primary justify-center !py-3">
              Explore Jobs
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300">
            <span>Popular searches:</span>
            {['React', 'Node.js', 'Python', 'Internship', 'Remote'].map((tag) => (
              <Link
                key={tag}
                to={`/jobs?q=${encodeURIComponent(tag)}`}
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition-colors"
              >
                {tag}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Animated Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="saas-card p-5 sm:p-6 flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#635BFF] dark:text-[#22D3EE]">
              Curated Opportunities
            </span>
            <h2 className="font-display text-3xl font-bold text-[#101828] dark:text-white mt-1">
              Featured Job Openings
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Verified roles from fast-growing technology companies hiring right now.
            </p>
          </div>
          <Link to="/jobs" className="btn-secondary self-start sm:self-auto">
            View All Jobs
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? [1, 2, 3, 4, 5, 6].map((i) => <JobCardSkeleton key={i} />)
            : (landingData?.featuredJobs || []).map((job) => (
                <JobCard key={job._id} job={job} showMatch={false} />
              ))}
        </div>
      </section>

      {/* Top Hiring Companies */}
      <section className="bg-white dark:bg-slate-900/60 border-y border-slate-200/80 dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#635BFF] dark:text-[#22D3EE]">
                Trusted Employers
              </span>
              <h2 className="font-display text-3xl font-bold text-[#101828] dark:text-white mt-1">
                Top Hiring Companies
              </h2>
            </div>
            <Link to="/companies" className="text-sm font-semibold text-[#635BFF] dark:text-[#22D3EE] hover:underline">
              Explore all companies &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(landingData?.topCompanies || []).slice(0, 6).map((company) => (
              <Link
                key={company._id}
                to={`/jobs?companyId=${company._id}`}
                className="saas-card p-5 flex items-center justify-between gap-4 hover:border-[#635BFF]/40 hover:shadow-md"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#101828] to-[#635BFF] text-white font-bold flex items-center justify-center shrink-0">
                    {getInitials(company.name)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-[#101828] dark:text-white truncate">{company.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {company.industry} • {company.headquarters}
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE] shrink-0">
                  {company.openJobs || 0} open
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#635BFF] dark:text-[#22D3EE]">
            Seamless Workflow
          </span>
          <h2 className="font-display text-3xl font-bold text-[#101828] dark:text-white mt-2">
            How CareerAI Works
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Three intelligent steps from building your profile to acing your technical interviews.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Build Profile & Upload Resume',
              desc: 'Upload your PDF resume to extract skills automatically and receive an instant ATS compatibility score.',
              icon: FileSearch,
            },
            {
              step: '02',
              title: 'Get Transparent AI Matches',
              desc: 'Discover roles ranked by weighted skill overlap, experience alignment, and location fit with clear explanations.',
              icon: Target,
            },
            {
              step: '03',
              title: 'Prep with AI & Track Offers',
              desc: 'Use the AI Career Assistant and Interview Prep simulator, then track every application milestone in real time.',
              icon: Award,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="saas-card p-7 relative overflow-hidden">
                <span className="text-5xl font-display font-extrabold text-slate-100 dark:text-slate-800/80 absolute top-4 right-5">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-[#635BFF] dark:text-[#22D3EE] flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#101828] dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI Resume Analyzer Promo Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-[#101828] via-[#1E1B4B] to-[#312E81] text-white p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-2xl">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-[#22D3EE] text-xs font-semibold">
              <Bot className="w-4 h-4" />
              AI Resume Intelligence
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              Know Your Resume Score Before Recruiters Do.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Upload your PDF resume and compare it directly against live job requirements. Spot missing keywords,
              strengthen impact bullets, and boost your ATS ranking in seconds.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                'Instant PDF text & skill extraction',
                'ATS score & section-by-section breakdown',
                'Target job requirement gap comparison',
                'Actionable bullet-point improvements',
              ].map((pt) => (
                <div key={pt} className="flex items-center gap-2 text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#22D3EE] shrink-0" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                to="/student/resume-analyzer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#22D3EE] text-[#101828] font-semibold text-sm hover:bg-cyan-300 transition-colors"
              >
                Analyze My Resume
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition-colors"
              >
                Create Free Account
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-300">Sample ATS Diagnostic</p>
                  <p className="font-display font-bold text-lg">Full Stack Engineer</p>
                </div>
                <div className="w-16 h-16 rounded-2xl bg-[#22D3EE]/20 border border-[#22D3EE]/40 flex flex-col items-center justify-center">
                  <span className="text-xl font-extrabold text-[#22D3EE]">88%</span>
                  <span className="text-[10px] text-slate-300">Score</span>
                </div>
              </div>
              <div className="space-y-2.5 text-xs">
                {[
                  { label: 'Keywords Match', pct: 92 },
                  { label: 'Quantified Impact', pct: 84 },
                  { label: 'Formatting & ATS', pct: 95 },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-200">{bar.label}</span>
                      <span className="font-semibold text-[#22D3EE]">{bar.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#635BFF] to-[#22D3EE]"
                        style={{ width: `${bar.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
                {['React', 'Node.js', 'TypeScript', 'MongoDB', '+Docker'].map((s) => (
                  <span
                    key={s}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                      s.startsWith('+')
                        ? 'bg-amber-400/20 text-amber-200 border border-amber-400/30'
                        : 'bg-white/10 text-slate-100'
                    }`}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white dark:bg-slate-900/60 border-y border-slate-200/80 dark:border-slate-800 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#635BFF] dark:text-[#22D3EE]">
              Success Stories
            </span>
            <h2 className="font-display text-3xl font-bold text-[#101828] dark:text-white mt-2">
              Loved by Students &amp; Recruiters
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="saas-card p-6 flex flex-col justify-between">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#635BFF] to-[#22D3EE] text-white text-xs font-bold flex items-center justify-center">
                    {getInitials(t.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#101828] dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#635BFF] dark:text-[#22D3EE]">
            Questions &amp; Answers
          </span>
          <h2 className="font-display text-3xl font-bold text-[#101828] dark:text-white mt-2">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="saas-card overflow-hidden">
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#101828] dark:text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#635BFF]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
