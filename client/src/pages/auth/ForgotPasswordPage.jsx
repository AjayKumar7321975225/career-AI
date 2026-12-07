import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import BrandLogo from '../../components/common/BrandLogo';

const ForgotPasswordPage = () => {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLink, setDemoLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message);
      if (data.demoResetUrl) {
        setDemoLink(data.demoResetUrl);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md saas-card p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3"><BrandLogo /></div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Forgot Password
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Enter your account email to receive password reset instructions.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field !pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        {demoLink && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs space-y-2">
            <p className="font-semibold text-amber-800 dark:text-amber-300">
              SMTP Demo Mode Preview:
            </p>
            <p className="text-amber-700 dark:text-amber-400">
              Since SMTP is not configured, use this direct reset link to test the password reset flow:
            </p>
            <Link to={demoLink} className="inline-block font-semibold text-[#635BFF] underline">
              Proceed to Reset Password &rarr;
            </Link>
          </div>
        )}

        <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-[#635BFF]">
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
