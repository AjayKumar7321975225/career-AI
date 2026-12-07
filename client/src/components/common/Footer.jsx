import { Link } from 'react-router-dom';
import { Github, Globe, Linkedin, Mail, Twitter } from 'lucide-react';
import BrandLogo from './BrandLogo';

const Footer = () => {
  return (
    <footer className="bg-[#101828] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo light />
            <p className="text-sm text-slate-400 leading-relaxed">
              An AI-powered career development and intelligent recruitment platform helping students launch high-impact tech careers.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-[#635BFF] text-slate-300 hover:text-white transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-[#635BFF] text-slate-300 hover:text-white transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-[#635BFF] text-slate-300 hover:text-white transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="mailto:support@careerai.app"
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-[#635BFF] text-slate-300 hover:text-white transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">For Candidates</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/jobs" className="hover:text-[#22D3EE] transition-colors">Browse All Jobs</Link></li>
              <li><Link to="/companies" className="hover:text-[#22D3EE] transition-colors">Top Hiring Companies</Link></li>
              <li><Link to="/student/resume-analyzer" className="hover:text-[#22D3EE] transition-colors">AI Resume Analyzer</Link></li>
              <li><Link to="/student/assistant" className="hover:text-[#22D3EE] transition-colors">AI Career Assistant</Link></li>
              <li><Link to="/student/interview-prep" className="hover:text-[#22D3EE] transition-colors">Interview Preparation</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">For Recruiters</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/register" className="hover:text-[#22D3EE] transition-colors">Create Recruiter Account</Link></li>
              <li><Link to="/recruiter/post-job" className="hover:text-[#22D3EE] transition-colors">Post a Job Opening</Link></li>
              <li><Link to="/recruiter/candidates" className="hover:text-[#22D3EE] transition-colors">Search Talent Pool</Link></li>
              <li><Link to="/recruiter/applicants" className="hover:text-[#22D3EE] transition-colors">Applicant Pipeline</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/resources" className="hover:text-[#22D3EE] transition-colors">Career Resources</Link></li>
              <li><Link to="/about" className="hover:text-[#22D3EE] transition-colors">About CareerAI</Link></li>
              <li><Link to="/login" className="hover:text-[#22D3EE] transition-colors">Sign In</Link></li>
              <li className="flex items-center gap-2 text-slate-400 pt-1">
                <Globe className="w-4 h-4 text-[#22D3EE]" />
                <span>Built for B.Tech CSE Final Year Project</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} CareerAI Platform. All rights reserved.</p>
          <p>Powered by MERN Stack, Tailwind CSS &amp; Intelligent Career Matching</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
