import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import MovieCard from "@/components/cards/MovieCard";
import type { Movie } from "@/constant/types";

type Props = {
  title: string;
  movies: Movie[];
};

export default function SectionRow({ title, movies }: Props) {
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

  if (!movies.length) return null;

  return (
    <section className="relative py-6 select-none">
      <div className="flex items-center justify-between gap-4 px-8 md:px-12 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-1 h-7 md:h-8 rounded-full bg-red-600 shadow-[0_0_12px_var(--accent-glow)] shrink-0" />
          <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] text-white tracking-wide truncate">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            disabled={!canLeft}
            onClick={() => scrollByPage(-1)}
            className="w-8 h-8 rounded-full border border-white/10 bg-white/5 text-white flex items-center justify-center transition-all hover:bg-white/15 hover:border-white/25 disabled:opacity-25 disabled:pointer-events-none"
          >
            <FaChevronLeft size={12} />
          </button>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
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
        {movies.map((movie) => (
          <div key={movie.id} className="shrink-0">
            <MovieCard movie={movie} size="large" />
          </div>
        ))}
      </div>
    </section>
  );
}
