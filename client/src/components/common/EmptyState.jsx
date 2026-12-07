import { FolderSearch } from 'lucide-react';

const EmptyState = ({
  icon: Icon = FolderSearch,
  title = 'Nothing found',
  description = 'Try adjusting your filters or check back later.',
  action = null,
}) => {
  return (
    <div className="saas-card p-10 text-center flex flex-col items-center justify-center">
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-[#635BFF] dark:text-[#22D3EE] flex items-center justify-center mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-semibold text-[#101828] dark:text-white mb-1">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-5">{description}</p>
      {action}
    </div>
  );
};

export default EmptyState;
