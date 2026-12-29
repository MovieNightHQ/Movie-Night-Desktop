import { useEffect, useRef, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSearch,
  FaHistory,
  FaFilm,
  FaTv,
  FaUser,
  FaChevronRight,
  FaStar,
} from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import AppImage from "@/components/ui/AppImage";
import { imageUrl } from "@movienighthq/tmdb";
import type { Movie } from "@/types";
import { useQuickSearch } from "@/hooks/useQuickSearch";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";

type QuickSearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function QuickSearchModal({
  isOpen,
  onClose,
}: QuickSearchModalProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const {
    query,
    setQuery,
    results,
    loading,
    selectedIndex,
    setSelectedIndex,
    history,
    saveToHistory,
    clearHistory,
  } = useQuickSearch(isOpen);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    itemRefs.current[selectedIndex]?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [selectedIndex]);

  const navigateToResult = (item: Movie) => {
    saveToHistory(item.title || item.name || query);
    onClose();

    const encoded = encodeId(item.id);
    if (item.media_type === "person") {
      navigate(routes.actor(encoded));
    } else if (item.media_type === "tv") {
      navigate(routes.tv(encoded));
    } else {
      navigate(routes.movie(encoded));
    }
  };

  const handleFullSearch = (searchTerm: string) => {
    const clean = searchTerm.trim();
    onClose();
    if (!clean) {
      navigate("/search");
      return;
    }
    saveToHistory(clean);
    navigate(`/search?q=${encodeURIComponent(clean)}`);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[selectedIndex]) {
        navigateToResult(results[selectedIndex]);
      } else {
        handleFullSearch(query);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-neutral-950/95 border border-white/10 rounded-3xl shadow-2xl backdrop-blur-2xl overflow-hidden flex flex-col max-h-[80vh] transition-all"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Header Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10 bg-white/[0.03]">
          <FaSearch className="text-neutral-400 text-base shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, TV shows, actors... (Press Enter)"
            className="flex-1 bg-transparent text-white placeholder-neutral-500 text-sm md:text-base outline-none font-medium"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-neutral-500 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Clear search"
            >
              <FaXmark size={15} />
            </button>
          )}
          <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest text-neutral-400 bg-white/5 border border-white/10 px-2 py-1 rounded-md">
            ESC
          </span>
        </div>

        {/* Results / History Container */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-neutral-500">
              <div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs uppercase tracking-widest font-bold">
                Searching Cinema Database...
              </p>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-neutral-500 flex justify-between items-center">
                <span>Search Results</span>
                <span>Press Enter to Select</span>
              </div>
              {results.map((item, index) => {
                const isSelected = index === selectedIndex;
                const title = item.title || item.name || "Untitled";
                const isTv = item.media_type === "tv";
                const isPerson = item.media_type === "person";
                const year = (
                  item.release_date ||
                  item.first_air_date ||
                  ""
                ).split("-")[0];
                const imageSrc = item.poster_path
                  ? imageUrl(item.poster_path, "w500")!
                  : item.profile_path
                    ? imageUrl(item.profile_path, "w500")!
                    : generateMovieAvatar(title);

                return (
                  <div
                    key={`${item.media_type}-${item.id}`}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    onClick={() => navigateToResult(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`flex items-center gap-4 px-3.5 py-2.5 rounded-2xl cursor-pointer transition-all ${
                      isSelected
                        ? "bg-white/10 border border-white/15 shadow-lg"
                        : "hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <div className="relative w-11 h-15 rounded-xl overflow-hidden bg-neutral-900 shrink-0 border border-white/10">
                      <AppImage
                        src={imageSrc}
                        alt={title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p
                          className="text-sm font-semibold text-white truncate tracking-normal"
                          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
                        >
                          {title}
                        </p>
                        {isTv ? (
                          <span className="flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30">
                            <FaTv size={9} /> TV
                          </span>
                        ) : isPerson ? (
                          <span className="flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            <FaUser size={9} /> Actor
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-red-500/20 text-red-400 border border-red-500/30">
                            <FaFilm size={9} /> Movie
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-neutral-400 mt-1">
                        {year ? <span>{year}</span> : null}
                        {item.vote_average ? (
                          <span className="flex items-center gap-1 text-white font-semibold">
                            <FaStar style={{ color: "var(--accent-color)" }} size={10} />
                            {item.vote_average.toFixed(1)}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <FaChevronRight className="text-neutral-500 text-xs shrink-0" />
                  </div>
                );
              })}
            </div>
          ) : query.trim() ? (
            <div className="py-12 text-center text-neutral-500">
              <p className="text-sm font-semibold text-neutral-300">
                No titles found matching &quot;{query}&quot;
              </p>
              <button
                type="button"
                onClick={() => handleFullSearch(query)}
                className="mt-3 px-4 py-2 bg-white/10 border border-white/15 rounded-xl text-xs font-bold text-white hover:bg-white/15 transition-all"
              >
                Perform Deep Search for &quot;{query}&quot;
              </button>
            </div>
          ) : (
            <div className="py-4 space-y-4">
              {history.length > 0 && (
                <div>
                  <div className="flex justify-between items-center px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    <span className="flex items-center gap-1.5">
                      <FaHistory size={10} /> Recent Searches
                    </span>
                    <button
                      type="button"
                      onClick={clearHistory}
                      className="hover:text-red-400 text-[10px] underline"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 px-3">
                    {history.map((term) => (
                      <button
                        type="button"
                        key={term}
                        onClick={() => setQuery(term)}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold text-neutral-300 transition-all flex items-center gap-2"
                      >
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="px-3 pt-2 text-center text-xs text-neutral-500">
                Type anything to search Movies, TV series, or Actors in real
                time.
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-5 py-3 border-t border-white/10 bg-black/40 flex justify-between items-center text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
          <div className="flex gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-[9px]">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-[9px]">
                ↓
              </kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-[9px]">
                ↵
              </kbd>
              Select
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleFullSearch(query)}
            className="text-red-400 hover:text-red-300 hover:underline transition-colors"
          >
            Full Search Page →
          </button>
        </div>
      </div>
    </div>
  );
}
