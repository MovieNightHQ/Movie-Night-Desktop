"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { search } from "@/lib/services/tmdb";
import { Movie } from "@/constant/types";
import { encodeId } from "@/lib/hash";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { posterUrl } from "@/constant/main";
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

type QuickSearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function QuickSearchModal({
  isOpen,
  onClose,
}: QuickSearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("mn_search_history");
      if (saved) {
        try {
          setHistory(JSON.parse(saved));
        } catch {
          setHistory([]);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [isOpen]);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await search(query.trim(), 1, "multi");
        setResults((data.results || []).slice(0, 8));
        setSelectedIndex(0);
      } catch (err) {
        console.error("Quick search error:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const saveToHistory = (term: string) => {
    if (!term.trim()) return;
    const updated = [term, ...history.filter((h) => h !== term)].slice(0, 5);
    setHistory(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("mn_search_history", JSON.stringify(updated));
    }
  };

  const navigateToResult = (item: Movie) => {
    saveToHistory(item.title || item.name || query);
    onClose();

    const isTv = item.media_type === "tv";
    const isPerson = item.media_type === "person";
    const encoded = encodeId(item.id);

    if (isPerson) {
      router.push(`/actor?id=${encoded}`);
    } else if (isTv) {
      router.push(`/tv?id=${encoded}`);
    } else {
      router.push(`/movie?id=${encoded}`);
    }
  };

  const handleFullSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    saveToHistory(searchTerm.trim());
    onClose();
    router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (results.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length > 0) {
        setSelectedIndex(
          (prev) => (prev - 1 + results.length) % results.length,
        );
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results.length > 0 && results[selectedIndex]) {
        navigateToResult(results[selectedIndex]);
      } else if (query.trim()) {
        handleFullSearch(query);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-3xl shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[80vh] transition-all"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Header Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-neutral-800/80 bg-neutral-900/60">
          <FaSearch className="text-neutral-400 text-lg shrink-0" />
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
              onClick={() => setQuery("")}
              className="text-neutral-500 hover:text-white p-1"
            >
              <FaXmark size={16} />
            </button>
          )}
          <span className="hidden sm:inline-block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500 bg-neutral-800 border border-neutral-700/60 px-2 py-1 rounded-md">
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
                  ? posterUrl + item.poster_path
                  : item.profile_path
                    ? posterUrl + item.profile_path
                    : generateMovieAvatar(title);

                return (
                  <div
                    key={`${item.media_type}-${item.id}`}
                    onClick={() => navigateToResult(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`flex items-center gap-4 px-3.5 py-2.5 rounded-2xl cursor-pointer transition-all ${
                      isSelected
                        ? "bg-neutral-800/90 border border-neutral-700/80 shadow-lg"
                        : "hover:bg-neutral-900/50 border border-transparent"
                    }`}
                  >
                    <div className="relative w-11 h-15 rounded-xl overflow-hidden bg-neutral-900 shrink-0 border border-neutral-800">
                      <Image
                        src={imageSrc}
                        alt={title}
                        fill
                        className="object-cover"
                        sizes="44px"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white truncate">
                          {title}
                        </h4>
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
                          <span className="flex items-center gap-1 text-amber-400 font-bold">
                            <FaStar size={10} />
                            {item.vote_average.toFixed(1)}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <FaChevronRight className="text-neutral-600 text-xs shrink-0" />
                  </div>
                );
              })}
            </div>
          ) : query.trim() ? (
            <div className="py-12 text-center text-neutral-500">
              <p className="text-sm font-semibold">
                No titles found matching &quot;{query}&quot;
              </p>
              <button
                onClick={() => handleFullSearch(query)}
                className="mt-3 px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs font-bold text-white hover:bg-neutral-800 transition-all"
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
                      onClick={() => {
                        setHistory([]);
                        localStorage.removeItem("mn_search_history");
                      }}
                      className="hover:text-red-400 text-[10px] underline"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 px-3">
                    {history.map((term) => (
                      <button
                        key={term}
                        onClick={() => {
                          setQuery(term);
                        }}
                        className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs font-semibold text-neutral-300 transition-all flex items-center gap-2"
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
        <div className="px-5 py-3 border-t border-neutral-900 bg-neutral-950 flex justify-between items-center text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
          <div className="flex gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-neutral-900 border border-neutral-800 rounded text-[9px]">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 bg-neutral-900 border border-neutral-800 rounded text-[9px]">
                ↓
              </kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-neutral-900 border border-neutral-800 rounded text-[9px]">
                ↵
              </kbd>
              Select
            </span>
          </div>
          <button
            onClick={() => handleFullSearch(query)}
            className="text-red-500 hover:underline"
          >
            Full Search Page →
          </button>
        </div>
      </div>
    </div>
  );
}
