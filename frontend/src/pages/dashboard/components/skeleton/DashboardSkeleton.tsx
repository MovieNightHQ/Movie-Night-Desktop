import Skeleton from "react-loading-skeleton";

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <div className="h-28 rounded-2xl bg-neutral-900/40 ring-1 ring-neutral-800 p-6">
        <Skeleton height={14} width={120} className="mb-2" />
        <Skeleton height={32} width={280} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-neutral-900/40 ring-1 ring-neutral-800 p-4 flex flex-col justify-between"
          >
            <Skeleton height={20} width={100} />
            <Skeleton height={36} width={50} />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-neutral-900/40 ring-1 ring-neutral-800 p-5 space-y-4">
        <Skeleton height={28} width={160} />
        <Skeleton height={40} count={3} />
      </div>
    </div>
  );
}
