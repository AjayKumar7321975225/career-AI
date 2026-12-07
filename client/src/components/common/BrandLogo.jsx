import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const BrandLogo = ({ to = '/', light = false }) => {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#635BFF] via-[#4F46E5] to-[#22D3EE] flex items-center justify-center shadow-sm group-hover:shadow-glow transition-all">
        <Sparkles className="w-5 h-5 text-white" />
      </div>
      <span
        className={`font-display font-bold text-xl tracking-tight ${
          light ? 'text-white' : 'text-[#101828] dark:text-white'
        }`}
      >
        Career<span className="text-[#635BFF] dark:text-[#22D3EE]">AI</span>
      </span>
    </Link>
  );
};

export default BrandLogo;
