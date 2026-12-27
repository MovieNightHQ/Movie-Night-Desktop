import { Link } from "react-router-dom";
import AppImage from "@/components/ui/AppImage";
import { posterUrl } from "@/constant/main";
import type { Cast, CastSectionProps } from "@/constant/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

export default function CastRow({
  cast,
  limit = 12,
  movieId,
  navig,
}: CastSectionProps) {
  if (!cast?.length) return null;

  const displayCast = limit ? cast.slice(0, limit) : cast;
  const hasMore = Boolean(limit && movieId && cast.length > limit);

  return (
    <div className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-2 py-1">
      {displayCast.map((item: Cast) => {
        const fallback = generateMovieAvatar(item.name);
        const imageSrc = item.profile_path
          ? `${posterUrl}${item.profile_path}`
          : fallback;

        return (
          <Link
            to={routes.actor(encodeId(item.id))}
            key={item.id}
            className="group w-[132px] min-w-[132px] md:w-[148px] md:min-w-[148px]"
          >
            <div className="relative aspect-2/3 overflow-hidden rounded-xl ring-1 ring-white/10 group-hover:ring-red-500/50 mb-2">
              <AppImage
                src={imageSrc}
                fallbackSrc={fallback}
                alt={item.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <h3 className="text-sm font-semibold truncate group-hover:text-red-500">
              {item.name}
            </h3>
            <p className="text-xs text-neutral-400 truncate">{item.character}</p>
          </Link>
        );
      })}

      {hasMore ? (
        <Link
          to={
            navig === "tv"
              ? routes.tvCast(encodeId(Number(movieId)))
              : routes.movieCast(encodeId(Number(movieId)))
          }
          className="group w-[132px] min-w-[132px] md:w-[148px] md:min-w-[148px] rounded-xl ring-1 ring-white/10 hover:ring-red-500/50 bg-neutral-900/60 flex flex-col items-center justify-center gap-3 aspect-2/3"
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
