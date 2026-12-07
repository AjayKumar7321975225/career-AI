import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Building2, ExternalLink, MapPin, Search, Users } from 'lucide-react';
import api, { getAssetUrl } from '../../services/api';
import { getInitials } from '../../utils/formatters';
import { JobCardSkeleton } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';

const CompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [q, setQ] = useState('');
  const [industry, setIndustry] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadCompanies = async (search = q, ind = industry) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (ind !== 'all') params.set('industry', ind);
      const { data } = await api.get(`/companies?${params.toString()}`);
      setCompanies(data.companies || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    loadCompanies(q, industry);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#635BFF] dark:text-[#22D3EE]">
          Employer Directory
        </span>
        <h1 className="font-display text-3xl font-bold text-[#101828] dark:text-white mt-1">
          Explore Hiring Companies
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Discover engineering-driven startups and enterprises actively hiring on CareerAI.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="saas-card p-3 mb-8 grid grid-cols-1 md:grid-cols-12 gap-2.5">
        <div className="md:col-span-6 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search company name, location, or industry..."
            className="w-full bg-transparent text-sm focus:outline-none text-[#101828] dark:text-white"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={industry}
            onChange={(e) => {
              setIndustry(e.target.value);
              loadCompanies(q, e.target.value);
            }}
            className="input-field"
          >
            <option value="all">All Industries</option>
            <option value="FinTech">FinTech &amp; Payments</option>
            <option value="Artificial Intelligence">Artificial Intelligence &amp; Cloud</option>
            <option value="SaaS">SaaS &amp; Design Tools</option>
            <option value="Cloud">Cloud Infrastructure</option>
            <option value="CleanTech">CleanTech &amp; IoT</option>
          </select>
        </div>
        <button type="submit" className="md:col-span-2 btn-primary justify-center">
          Search
        </button>
      </form>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies found"
          description="Try clearing your search query or selecting another industry."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((c) => (
            <div key={c._id} className="saas-card p-6 flex flex-col justify-between hover:border-[#635BFF]/40">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    {c.logo ? (
                      <img src={getAssetUrl(c.logo)} alt={c.name} className="w-12 h-12 rounded-xl object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#101828] to-[#635BFF] text-white font-bold flex items-center justify-center">
                        {getInitials(c.name)}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
                          {c.name}
                        </h3>
                        {c.isVerified && <BadgeCheck className="w-4 h-4 text-[#635BFF]" />}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{c.industry}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]">
                    {c.openJobs} jobs
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                  {c.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {c.headquarters}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {c.size} employees
                  </span>
                </div>

                {c.techStack?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {c.techStack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                {c.website ? (
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#635BFF]"
                  >
                    Website <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span />
                )}
                <Link to={`/jobs?companyId=${c._id}`} className="btn-primary !py-2 !px-4 !text-xs">
                  View Open Roles
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompaniesPage;
