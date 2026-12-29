import { Link } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import AppImage from "@/components/ui/AppImage";
import { imageUrl } from "@movienighthq/tmdb";
import type { MovieSummary } from "@/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

type Props = {
  movies: MovieSummary[];
  limit?: number;
};

export default function MovieMiniCard({ movies, limit }: Props) {
  const sorted = [...movies].sort((a, b) => {
    const dateA = a.release_date || a.first_air_date || "";
    const dateB = b.release_date || b.first_air_date || "";
    return new Date(dateB).getTime() - new Date(dateA).getTime();
  });

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-6">
      {sorted.slice(0, limit ?? sorted.length).map((item) => {
        const isTv = !item.title && Boolean(item.name);
        const title = isTv ? item.name : item.title || item.original_title;
        const fallbackAvatar = generateMovieAvatar(title || "Unknown");
        const imageSrc = item.poster_path
          ? imageUrl(item.poster_path, "w500")!
          : fallbackAvatar;

        const year = (item.release_date || item.first_air_date || "").split(
          "-",
        )[0];

        const encoded = encodeId(item.id);
        const href = isTv ? routes.tv(encoded) : routes.movie(encoded);

        return (
          <Link
            to={href}
            key={`${isTv ? "tv" : "m"}-${item.id}`}
            className="group"
          >
            <div className="relative aspect-2/3 overflow-hidden rounded-xl shadow-lg mb-2.5 ring-1 ring-white/10 group-hover:ring-red-500/50 transition-all duration-300">
              <AppImage
                src={imageSrc}
                fallbackSrc={fallbackAvatar}
                alt={title || "Poster"}
                fill
                className="object-cover brightness-90 group-hover:brightness-110 group-hover:scale-105 transition-all duration-300"
              />
              {item.vote_average ? (
                <span className="absolute top-2 right-2 px-1.5 py-0.5 flex items-center gap-1 rounded-md bg-black/75 text-[11px] font-bold text-red-500">
                  <FaStar />
                  {item.vote_average.toFixed(1)}
                </span>
              ) : null}
            </div>
            <h3 className="text-white font-semibold text-sm line-clamp-1 group-hover:text-red-500 transition-colors">
              {title}
            </h3>
            <div className="flex items-center gap-2 text-neutral-400 text-xs mt-0.5">
              <span>{year || "N/A"}</span>
              {isTv ? <span className="text-neutral-500">TV</span> : null}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
