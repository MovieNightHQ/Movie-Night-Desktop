import Image from "next/image";
import { Movie, MovieCardProps } from "@/constant/types";
import { posterUrl } from "@/constant/main";
import Link from "next/link";
import { FaPlay, FaStar } from "react-icons/fa";
import generateMovieAvatar from "../../lib/generateMovieAvatar";
import { encodeId } from "../../lib/hash";

export default function MovieCard({ movie, size = "medium" }: MovieCardProps) {
  const mediaType =
    movie.media_type ||
    (movie.first_air_date
      ? "tv"
      : movie.known_for_department
        ? "person"
        : "movie");

  // Detect Types
  const isTv = mediaType === "tv";
  const isPers = mediaType === "person";

  const title = isPers
    ? movie.name
    : movie.title || movie.name || movie.original_title || "Unknown";

  const date = isTv ? movie.first_air_date : movie.release_date;
  const routes: Record<string, string> = {
    movie: "movie",
    tv: "tv",
    person: "actor",
  };
  const basePath = routes[mediaType] || "movie";

  function getYear(item: Movie) {
    const dateStr = item.release_date || item.first_air_date;
    return dateStr ? dateStr.split("-")[0] : "";
  }
  const year = isPers ? "" : getYear(movie);

  const href = `/${basePath}?id=${encodeId(movie.id)}`;

  const fallbackAvatar = generateMovieAvatar(title || "Unknown");

  let imageSrc: string = fallbackAvatar;

  if (isPers && movie.profile_path) {
    imageSrc = posterUrl + movie.profile_path;
  } else if (movie.poster_path) {
    imageSrc = posterUrl + movie.poster_path;
  }

  const sizeClass =
    size === "small"
      ? "w-[132px] min-w-[132px]"
      : size === "large"
        ? "w-[168px] min-w-[168px] md:w-[196px] md:min-w-[196px]"
        : "w-[156px] min-w-[156px] md:w-[176px] md:min-w-[176px]";

  return (
    <Link
      href={href}
      className={`group flex flex-col cursor-pointer ${sizeClass}`}
    >
      <div className="relative aspect-2/3 overflow-hidden rounded-xl shadow-xl mb-2.5 ring-1 ring-white/10  shadow-neutral-900/70 group-hover:ring-red-500/50 transition-all duration-300">
        <Image
          src={imageSrc}
          alt={title || "Poster"}
          fill
          className="object-cover brightness-90 group-hover:brightness-110 group-hover:scale-105 transition-all duration-300"
          sizes="(max-width: 768px) 168px, 196px"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="w-11 h-11 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg shadow-black/40">
            <FaPlay size={14} className="ml-0.5" />
          </span>
        </div>
        {!isPers && movie.vote_average > 0 ? (
            <span className="absolute top-2 right-2 px-1.5 py-0.5 flex items-center gap-1 rounded-md bg-black/75 text-[11px] font-bold text-red-500">
            <FaStar />
              {movie.vote_average.toFixed(1)}
            </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-1 px-0.5 text-left">
        <h3 className="text-white font-semibold text-sm md:text-base line-clamp-2 leading-tight group-hover:text-red-500 transition-colors">
          {title}
        </h3>
        {isPers ? (
          <span className="text-neutral-400 text-xs italic">
            {movie.known_for_department || "Person"}
          </span>
        ) : (
          <div className="flex items-center gap-2 text-neutral-400 text-xs">
            <span>{year || date || "N/A"}</span>
            {isTv ? <span className="text-neutral-500">TV</span> : null}
          </div>
        )}
      </div>
    </Link>
  );
}
