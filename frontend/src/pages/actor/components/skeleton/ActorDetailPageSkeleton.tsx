import Skeleton from "react-loading-skeleton";
import { MovieCardSkeleton } from "@/components/Skeleton/Skeleton";

export function ActorDetailPageSkeleton() {
  return (
    <div className="min-h-full w-full bg-black text-white px-8 md:px-12 py-8">
      <div className="space-y-12">
        <Skeleton height={36} width={88} borderRadius={10} />

        <div className="flex flex-col lg:flex-row gap-8 items-start rounded-3xl border border-white/10 bg-neutral-900/50 p-6 md:p-8">
          <div className="relative aspect-2/3 w-full max-w-[260px] mx-auto lg:mx-0 rounded-2xl overflow-hidden shrink-0">
            <Skeleton height="100%" className="absolute inset-0" />
          </div>
          <div className="flex-1 w-full space-y-6">
            <div className="space-y-2">
              <Skeleton height={16} width={110} />
              <Skeleton height={52} width="55%" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Skeleton height={64} borderRadius={16} />
              <Skeleton height={64} borderRadius={16} />
              <Skeleton height={64} borderRadius={16} />
            </div>
            <div className="space-y-2">
              <Skeleton height={14} width={100} />
              <Skeleton height={16} count={4} />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Skeleton height={36} width={180} />
            <Skeleton height={40} width={280} borderRadius={12} />
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(175px,1fr))] gap-5 w-full">
            {[...Array(12)].map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
