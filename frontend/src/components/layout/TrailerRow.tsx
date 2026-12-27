import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { FaChevronLeft, FaChevronRight, FaPlay } from "react-icons/fa6";
import { TrailerModal } from "@/components/modals/TrailerButtonModel";
import AppImage from "@/components/ui/AppImage";

export type TrailerClip = {
  id?: string;
  key: string;
  name: string;
  type: string;
  site: string;
};

export default function TrailerRow({ videos }: { videos: TrailerClip[] }) {
  const clips = useMemo(
    () =>
      videos.filter(
        (v) =>
          v.site === "YouTube" &&
          v.key &&
          (v.type === "Trailer" || v.type === "Teaser"),
      ),
    [videos],
  );

  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({
    active: false,
    moved: false,
    startX: 0,
    scrollLeft: 0,
  });

  const [active, setActive] = useState<TrailerClip | null>(null);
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
  }, [updateArrows, clips.length]);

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

  if (!clips.length) return null;

  return (
    <>
      <section className="relative py-6 select-none">
        <div className="flex items-center justify-between gap-4 px-8 md:px-12 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-1 h-7 md:h-8 rounded-full shadow-[0_0_12px_var(--accent-glow)] shrink-0"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] text-white tracking-wide truncate">
              Trailers &amp; clips
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Scroll trailers left"
              disabled={!canLeft}
              onClick={() => scrollByPage(-1)}
              className="w-8 h-8 rounded-full border border-white/10 bg-white/5 text-white flex items-center justify-center transition-all hover:bg-white/15 hover:border-white/25 disabled:opacity-25 disabled:pointer-events-none"
            >
              <FaChevronLeft size={12} />
            </button>
            <button
              type="button"
              aria-label="Scroll trailers right"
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
          {clips.map((video) => (
            <button
              key={video.id || video.key}
              type="button"
              onClick={() => setActive(video)}
              className="group w-[260px] md:w-[320px] shrink-0 text-left cursor-pointer"
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden ring-1 ring-white/10 bg-zinc-900 group-hover:ring-white/30 transition-all duration-300 shadow-lg">
                <AppImage
                  src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                  alt={video.name}
                  fill
                  className="object-cover brightness-[0.85] group-hover:brightness-105 group-hover:scale-105 transition-all duration-300"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
                  <span
                    className="w-12 h-12 rounded-full text-white flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110"
                    style={{
                      backgroundColor: "var(--accent-color)",
                      boxShadow: "0 4px 16px var(--accent-glow)",
                    }}
                  >
                    <FaPlay size={16} className="ml-0.5" />
                  </span>
                </div>
              </div>
              <div className="px-0.5 mt-2.5">
                <p
                  className="text-sm font-semibold text-white line-clamp-1 group-hover:text-neutral-200 transition-colors"
                  style={{ fontFamily: "var(--font-roboto), sans-serif" }}
                >
                  {video.name}
                </p>
                <span
                  className="text-[10px] uppercase tracking-wider font-bold"
                  style={{ color: "var(--accent-color)" }}
                >
                  {video.type}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <TrailerModal
        trailerKey={active?.key}
        title={active?.name}
        onClose={() => setActive(null)}
      />
    </>
  );
}
