import Skeleton from "react-loading-skeleton";
import { CastCardSkeleton } from "@/components/Skeleton/Skeleton";

export function CastPageSkeleton() {
  return (
    <div className="min-h-screen bg-black text-white px-8 md:px-12 py-8 space-y-8">
      <Skeleton height={36} width={88} borderRadius={10} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton height={14} width={110} />
          <Skeleton height={44} width={280} />
        </div>
        <Skeleton height={44} width={280} borderRadius={16} />
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5 w-full">
        {Array.from({ length: 12 }).map((_, i) => (
          <CastCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
