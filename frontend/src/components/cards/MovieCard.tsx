import { Link } from "react-router-dom";
import { FaPlay, FaStar } from "react-icons/fa";
import AppImage from "@/components/ui/AppImage";
import { imageUrl } from "@movienighthq/tmdb";
import type { Movie, MovieCardProps } from "@/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

const SIZE_CLASSES: Record<NonNullable<MovieCardProps["size"]>, string> = {
  small: "w-[132px] min-w-[132px]",
  medium: "w-[156px] min-w-[156px] md:w-[176px] md:min-w-[176px]",
  large: "w-[168px] min-w-[168px] md:w-[196px] md:min-w-[196px]",
  full: "w-full",
};

function getMediaType(movie: Movie) {
  if (movie.media_type) return movie.media_type;
  if (movie.first_air_date) return "tv";
  if (movie.known_for_department) return "person";
  return "movie";
}

function getReleaseYear(movie: Movie) {
  const dateStr = movie.release_date || movie.first_air_date;
  return dateStr ? dateStr.split("-")[0] : "";
}

export default function MovieCard({ movie, size = "medium" }: MovieCardProps) {
  const mediaType = getMediaType(movie);
  const isTv = mediaType === "tv";
  const isPerson = mediaType === "person";

  const title = isPerson
    ? movie.name
    : movie.title || movie.name || movie.original_title || "Unknown";

  const encoded = encodeId(movie.id);
  const href = isPerson
    ? routes.actor(encoded)
    : isTv
      ? routes.tv(encoded)
      : routes.movie(encoded);
  const year = isPerson ? "" : getReleaseYear(movie);
  const date = isTv ? movie.first_air_date : movie.release_date;

  const fallbackAvatar = generateMovieAvatar(title || "Unknown");
  const imageSrc =
    isPerson && movie.profile_path
      ? imageUrl(movie.profile_path, "w500")!
      : movie.poster_path
        ? imageUrl(movie.poster_path, "w500")!
        : fallbackAvatar;

  return (
    <Link
      to={href}
      className={`group flex flex-col cursor-pointer ${SIZE_CLASSES[size]}`}
    >
      <div className="relative aspect-2/3 overflow-hidden rounded-xl shadow-xl mb-2.5 ring-1 ring-white/10 shadow-black/70 group-hover:ring-white/30 transition-all duration-300">
        <AppImage
          src={imageSrc}
          fallbackSrc={fallbackAvatar}
          alt={title || "Poster"}
          fill
          className="object-cover brightness-[0.82] group-hover:brightness-105 group-hover:scale-105 transition-all duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {!isPerson ? (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
            <span className="w-11 h-11 rounded-full bg-red-600/95 backdrop-blur-md text-white flex items-center justify-center shadow-lg shadow-black/50">
              <FaPlay size={14} className="ml-0.5" />
            </span>
          </div>
        ) : null}
        {!isPerson && movie.vote_average > 0 ? (
          <span className="absolute top-2 right-2 px-2 py-0.5 flex items-center gap-1 rounded-md bg-black/70 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-white">
            <FaStar style={{ color: "var(--accent-color)" }} size={10} />
            {movie.vote_average.toFixed(1)}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-0.5 px-0.5 text-left">
        <h3 className="text-white font-semibold text-sm md:text-base line-clamp-1 leading-tight group-hover:text-red-500 transition-colors">
          {title}
        </h3>
        {isPerson ? (
          <span className="text-neutral-400 text-xs italic">
            {movie.known_for_department || "Person"}
          </span>
        ) : (
          <div className="flex items-center gap-1.5 text-neutral-400 text-xs">
            <span>{year || date || "N/A"}</span>
            {isTv ? (
              <>
                <span className="text-neutral-600">•</span>
                <span className="text-neutral-400">TV</span>
              </>
            ) : null}
          </div>
        )}
      </div>
    </Link>
  );
}
