import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import MovieCard from "@/components/cards/MovieCard";
import type { Movie } from "@/constant/types";

type Props = {
  title: string;
  movies: Movie[];
  seeAllHref?: string | null;
};

export default function SectionRow({ title, movies, seeAllHref }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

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
  }, [updateArrows, movies.length]);

  const scrollByPage = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.round(el.clientWidth * 0.82),
      behavior: "smooth",
    });
  };

  if (!movies.length) return null;

  return (
    <section className="relative px-4 py-7 group/row">
      <div className="flex items-end justify-between gap-4 mb-3 md:mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-1 h-7 md:h-8 rounded-full bg-red-600 shadow-[0_0_12px_var(--accent-glow)] shrink-0" />
          <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] text-white tracking-wide truncate">
            {title}
          </h2>
        </div>
        {seeAllHref ? (
          <Link
            to={seeAllHref}
            className="shrink-0 text-xs md:text-sm font-semibold text-neutral-400 hover:text-white transition-colors"
          >
            See all
          </Link>
        ) : null}
      </div>

      <div className="relative">
        {canLeft ? (
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollByPage(-1)}
            className="absolute left-0 top-0 bottom-8 z-10 w-11 md:w-14 bg-gradient-to-r from-black via-black/80 to-transparent flex items-center justify-start pl-1 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity"
          >
            <span className="w-9 h-9 rounded-full bg-black/70 border border-white/15 text-white hover:bg-red-600 hover:border-red-500 flex items-center justify-center transition-colors">
              <FaChevronLeft size={14} />
            </span>
          </button>
        ) : null}

        {canRight ? (
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollByPage(1)}
            className="absolute right-0 top-0 bottom-8 z-10 w-11 md:w-14 bg-gradient-to-l from-black via-black/80 to-transparent flex items-center justify-end pr-1 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity"
          >
            <span className="w-9 h-9 rounded-full bg-black/70 border border-white/15 text-white hover:bg-red-600 hover:border-red-500 flex items-center justify-center transition-colors">
              <FaChevronRight size={14} />
            </span>
          </button>
        ) : null}

        <div
          ref={scrollerRef}
          className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth snap-x snap-mandatory py-1 px-4"
        >
          {movies.map((movie) => (
            <div key={movie.id} className="snap-start">
              <MovieCard movie={movie} size="large" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
