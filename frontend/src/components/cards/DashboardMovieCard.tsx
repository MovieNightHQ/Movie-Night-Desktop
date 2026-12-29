import { Link } from "react-router-dom";
import AppImage from "@/components/ui/AppImage";
import { imageUrl } from "@movienighthq/tmdb";
import type { DashboardMovieCardProps } from "@/types";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

const STATUS_BADGE_MAP: Record<string, { label: string; color: string }> = {
  Watching: { label: "Watching", color: "#4CAF50" },
  "Watch Later": { label: "Watch Later", color: "#2196F3" },
  Completed: { label: "Completed", color: "#9C27B0" },
  Dropped: { label: "Dropped", color: "#F44336" },
};

export default function DashboardMovieCard(movie: DashboardMovieCardProps) {
  const isTv = movie.type === "tv";
  const encoded = encodeId(movie.movie_id);
  const href = isTv ? routes.tv(encoded) : routes.movie(encoded);
  const badge = STATUS_BADGE_MAP[movie.status] ?? {
    label: movie.status,
    color: "#e50914",
  };

  return (
    <Link
      to={href}
      className="group relative w-full h-36 md:h-40 rounded-2xl overflow-hidden border border-white/10 hover:border-white/25 bg-neutral-900/80 transition-all duration-300 flex shadow-xl"
    >
      <div className="absolute inset-0 z-0">
        {movie.backdrop_path ? (
          <AppImage
            src={imageUrl(movie.backdrop_path, "w1280") || ""}
            alt={movie.title || "Backdrop"}
            fill
            className="object-cover opacity-30 group-hover:opacity-45 group-hover:scale-105 transition-all duration-500"
          />
        ) : (
          <div className="w-full h-full bg-neutral-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/90 to-neutral-950/60 z-10" />
      </div>

      <div
        className="relative z-20 flex flex-row items-center w-full h-full p-3.5 gap-4"
        style={{ fontFamily: "var(--font-roboto), sans-serif" }}
      >
        {movie.poster_path ? (
          <div className="relative h-full aspect-2/3 shrink-0 rounded-xl overflow-hidden border border-white/10 shadow-lg transition-colors group-hover:border-white/25">
            <AppImage
              src={imageUrl(movie.poster_path, "w500") || ""}
              alt={movie.title || "Poster"}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="relative h-full aspect-2/3 shrink-0 rounded-xl bg-neutral-800 border border-white/10 flex flex-col items-center justify-center text-center p-2">
            <span className="text-neutral-500 text-[10px] uppercase font-bold">
              No Image
            </span>
          </div>
        )}

        <div className="flex flex-col flex-1 min-w-0 pr-2">
          <div className="flex flex-row gap-2 mb-1.5">
            <span
              className="self-start px-2 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-bold tracking-wider uppercase border border-white/10"
              style={{ color: "var(--accent-color)" }}
            >
              {isTv ? "TV Show" : "Movie"}
            </span>
            <span
              className="self-start px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase border"
              style={{
                backgroundColor: `${badge.color}20`,
                color: badge.color,
                borderColor: `${badge.color}40`,
              }}
            >
              {badge.label}
            </span>
          </div>

          <h3 className="text-base md:text-lg font-semibold text-white leading-tight mb-1 truncate group-hover:text-neutral-200 transition-colors">
            {movie.title}
          </h3>

          <p className="text-neutral-400 text-xs leading-relaxed line-clamp-2 md:line-clamp-3">
            {movie.overview || "No description available."}
          </p>
        </div>
      </div>
    </Link>
  );
}
