export const SkeletonBox = ({ className = '' }) => (
  <div className={`animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800 ${className}`} />
);

export const JobCardSkeleton = () => (
  <div className="saas-card p-6 space-y-4">
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-3">
        <SkeletonBox className="w-12 h-12 rounded-xl" />
        <div className="space-y-2">
          <SkeletonBox className="h-4 w-40" />
          <SkeletonBox className="h-3 w-28" />
        </div>
      </div>
      <SkeletonBox className="h-6 w-16 rounded-full" />
    </div>
    <div className="flex gap-2">
      <SkeletonBox className="h-6 w-20 rounded-lg" />
      <SkeletonBox className="h-6 w-24 rounded-lg" />
      <SkeletonBox className="h-6 w-16 rounded-lg" />
    </div>
    <div className="flex items-center justify-between pt-2">
      <SkeletonBox className="h-4 w-28" />
      <SkeletonBox className="h-9 w-24 rounded-xl" />
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="saas-card p-5 space-y-3">
          <SkeletonBox className="h-4 w-28" />
          <SkeletonBox className="h-8 w-16" />
          <SkeletonBox className="h-3 w-36" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 saas-card p-6 space-y-4">
        <SkeletonBox className="h-5 w-44" />
        <SkeletonBox className="h-56 w-full" />
      </div>
      <div className="saas-card p-6 space-y-4">
        <SkeletonBox className="h-5 w-36" />
        <SkeletonBox className="h-14 w-full" />
        <SkeletonBox className="h-14 w-full" />
        <SkeletonBox className="h-14 w-full" />
      </div>
    </div>
  </div>
);
