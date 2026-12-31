import { FaStar } from "react-icons/fa";
import { Link } from "react-router-dom";
import AppImage from "@/components/ui/AppImage";
import { imageUrl } from "@movienighthq/tmdb";
import type { TvSeasonCardProps } from "@/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

export default function TvSeasonCard({ season, seriesId }: TvSeasonCardProps) {
  const title = season.name;
  const date = season.air_date;
  const episodes = season.episode_count;

  const fallbackAvatar = generateMovieAvatar(title || "Unknown");
  const imageSrc = season.poster_path
    ? imageUrl(season.poster_path, "w500")!
    : fallbackAvatar;

  const encodedId =
    typeof seriesId === "number" ? encodeId(seriesId) : seriesId;

  return (
    <Link
      to={routes.tvSeason(encodedId, season.season_number)}
      className="group flex flex-col w-[168px] min-w-[168px] md:w-[196px] md:min-w-[196px]"
    >
      <div className="relative aspect-2/3 overflow-hidden rounded-xl shadow-lg mb-2.5 ring-1 ring-white/10 group-hover:ring-white/30 transition-all duration-300">
        <AppImage
          src={imageSrc}
          fallbackSrc={fallbackAvatar}
          alt={title || "Poster"}
          fill
          className="object-cover brightness-[0.82] group-hover:brightness-105 group-hover:scale-105 transition-all duration-300"
        />
        <span className="absolute top-2 right-2 bg-black/70 backdrop-blur-md border border-white/10 text-white px-2 py-0.5 rounded-md text-[10px] font-semibold">
          {episodes} {episodes === 1 ? "EP" : "EPS"}
        </span>
      </div>
      <div className="flex flex-col gap-0.5 px-0.5">
        <p
          className="text-white font-semibold text-sm md:text-base line-clamp-1 group-hover:text-neutral-200 transition-colors"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          {title}
        </p>
        <div className="flex items-center gap-2 text-neutral-400 text-xs">
          <span>{date ? new Date(date).getFullYear() : "Upcoming"}</span>
          {season.vote_average > 0 ? (
            <span className="inline-flex items-center gap-1 text-white font-semibold">
              <FaStar style={{ color: "var(--accent-color)" }} size={10} />
              {season.vote_average.toFixed(1)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
