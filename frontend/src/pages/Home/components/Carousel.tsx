import { LuClapperboard, LuRefreshCw } from "react-icons/lu";
import { Autoplay, EffectFade, Keyboard, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import { useBannerMovies } from "@/hooks/useBannerMovies";
import CarouselSlider from "./CarouselSlider";
import { CaruselSkeleton } from "./Skeleton/CaruselSkeleton";

export default function Carousel() {
  const { slides, genres, isLoading, isError, refetch } = useBannerMovies();

  if (isLoading) {
    return <CaruselSkeleton />;
  }

  if (!slides.length) {
    return (
      <div className="relative h-[560px] w-full overflow-hidden bg-black select-none">
        {/* Ambient cinema glow + watermark matching the hero spotlight */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(220,38,38,0.16),_transparent_55%)]" />
        <div className="pointer-events-none absolute right-12 top-1/2 -translate-y-1/2 text-white/[0.04]">
          <LuClapperboard size={260} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black via-black/60 to-transparent" />

        <div className="absolute inset-0 flex flex-col justify-end px-8 pb-12 pt-8 md:px-12 md:pb-14">
          <div className="max-w-2xl space-y-3.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-200 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              <span>{isError ? "Spotlight • Connection Issue" : "Spotlight • Empty"}</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold tracking-wide text-white drop-shadow-lg leading-[0.95]">
              {isError ? "Spotlight Unavailable" : "No Featured Titles"}
            </h1>

            <p className="text-neutral-300/95 max-w-xl text-sm leading-relaxed">
              {isError
                ? "We couldn't load the featured movies right now. Check your internet connection and try again."
                : "There are no featured titles available at the moment. Refresh to check again."}
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => void refetch()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/15 hover:bg-white/25 ring-1 ring-white/20 text-white text-sm font-semibold rounded-xl backdrop-blur-md transition-all"
              >
                <LuRefreshCw size={15} />
                Try again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[560px] overflow-hidden bg-black">
      <Swiper
        modules={[EffectFade, Pagination, Autoplay, Keyboard]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        spaceBetween={0}
        slidesPerView={1}
        grabCursor
        keyboard={{ enabled: true }}
        pagination={{ dynamicBullets: true, clickable: true }}
        autoplay={{
          delay: 4500,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        loop
        className="home-hero-swiper w-full h-full"
      >
        {slides.map((item, index) => (
          <SwiperSlide key={item.id}>
            <CarouselSlider genres={genres} item={item} index={index} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
