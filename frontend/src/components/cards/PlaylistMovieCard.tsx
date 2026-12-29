import { FaPlay, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import AppImage from "@/components/ui/AppImage";
import { imageUrl } from "@movienighthq/tmdb";
import type { MovieCardProps } from "@/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

export default function PlaylistMovieCard({
  movie,
  onRemove,
  removing = false,
}: MovieCardProps) {
  const isTv = movie.media_type === "tv" || Boolean(movie.first_air_date);
  const title = movie.title || movie.name || movie.original_title || "Unknown";

  const encoded = encodeId(movie.id);
  const href = isTv ? routes.tv(encoded) : routes.movie(encoded);

  const fallbackAvatar = generateMovieAvatar(title);
  const imageSrc = movie.poster_path
    ? imageUrl(movie.poster_path, "w500")!
    : fallbackAvatar;

  return (
    <div
      className="group relative flex flex-col w-full transition-transform duration-300 hover:-translate-y-1 select-none"
      style={{ fontFamily: "var(--font-roboto), sans-serif" }}
    >
      <Link to={href} className="flex flex-col cursor-pointer">
        <div className="relative aspect-2/3 w-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-lg mb-2.5 transition-all duration-300 group-hover:border-white/30">
          <AppImage
            src={imageSrc}
            fallbackSrc={fallbackAvatar}
            alt={title}
            fill
            className="object-cover brightness-[0.84] group-hover:brightness-105 group-hover:scale-105 transition-all duration-300"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

          {/* Top Left: Media Type */}
          <span className="absolute top-2.5 left-2.5 rounded-md border border-white/10 bg-black/70 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-neutral-200 backdrop-blur-md">
            {isTv ? "TV Show" : "Movie"}
          </span>

          {/* Top Right: Remove Button */}
          {onRemove && (
            <button
              type="button"
              title="Remove from playlist"
              disabled={removing}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!removing) onRemove(movie.id);
              }}
              className="absolute top-2.5 right-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-black/75 text-neutral-300 opacity-0 group-hover:opacity-100 hover:bg-red-600 hover:border-red-500 hover:text-white transition-all backdrop-blur-md cursor-pointer disabled:opacity-50"
            >
              <FaTrash size={10} />
            </button>
          )}

          {/* Center Play Button */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lg"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 16px var(--accent-glow)",
              }}
            >
              <FaPlay size={13} className="ml-0.5" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-0.5 px-0.5 text-left">
          <h3 className="text-xs sm:text-[13px] font-semibold text-white line-clamp-1 leading-snug group-hover:text-neutral-200 transition-colors">
            {title}
          </h3>
          {movie.overview && (
            <p className="text-[11px] text-neutral-500 line-clamp-1 leading-snug">
              {movie.overview}
            </p>
          )}
        </div>
      </Link>
    </div>
  );
}
