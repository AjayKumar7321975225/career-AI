import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  BadgeCheck,
} from 'lucide-react';
import { formatRelativeDate, formatSalary, getInitials } from '../../utils/formatters';
import { getAssetUrl } from '../../services/api';

const JobCard = ({ job, onToggleSave, showMatch = true }) => {
  const companyName = job.company?.name || 'Hiring Company';
  const companyLogo = job.company?.logo ? getAssetUrl(job.company.logo) : '';

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      className="saas-card p-6 flex flex-col justify-between hover:border-[#635BFF]/40 dark:hover:border-[#22D3EE]/40 hover:shadow-lg"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {companyLogo ? (
              <img
                src={companyLogo}
                alt={companyName}
                className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#101828] to-[#635BFF] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                {getInitials(companyName)}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  {companyName}
                </span>
                {job.company?.isVerified && (
                  <BadgeCheck className="w-3.5 h-3.5 text-[#635BFF] dark:text-[#22D3EE] shrink-0" />
                )}
              </div>
              <Link
                to={`/jobs/${job._id}`}
                className="block font-display font-semibold text-base text-[#101828] dark:text-white hover:text-[#635BFF] dark:hover:text-[#22D3EE] transition-colors truncate mt-0.5"
              >
                {job.title}
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showMatch && typeof job.matchPercentage === 'number' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/70 dark:text-[#22D3EE] border border-indigo-200/70 dark:border-indigo-800/70">
                <Sparkles className="w-3 h-3" />
                {job.matchPercentage}% Match
              </span>
            )}
            {onToggleSave && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onToggleSave(job._id);
                }}
                aria-label="Save job"
                className={`p-2 rounded-xl border transition-colors ${
                  job.isSaved
                    ? 'bg-indigo-50 border-[#635BFF]/40 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-[#635BFF] dark:hover:text-[#22D3EE]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${job.isSaved ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {job.location} ({job.workMode})
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            {job.jobType} • {job.experienceLevel}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {formatRelativeDate(job.createdAt)}
          </span>
        </div>

        {job.skills?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="px-2 py-1 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400">
                +{job.skills.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-400">Compensation</p>
          <p className="text-sm font-semibold text-[#101828] dark:text-white">
            {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {job.hasApplied ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Applied
            </span>
          ) : null}
          <Link to={`/jobs/${job._id}`} className="btn-primary !py-2 !px-4 !text-xs">
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default JobCard;
