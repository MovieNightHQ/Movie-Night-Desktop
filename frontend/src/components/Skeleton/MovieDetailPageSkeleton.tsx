import Skeleton from "react-loading-skeleton";
import { MovieCardSkeleton } from "@/components/Skeleton/Skeleton";

export function MovieDetailPageSkeleton() {
  return (
    <div className="min-h-screen bg-black text-white pb-10">
      <section className="relative min-h-[540px] lg:min-h-[580px] flex flex-col justify-between px-8 md:px-12 pt-6 pb-10">
        <Skeleton height={36} width={88} borderRadius={10} />

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-center lg:items-end mt-8">
          <div className="aspect-2/3 w-[180px] sm:w-[220px] lg:w-[240px] shrink-0 rounded-2xl overflow-hidden">
            <Skeleton height="100%" />
          </div>

          <div className="flex-1 flex flex-col gap-4 max-w-3xl w-full">
            <Skeleton height={14} width={140} />
            <Skeleton height={56} width="70%" />
            <Skeleton height={18} width={240} />
            <div className="flex flex-wrap gap-2">
              <Skeleton height={28} width={76} borderRadius={999} />
              <Skeleton height={28} width={90} borderRadius={999} />
              <Skeleton height={28} width={80} borderRadius={999} />
            </div>
            <div className="space-y-2 max-w-2xl w-full">
              <Skeleton height={15} count={3} />
            </div>
            <div className="flex flex-wrap gap-3 items-center pt-1">
              <Skeleton height={44} width={140} borderRadius={12} />
              <Skeleton height={44} width={120} borderRadius={12} />
              <Skeleton height={44} width={160} borderRadius={12} />
            </div>
          </div>
        </div>
      </section>

      <section className="px-8 md:px-12 py-6">
        <Skeleton height={28} width={180} className="mb-4" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
