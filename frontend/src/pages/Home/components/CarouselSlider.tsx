import { FaStar } from "react-icons/fa";
import { FaCircleInfo } from "react-icons/fa6";
import { Link } from "react-router-dom";
import AppImage from "@/components/ui/AppImage";
import { imageUrl } from "@movienighthq/tmdb";
import type { Genre, Movie } from "@/types";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

interface CarouselSliderProps {
  item: Movie;
  index: number;
  genres: Genre[];
}

export default function CarouselSlider({
  item,
  index,
  genres,
}: CarouselSliderProps) {
  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "").split("-")[0];
  const rating = item.vote_average ? item.vote_average.toFixed(1) : null;
  const href = routes.movie(encodeId(item.id));

  const genreNames = (item.genre_ids ?? [])
    .map((id) => genres.find((g) => g.id === id)?.name)
    .filter((name): name is string => Boolean(name))
    .slice(0, 3);

  return (
    <div className="relative w-full h-full select-none">
      <AppImage
        src={imageUrl(item.backdrop_path, "w1280") || ""}
        alt={title}
        fill
        priority={index === 0}
        className="hero-ken-burns object-cover object-center"
      />

      {/* Subtle left scrim for text readability + short bottom fade into #000 */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black via-black/60 to-transparent" />

      <div className="absolute inset-0 flex flex-col justify-end px-8 pb-12 pt-8 md:px-12 md:pb-14">
        <div className="max-w-2xl space-y-3.5">
          {/* Featured badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-200 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            <span>Featured • #{index + 1} Trending</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-bold tracking-wide text-white drop-shadow-lg leading-[0.95]">
            {title}
          </h1>

          {/* Single-line metadata */}
          <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-neutral-200">
            {rating && (
              <span className="inline-flex items-center gap-1.5 text-amber-400 font-semibold">
                <FaStar size={13} />
                {rating}
              </span>
            )}
            {rating && (year || genreNames.length > 0) && (
              <span className="text-neutral-500">•</span>
            )}
            {year && <span>{year}</span>}
            {year && genreNames.length > 0 && (
              <span className="text-neutral-500">•</span>
            )}
            {genreNames.length > 0 && (
              <span className="text-neutral-300">{genreNames.join(", ")}</span>
            )}
          </div>

          {/* Overview */}
          {item.overview ? (
            <p className="text-neutral-300/95 line-clamp-3 max-w-xl text-sm leading-relaxed">
              {item.overview}
            </p>
          ) : null}

          {/* Single CTA: More info */}
          <div className="pt-2">
            <Link
              to={href}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/15 hover:bg-white/25 ring-1 ring-white/20 text-white text-sm font-semibold rounded-xl backdrop-blur-md transition-all"
            >
              <FaCircleInfo size={16} />
              More info
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
