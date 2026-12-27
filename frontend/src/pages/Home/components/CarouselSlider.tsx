import { Link } from "react-router-dom";
import AppImage from "../../../components/ui/AppImage";
import { ShipsBanner, StarRatingBanner } from "../../../components/ships";
import { FaCircleInfo } from "react-icons/fa6";
import { routes } from "@/lib/routes";
import { backdropUrl } from "@/constant/main";
import { encodeId } from "@/lib/hash";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function CarouselSlider({
  item,
  index,
  genres,
}: {
  item: any;
  index: number;
  genres: any[];
}) {
  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "").split("-")[0];
  const href = routes.movie(encodeId(item.id));
  const getGenreNames = (ids: number[]) =>
    ids
      .map((id) => genres.find((g) => g.id === id)?.name)
      .filter((name): name is string => Boolean(name));
  return (
    <div className="relative w-full h-full">
      <AppImage
        src={backdropUrl + item.backdrop_path}
        alt={title}
        fill
        priority={index === 0}
        className="object-cover object-center rounded-2xl"
      />
      <div className="absolute inset-0 bg-linear-to-r from-black/90 to-black/5" />
      <div className="absolute inset-0 flex flex-col justify-end p-7">
        <div className="max-w-2xl xl:max-w-3xl space-y-4 md:space-y-5">
          <h1 className="text-5xl text-white drop-shadow-lg leading-[0.95]">
            {title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-gray-200">
            <ShipsBanner
              ship={<StarRatingBanner rating={item.vote_average} />}
            />
            {year ? <ShipsBanner ship={year} /> : null}
            {getGenreNames(item.genre_ids)
              .slice(0, 3)
              .map((name) => (
                <ShipsBanner key={name} ship={name} />
              ))}
          </div>

          {item.overview ? (
            <p className="text-neutral-300 line-clamp-3 max-w-xl text-sm leading-relaxed">
              {item.overview}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={href}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 ring-1 ring-white/20 text-white text-sm font-semibold rounded-lg transition-colors"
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
