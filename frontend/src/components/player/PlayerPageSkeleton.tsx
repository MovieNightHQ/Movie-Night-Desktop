import Skeleton from "react-loading-skeleton";
import { StreamButtonSkeleton } from "./StreamButtonSkeleton";

export function PlayerPageSkeleton() {
  return (
    <div className="bg-black min-h-screen px-8 md:px-12 py-6 pb-12 space-y-5">
      <Skeleton height={36} width={130} borderRadius={10} />

      <div className="space-y-1.5">
        <Skeleton height={14} width={110} />
        <Skeleton height={40} width={320} />
      </div>

      <div className="w-full aspect-video rounded-2xl overflow-hidden border border-white/10">
        <Skeleton height="100%" />
      </div>

      <div className="space-y-3 pt-1">
        <Skeleton height={14} width={220} />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <StreamButtonSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
