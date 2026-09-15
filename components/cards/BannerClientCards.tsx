"use client";
import Image from "next/image";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import Link from "next/link";
import { encodeId } from "../../lib/hash";
import { Genre, Movie } from "../../constant/types";
import { backdropUrl } from "../../constant/main";
import { ShipsBanner, StarRatingBanner } from "../ships";
import { FaCircleInfo } from "react-icons/fa6";

type Props = {
  data: Movie[];
  genres: Genre[];
};

export default function BannerClientCard({ data, genres }: Props) {
  const getGenreNames = (ids: number[]) => {
    return ids
      .map((id) => genres.find((g) => g.id === id)?.name)
      .filter((name): name is string => !!name);
  };

  if (!data.length) {
    return (
      <div className="w-full h-full bg-neutral-950 flex items-center justify-center">
        <p className="text-neutral-400 text-sm">
          No featured titles right now.
        </p>
      </div>
    );
  }

  return (
    <Swiper
      modules={[Pagination, Autoplay]}
      spaceBetween={0}
      slidesPerView={1}
      pagination={{ clickable: true }}
      autoplay={{
        delay: 6500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      }}
      loop
      className="home-hero-swiper w-full h-full rounded-2xl ring-1 ring-neutral-800/80 shadow-2xl shadow-neutral-900/90"
    >
      {data.map((item, index) => {
        const title = item.title || item.name || "Untitled";
        const year = (item.release_date || item.first_air_date || "").split(
          "-",
        )[0];
        const href = `/movie?id=${encodeId(item.id)}`;

        return (
          <SwiperSlide key={item.id}>
            <div className="relative w-full h-full">
              <Image
                src={backdropUrl + item.backdrop_path}
                alt={title}
                fill
                priority={index === 0}
                fetchPriority={index === 0 ? "high" : "auto"}
                className="object-cover object-center rounded-2xl"
                sizes="100vw"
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
                      href={href}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 ring-1 ring-white/20 text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      <FaCircleInfo size={16} />
                      More info
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
}
