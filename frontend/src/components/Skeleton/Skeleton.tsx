import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export function MovieCardSkeleton() {
  return (
    <div className="flex flex-col w-[168px] min-w-[168px] md:w-[196px] md:min-w-[196px]">
      <div className="relative aspect-2/3 overflow-hidden rounded-2xl mb-3">
        <Skeleton height="100%" className="absolute inset-0" />
      </div>
      <div className="flex flex-col gap-2 px-1">
        <Skeleton height={20} width="80%" />
        <div className="flex flex-col gap-1">
          <Skeleton height={15} width="60%" />
          <Skeleton height={15} width="40%" />
        </div>
      </div>
    </div>
  );
}

export function MovieMiniCardSkeleton() {
  return (
    <div className="bg-neutral-900/40 ring-1 ring-white/10 rounded-2xl overflow-hidden">
      <div className="relative aspect-2/3 w-full">
        <Skeleton height="100%" className="absolute inset-0" />
      </div>
      <div className="p-3 text-left">
        <Skeleton height={16} width="80%" className="mb-1" />
        <Skeleton height={14} width="40%" />
      </div>
    </div>
  );
}

export function CastCardSkeleton() {
  return (
    <div className="bg-neutral-900/40 ring-1 ring-white/10 rounded-2xl overflow-hidden">
      <div className="relative aspect-2/3 w-full">
        <Skeleton height="100%" className="absolute inset-0" />
      </div>
      <div className="p-3 text-center">
        <Skeleton height={16} width="70%" className="mx-auto" />
        <Skeleton height={14} width="50%" className="mx-auto mt-1" />
      </div>
    </div>
  );
}


export function SectionSkeleton() {
  return (
    <section className="px-8 md:px-12 py-6 relative">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-1 h-7 md:h-8 bg-red-700/20 rounded-full" />
          <Skeleton height={32} width={200} />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton circle height={32} width={32} />
          <Skeleton circle height={32} width={32} />
        </div>
      </div>
      <div className="flex gap-3.5 md:gap-4 overflow-x-hidden pb-6 pt-1">
        {[...Array(6)].map((_, i) => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}
