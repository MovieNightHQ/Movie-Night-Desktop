import { Link } from "react-router-dom";
import { FaTrash } from "react-icons/fa";
import AppImage from "@/components/ui/AppImage";
import { posterUrl } from "@/constant/main";
import type { MovieCardProps } from "@/constant/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

export default function PlaylistMovieCard({
  movie,
  size = "medium",
  onRemove,
  removing = false,
}: MovieCardProps) {
  const isTv = movie.media_type === "tv" || Boolean(movie.first_air_date);
  const title = movie.title || movie.name || movie.original_title || "Unknown";

  const encoded = encodeId(movie.id);
  const href = isTv ? routes.tv(encoded) : routes.movie(encoded);

  const fallbackAvatar = generateMovieAvatar(title);
  const imageSrc = movie.poster_path
    ? posterUrl + movie.poster_path
    : fallbackAvatar;

  return (
    <div
      className={`group relative flex flex-col mx-1 md:mx-0 w-[250px] md:min-w-[250px] transition-all duration-300 hover:scale-105 active:scale-95 ${
        size === "small" ? "min-w-[130px]" : "min-w-[200px]"
      }`}
    >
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
          className="absolute top-2 right-2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-neutral-950/90 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white hover:border-red-500 text-[11px] font-semibold tracking-wide uppercase shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FaTrash size={11} />
          {removing ? "Removing" : "Remove"}
        </button>
      )}

      <Link to={href} className="flex flex-col cursor-pointer">
        <div className="relative aspect-2/3 overflow-hidden rounded-2xl shadow-lg mb-3 ring-1 ring-white/10 transition-all duration-300">
          <AppImage
            src={imageSrc}
            fallbackSrc={fallbackAvatar}
            alt={title}
            fill
            className="object-cover brightness-85 group-hover:brightness-105 transition-all duration-300"
          />
        </div>

        <div className="flex flex-col gap-2 px-1 text-left">
          <h3 className="text-white font-semibold text-sm md:text-lg line-clamp-2 leading-tight group-hover:text-red-500 transition-colors">
            {title}
          </h3>
          <p className="text-xs text-neutral-600 group-hover:text-neutral-500 transition-colors">
            {movie.overview
              ? movie.overview.split(" ").slice(0, 20).join(" ") + "..."
              : "No description available"}
          </p>
        </div>
      </Link>
    </div>
  );
}
