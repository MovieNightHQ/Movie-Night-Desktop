import Skeleton from "react-loading-skeleton";

export function SeasonDetailPageSkeleton() {
  return (
    <div className="min-h-screen bg-black text-white pb-10">
      <section className="relative min-h-[500px] lg:min-h-[540px] flex flex-col justify-between px-8 md:px-12 pt-6 pb-10">
        <div className="flex gap-2">
          <Skeleton height={36} width={88} borderRadius={10} />
          <Skeleton height={36} width={150} borderRadius={10} />
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-center lg:items-end mt-8">
          <div className="aspect-2/3 w-[180px] sm:w-[220px] lg:w-[240px] shrink-0 rounded-2xl overflow-hidden">
            <Skeleton height="100%" />
          </div>

          <div className="flex-1 flex flex-col gap-4 max-w-3xl w-full">
            <Skeleton height={14} width={140} />
            <Skeleton height={52} width="60%" />
            <Skeleton height={18} width={220} />
            <div className="space-y-2 max-w-2xl w-full">
              <Skeleton height={15} count={3} />
            </div>
            <div className="flex flex-wrap gap-3 items-center pt-1">
              <Skeleton height={44} width={150} borderRadius={12} />
              <Skeleton height={44} width={120} borderRadius={12} />
            </div>
          </div>
        </div>
      </section>

      <section className="px-8 md:px-12 py-6 space-y-4">
        <Skeleton height={32} width={140} />
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col md:flex-row gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3"
          >
            <Skeleton className="w-full md:w-72 aspect-video rounded-xl" />
            <div className="flex-1 space-y-2 py-2">
              <Skeleton height={22} width="45%" />
              <Skeleton height={14} count={2} width="85%" />
              <Skeleton height={12} width={100} />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
