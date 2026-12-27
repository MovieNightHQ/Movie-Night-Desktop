import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { Link } from "react-router-dom";
import AppImage from "@/components/ui/AppImage";
import { posterUrl } from "@/constant/main";
import type { Cast, CastSectionProps } from "@/constant/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

export default function CastRow({
  cast,
  limit = 16,
  movieId,
  navig,
}: CastSectionProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({
    active: false,
    moved: false,
    startX: 0,
    scrollLeft: 0,
  });

  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const displayCast = limit ? (cast ?? []).slice(0, limit) : (cast ?? []);
  const hasMore = Boolean(limit && movieId && (cast?.length ?? 0) > limit);
  const castPageHref =
    navig === "tv"
      ? routes.tvCast(encodeId(Number(movieId)))
      : routes.movieCast(encodeId(Number(movieId)));

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanLeft(el.scrollLeft > 12);
    setCanRight(el.scrollLeft < max - 12);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, displayCast.length]);

  const scrollByPage = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.round(el.clientWidth * 0.82),
      behavior: "smooth",
    });
  };

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    const el = scrollerRef.current;
    if (!el || e.button !== 0) return;
    dragState.current = {
      active: true,
      moved: false,
      startX: e.pageX,
      scrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = scrollerRef.current;
    if (!el || !dragState.current.active) return;
    const delta = e.pageX - dragState.current.startX;
    if (Math.abs(delta) > 5) {
      dragState.current.moved = true;
    }
    if (dragState.current.moved) {
      el.scrollLeft = dragState.current.scrollLeft - delta;
    }
  };

  const stopDragging = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);
  };

  const handleClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragState.current.moved = false;
    }
  };

  if (!cast?.length) return null;

  return (
    <section className="relative py-6 select-none">
      <div className="flex items-center justify-between gap-4 px-8 md:px-12 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="w-1 h-7 md:h-8 rounded-full shadow-[0_0_12px_var(--accent-glow)] shrink-0"
            style={{ backgroundColor: "var(--accent-color)" }}
          />
          <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] text-white tracking-wide truncate">
            Cast
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasMore && (
            <Link
              to={castPageHref}
              className="mr-1 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-neutral-300 transition-colors hover:border-white/25 hover:bg-white/15 hover:text-white"
            >
              See all ({cast.length})
            </Link>
          )}
          <button
            type="button"
            aria-label="Scroll Cast left"
            disabled={!canLeft}
            onClick={() => scrollByPage(-1)}
            className="w-8 h-8 rounded-full border border-white/10 bg-white/5 text-white flex items-center justify-center transition-all hover:bg-white/15 hover:border-white/25 disabled:opacity-25 disabled:pointer-events-none"
          >
            <FaChevronLeft size={12} />
          </button>
          <button
            type="button"
            aria-label="Scroll Cast right"
            disabled={!canRight}
            onClick={() => scrollByPage(1)}
            className="w-8 h-8 rounded-full border border-white/10 bg-white/5 text-white flex items-center justify-center transition-all hover:bg-white/15 hover:border-white/25 disabled:opacity-25 disabled:pointer-events-none"
          >
            <FaChevronRight size={12} />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        onClickCapture={handleClickCapture}
        className={`flex gap-3.5 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth py-1 px-8 md:px-12 ${
          isDragging ? "cursor-grabbing scroll-auto" : "cursor-grab"
        }`}
      >
        {displayCast.map((item: Cast) => {
          const fallback = generateMovieAvatar(item.name);
          const imageSrc = item.profile_path
            ? `${posterUrl}${item.profile_path}`
            : fallback;

          return (
            <Link
              to={routes.actor(encodeId(item.id))}
              key={item.id}
              className="group w-[144px] min-w-[144px] md:w-[162px] md:min-w-[162px] shrink-0"
            >
              <div className="relative aspect-2/3 overflow-hidden rounded-xl ring-1 ring-white/10 group-hover:ring-white/30 mb-2.5 shadow-lg transition-all duration-300">
                <AppImage
                  src={imageSrc}
                  fallbackSrc={fallback}
                  alt={item.name}
                  fill
                  className="object-cover brightness-[0.86] group-hover:brightness-105 group-hover:scale-105 transition-all duration-300"
                />
              </div>
              <p
                className="text-sm font-semibold text-white truncate group-hover:text-red-500 transition-colors"
                style={{ fontFamily: "var(--font-roboto), sans-serif" }}
              >
                {item.name}
              </p>
              <p className="text-xs text-neutral-400 truncate mt-0.5">
                {item.character}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
