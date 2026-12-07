import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Target, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const SkillGapPage = () => {
  const toast = useToast();
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalysis = async (role = targetRole) => {
    setLoading(true);
    try {
      const res = await api.get(`/student/skill-gap?targetRole=${encodeURIComponent(role)}`);
      setData(res.data);
    } catch {
      toast.error('Failed to load skill gap analysis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalysis(targetRole);
  }, [targetRole]);

  if (loading && !data) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white flex items-center gap-2">
            <Target className="w-6 h-6 text-[#635BFF]" />
            Skill Gap Analysis &amp; Learning Roadmap
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Compare your current profile &amp; resume skills against industry benchmarks and live jobs.
          </p>
        </div>

        <select
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          className="input-field !w-auto"
        >
          {(data?.availableRoles || ['Full Stack Developer']).map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="saas-card p-6 bg-gradient-to-br from-[#635BFF] to-[#4F46E5] text-white border-0">
          <p className="text-xs uppercase tracking-wider opacity-80">Role Readiness Score</p>
          <p className="font-display text-4xl font-extrabold mt-2">{data?.readinessScore || 0}%</p>
          <p className="text-xs opacity-90 mt-1">Target: {targetRole}</p>
        </div>

        <div className="saas-card p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Matched Skills</p>
          <p className="font-display text-3xl font-bold text-emerald-600 mt-2">
            {data?.matchedSkills?.length || 0}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {(data?.matchedSkills || []).slice(0, 5).map((s) => (
              <span key={s} className="px-2 py-0.5 rounded-md text-[11px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-medium">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="saas-card p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Priority Skill Gaps</p>
          <p className="font-display text-3xl font-bold text-amber-600 mt-2">
            {data?.missingSkills?.length || 0}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {(data?.missingSkills || []).slice(0, 5).map((s) => (
              <span key={s} className="px-2 py-0.5 rounded-md text-[11px] bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 font-medium">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="saas-card p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display font-bold text-lg text-[#101828] dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#635BFF]" />
              Your Skills vs Market Demand
            </h2>
            <p className="text-xs text-slate-500">
              Benchmark comparison for {targetRole} roles across active CareerAI job postings
            </p>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.skillComparisonChart || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.4} />
              <XAxis dataKey="skill" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="yourLevel" name="Your Proficiency" fill="#635BFF" radius={[6, 6, 0, 0]} />
              <Bar dataKey="marketDemand" name="Market Demand" fill="#22D3EE" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Personalized Learning Roadmap */}
      <div className="saas-card p-6 space-y-4">
        <h2 className="font-display font-bold text-lg text-[#101828] dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#635BFF]" />
          Recommended Upskilling Roadmap
        </h2>

        {(data?.learningRoadmap || []).length === 0 ? (
          <div className="p-6 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 flex items-center gap-3 text-emerald-700 dark:text-emerald-300 text-sm">
            <CheckCircle2 className="w-5 h-5" />
            You cover every core benchmark skill for {targetRole}! Try selecting another target role or build advanced system design projects.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.learningRoadmap.map((item) => (
              <div
                key={item.skill}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-[#101828] dark:text-white">{item.skill}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.priority === 'High'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]'
                      }`}
                    >
                      {item.priority} Priority
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{item.resource}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 shrink-0">
                  <Clock className="w-3.5 h-3.5" /> ~{item.estWeeks}w
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillGapPage;
