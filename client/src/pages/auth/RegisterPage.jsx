import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, Building2, GraduationCap, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import BrandLogo from '../../components/common/BrandLogo';

const RegisterPage = () => {
  const { register, getDashboardPath } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    headline: '',
    location: '',
    companyName: '',
    companyIndustry: 'Technology',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await register({ ...form, role });
      toast.success('Account created! Welcome to CareerAI.');
      navigate(getDashboardPath(data.user.role), { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-[#F8FAFC] dark:bg-[#0B1120]">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg saas-card p-8 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <BrandLogo />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Create Your CareerAI Account
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Choose whether you&apos;re looking for a role or hiring top engineering talent.
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
              role === 'student'
                ? 'border-[#635BFF] bg-indigo-50/70 dark:bg-indigo-950/50 text-[#635BFF] dark:text-[#22D3EE]'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <GraduationCap className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Student</p>
              <p className="text-[11px] opacity-80">Find jobs &amp; AI prep</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole('recruiter')}
            className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
              role === 'recruiter'
                ? 'border-[#635BFF] bg-indigo-50/70 dark:bg-indigo-950/50 text-[#635BFF] dark:text-[#22D3EE]'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Briefcase className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Recruiter</p>
              <p className="text-[11px] opacity-80">Post jobs &amp; hire</p>
            </div>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Arjun Sharma"
                  className="input-field !pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Bengaluru, India"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-field !pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min. 6 characters"
                className="input-field !pl-10"
              />
            </div>
          </div>

          {role === 'recruiter' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Company Name
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    placeholder="Acme Technologies"
                    className="input-field !pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Industry
                </label>
                <input
                  type="text"
                  value={form.companyIndustry}
                  onChange={(e) => setForm({ ...form, companyIndustry: e.target.value })}
                  placeholder="SaaS / FinTech"
                  className="input-field"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Profile Headline
              </label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                placeholder="B.Tech CSE Final Year | React & Node.js Developer"
                className="input-field"
              />
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full justify-center !py-3">
            {submitting ? 'Creating Account...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#635BFF] dark:text-[#22D3EE] hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
