import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-[#635BFF] dark:text-[#22D3EE] flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" />
        </div>
        <p className="text-sm font-bold uppercase tracking-widest text-[#635BFF] dark:text-[#22D3EE]">
          404 Error
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101828] dark:text-white">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The career path or page you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link to="/" className="btn-primary">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link to="/jobs" className="btn-secondary">
            Browse Jobs
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
