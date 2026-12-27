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
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] py-16 text-center">
        <p className="text-sm text-neutral-400">No cast members found.</p>
      </div>
    );
  }

  const displayCast = limit ? cast.slice(0, limit) : cast;
  const hasMore = Boolean(limit && cast.length > limit);

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5 w-full">
      {displayCast.map((item: Cast) => {
        const fallbackAvatar = generateMovieAvatar(item.name);
        const imageSrc = item.profile_path
          ? `${posterUrl}${item.profile_path}`
          : fallbackAvatar;

        return (
          <Link
            to={routes.actor(encodeId(item.id))}
            key={`${item.id}-${item.character}`}
            className="group flex flex-col"
          >
            <div className="relative aspect-2/3 overflow-hidden rounded-2xl ring-1 ring-white/10 group-hover:ring-white/30 mb-2.5 shadow-lg transition-all duration-300">
              <AppImage
                src={imageSrc}
                fallbackSrc={fallbackAvatar}
                alt={item.name}
                fill
                className="object-cover brightness-[0.86] group-hover:brightness-105 group-hover:scale-105 transition-all duration-300"
              />
            </div>
            <p
              className="font-semibold text-sm text-white truncate group-hover:text-neutral-200 transition-colors"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              {item.name}
            </p>
            <p className="text-xs text-neutral-400 truncate mt-0.5">
              {item.character}
            </p>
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
          className="group rounded-2xl ring-1 ring-white/10 hover:ring-white/30 bg-white/[0.03] flex flex-col items-center justify-center gap-3 aspect-2/3 transition-all"
        >
          <span
            className="w-11 h-11 rounded-full flex items-center justify-center text-xl font-bold text-white transition-transform group-hover:scale-110"
            style={{ backgroundColor: "var(--accent-color)" }}
          >
            +
          </span>
          <span className="text-sm font-semibold text-neutral-200">
            Show more
          </span>
        </Link>
      ) : null}
    </div>
  );
}
