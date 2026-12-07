import { useEffect, useState } from 'react';
import { Compass, Download, ExternalLink, MapPin, Search } from 'lucide-react';
import api, { getAssetUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { getInitials } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const RecruiterCandidatesPage = () => {
  const toast = useToast();
  const [candidates, setCandidates] = useState([]);
  const [q, setQ] = useState('');
  const [skill, setSkill] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);

  const search = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (skill.trim()) params.set('skill', skill.trim());
      if (location.trim()) params.set('location', location.trim());
      const { data } = await api.get(`/recruiter/candidates?${params.toString()}`);
      setCandidates(data.candidates || []);
    } catch {
      toast.error('Failed to search candidates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search();
  }, []);

  if (loading && candidates.length === 0) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
          Search Talent Pool
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Discover verified students and graduates filtered by skills and location.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
        className="saas-card p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2.5"
      >
        <div className="md:col-span-5 flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, headline, or keyword..."
            className="w-full bg-transparent text-sm focus:outline-none text-[#101828] dark:text-white"
          />
        </div>
        <div className="md:col-span-3">
          <input
            type="text"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="Skill (e.g. Python, React)"
            className="input-field"
          />
        </div>
        <div className="md:col-span-2">
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location"
            className="input-field"
          />
        </div>
        <button type="submit" className="md:col-span-2 btn-primary justify-center">
          Search
        </button>
      </form>

      {candidates.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No candidates found"
          description="Try broadening your skill or location search criteria."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {candidates.map((c) => (
            <div key={c._id} className="saas-card p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#22D3EE] text-white font-bold flex items-center justify-center shrink-0">
                      {getInitials(c.user?.name)}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
                        {c.user?.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{c.headline}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]">
                    {c.profileCompletion}% Profile
                  </span>
                </div>

                {c.location && (
                  <p className="mt-3 text-xs text-slate-500 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {c.location} • {c.yearsOfExperience || 0} yrs exp
                  </p>
                )}

                {c.bio && (
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{c.bio}</p>
                )}

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(c.skills || []).slice(0, 7).map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs">
                  {c.githubUrl && (
                    <a href={c.githubUrl} target="_blank" rel="noreferrer" className="text-[#635BFF] inline-flex items-center gap-1 hover:underline">
                      GitHub <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {c.linkedinUrl && (
                    <a href={c.linkedinUrl} target="_blank" rel="noreferrer" className="text-[#635BFF] inline-flex items-center gap-1 hover:underline">
                      LinkedIn <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                {c.activeResume?.fileUrl && (
                  <a
                    href={getAssetUrl(c.activeResume.fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="btn-secondary !py-1.5 !px-3 !text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Resume
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecruiterCandidatesPage;
