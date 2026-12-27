import MovieCard from "@/components/cards/MovieCard";
import { MovieCardSkeleton } from "@/components/Skeleton/Skeleton";
import type { Movie } from "@/constant/types";

interface MediaGridProps {
  items: Movie[];
  loading: boolean;
  skeletonCount?: number;
  cardSize?: "small" | "medium" | "large";
  forcedMediaType?: "movie" | "tv";
  columnsClassName?: string;
}

export default function MediaGrid({
  items,
  loading,
  skeletonCount = 12,
  cardSize = "medium",
  forcedMediaType,
  columnsClassName = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 gap-y-6 justify-items-center",
}: MediaGridProps) {
  if (loading) {
    return (
      <div className={columnsClassName}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className={columnsClassName}>
      {items.map((item) => (
        <div key={`${item.media_type ?? forcedMediaType ?? "m"}-${item.id}`} className="w-full flex justify-center">
          <MovieCard
            movie={forcedMediaType ? { ...item, media_type: forcedMediaType } : item}
            size={cardSize}
          />
        </div>
      ))}
    </div>
  );
}
