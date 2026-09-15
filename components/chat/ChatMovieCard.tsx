import Image from "next/image";
import Link from "next/link";
import { FaStar, FaPlay } from "react-icons/fa";
import generateMovieAvatar from "../../lib/generateMovieAvatar";
import { encodeId } from "../../lib/hash";
import { posterUrl } from "@/constant/main";
import { Movie } from "../../constant/types";

export default function ChatMovieCard({ movie }: { movie: Movie }) {
  const isTv = movie.media_type === "tv" || Boolean(movie.first_air_date);
  const originalTitle = movie.title || movie.name || movie.original_title || "Unknown Title";
  const dateStr = isTv ? movie.first_air_date : movie.release_date;
  const year = dateStr ? dateStr.split("-")[0] : "";
  const basePath = isTv ? "tv" : "movie";
  const href = `/${basePath}?id=${encodeId(movie.id)}`;

  const fallbackAvatar = generateMovieAvatar(originalTitle);
  const imageSrc = movie.poster_path ? posterUrl + movie.poster_path : fallbackAvatar;

  return (
    <Link
      href={href}
      className="group relative flex flex-col w-[150px] sm:w-[170px] shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/90 transition-all duration-300 hover:-translate-y-1.5 hover:border-red-600/60 hover:shadow-[0_10px_25px_rgba(220,38,38,0.3)] select-none"
    >
      <div className="relative aspect-2/3 overflow-hidden">
        <Image
          src={imageSrc}
          alt={originalTitle}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          sizes="(max-width: 768px) 150px, 170px"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-90 transition-opacity group-hover:opacity-95" />

        {/* Media Badge Top Left */}
        <div className="absolute top-2 left-2 rounded-md bg-black/70 backdrop-blur-md px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-red-400 border border-red-500/30">
          {isTv ? "TV Show" : "Movie"}
        </div>

        {/* Rating Badge Top Right */}
        {movie.vote_average > 0 && (
          <div className="absolute top-2 right-2 flex items-center gap-1 rounded-md bg-black/70 backdrop-blur-md px-1.5 py-0.5 text-[10px] font-bold text-white border border-white/10">
            <FaStar className="text-yellow-400" size={9} />
            <span>{movie.vote_average.toFixed(1)}</span>
          </div>
        )}

        {/* Play Icon Center Hover Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-10 h-10 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg shadow-red-950/60 transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <FaPlay size={12} className="ml-0.5" />
          </div>
        </div>

        {/* Bottom Info Section */}
        <div className="absolute bottom-0 left-0 w-full p-3 flex flex-col justify-end">
          <h3 className="line-clamp-2 text-xs sm:text-sm font-bold text-white leading-tight mb-1 group-hover:text-red-400 transition-colors shadow-sm">
            {originalTitle}
          </h3>
          <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 font-semibold">
            {year && <span>{year}</span>}
            {year && <span className="w-1 h-1 rounded-full bg-red-600" />}
            <span className="text-neutral-500 uppercase tracking-wider">Explore</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

