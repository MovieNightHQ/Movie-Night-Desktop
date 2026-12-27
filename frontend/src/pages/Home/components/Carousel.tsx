import { BannerSkeleton } from "@/components/ui/Skeleton";
import { useBannerMovies } from "@/hooks/useBannerMovies";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import { Autoplay, EffectFade, Keyboard, Pagination } from "swiper/modules";
import CarouselSlider from "./CarouselSlider";

export default function Carousel() {
  const { slides, genres, isLoading } = useBannerMovies();

  if (isLoading || !slides.length) {
    return <BannerSkeleton />;
  }

  if (!slides.length) {
    return (
      <div className="w-full h-full bg-neutral-950 flex items-center justify-center">
        <p className="text-neutral-400 text-sm">
          No featured titles right now.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-screen min-h-[480px] max-h-[550px] relative p-4">
      <Swiper
        modules={[ EffectFade,Pagination, Autoplay,Keyboard]}
        effect={"fade"}
        keyboard={{ enabled: true }}
        fadeEffect={{ crossFade: true }}
        spaceBetween={0}
        slidesPerView={1}
        pagination={{ dynamicBullets: true, clickable: true }}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        loop
        className="home-hero-swiper w-full h-full rounded-2xl ring-1 ring-neutral-800/80 shadow-2xl shadow-neutral-900/90"
      >
        {slides.map((item, index) => (
          <SwiperSlide key={item.id}>
            <CarouselSlider
              key={item.id}
              genres={genres}
              item={item}
              index={index}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
