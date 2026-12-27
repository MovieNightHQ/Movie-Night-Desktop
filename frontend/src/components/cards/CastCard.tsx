import { Link } from "react-router-dom";
import AppImage from "@/components/ui/AppImage";
import { posterUrl } from "@/constant/main";
import type { Cast, CastSectionProps } from "@/constant/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

export default function CastList({
  cast,
  limit,
  movieId,
  navig,
}: CastSectionProps) {
  if (!cast || cast.length === 0) {
    return <p className="text-neutral-400">No cast available.</p>;
  }

  const displayCast = limit ? cast.slice(0, limit) : cast;
  const hasMore = Boolean(limit && cast.length > limit);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3 md:gap-5">
      {displayCast.map((item: Cast) => {
        const fallbackAvatar = generateMovieAvatar(item.name);
        const imageSrc = item.profile_path
          ? `${posterUrl}${item.profile_path}`
          : fallbackAvatar;

        return (
          <Link
            to={routes.actor(encodeId(item.id))}
            key={item.id}
            className="group"
          >
            <div className="relative aspect-2/3 overflow-hidden rounded-xl ring-1 ring-white/10 group-hover:ring-red-500/50 mb-2">
              <AppImage
                src={imageSrc}
                fallbackSrc={fallbackAvatar}
                alt={item.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <h3 className="font-semibold text-sm truncate group-hover:text-red-500">
              {item.name}
            </h3>
            <p className="text-xs text-neutral-400 truncate">{item.character}</p>
          </Link>
        );
      })}

      {hasMore && movieId ? (
        <Link
          to={
            navig === "tv"
              ? routes.tvCast(encodeId(Number(movieId)))
              : routes.movieCast(encodeId(Number(movieId)))
          }
          className="group rounded-xl ring-1 ring-white/10 hover:ring-red-500/50 bg-neutral-900/60 flex flex-col items-center justify-center gap-3 min-h-[220px]"
        >
          <span className="w-11 h-11 rounded-full bg-red-600/20 group-hover:bg-red-600 flex items-center justify-center text-xl font-bold transition-colors">
            +
          </span>
          <span className="text-sm font-semibold">Show more</span>
        </Link>
      ) : null}
    </div>
  );
}
