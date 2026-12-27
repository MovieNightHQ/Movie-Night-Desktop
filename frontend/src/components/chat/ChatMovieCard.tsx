import { FaPlay, FaStar } from "react-icons/fa";
import { Link } from "react-router-dom";
import AppImage from "@/components/ui/AppImage";
import { posterUrl } from "@/constant/main";
import type { Movie } from "@/constant/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

export default function ChatMovieCard({ movie }: { movie: Movie }) {
  const isTv = movie.media_type === "tv" || Boolean(movie.first_air_date);
  const originalTitle =
    movie.title || movie.name || movie.original_title || "Unknown Title";
  const dateStr = isTv ? movie.first_air_date : movie.release_date;
  const year = dateStr ? dateStr.split("-")[0] : "";

  const encoded = encodeId(movie.id);
  const href = isTv ? routes.tv(encoded) : routes.movie(encoded);

  const fallbackAvatar = generateMovieAvatar(originalTitle);
  const imageSrc = movie.poster_path
    ? posterUrl + movie.poster_path
    : fallbackAvatar;

  return (
    <Link
      to={href}
      className="group relative flex flex-col w-[150px] sm:w-[168px] shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/80 transition-all duration-300 hover:-translate-y-1 hover:border-white/30 shadow-lg select-none"
    >
      <div className="relative aspect-2/3 overflow-hidden">
        <AppImage
          src={imageSrc}
          fallbackSrc={fallbackAvatar}
          alt={originalTitle}
          fill
          className="object-cover brightness-[0.84] group-hover:brightness-105 group-hover:scale-105 transition-all duration-300"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />

        <div className="absolute top-2 left-2 rounded-md bg-black/70 backdrop-blur-md px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-neutral-200 border border-white/10">
          {isTv ? "TV Show" : "Movie"}
        </div>

        {movie.vote_average > 0 && (
          <div className="absolute top-2 right-2 flex items-center gap-1 rounded-md bg-black/70 backdrop-blur-md px-1.5 py-0.5 text-[10px] font-semibold text-white border border-white/10">
            <FaStar style={{ color: "var(--accent-color)" }} size={9} />
            <span>{movie.vote_average.toFixed(1)}</span>
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
          <div
            className="w-10 h-10 rounded-full text-white flex items-center justify-center shadow-lg"
            style={{
              backgroundColor: "var(--accent-color)",
              boxShadow: "0 4px 14px var(--accent-glow)",
            }}
          >
            <FaPlay size={12} className="ml-0.5" />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 w-full p-3 flex flex-col justify-end">
          <p
            className="line-clamp-2 text-xs sm:text-sm font-semibold text-white leading-tight mb-1 group-hover:text-neutral-200 transition-colors"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            {originalTitle}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 font-semibold">
            {year && <span>{year}</span>}
            {year && (
              <span
                className="w-1 h-1 rounded-full"
                style={{ backgroundColor: "var(--accent-color)" }}
              />
            )}
            <span className="text-neutral-400 uppercase tracking-wider">
              Explore
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
