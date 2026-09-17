"use client";
import { useState, useEffect } from "react";
import { DiscoverParams, Movie } from "@/constant/types";
import MovieCard from "@/components/cards/MovieCard";
import { MovieCardSkeleton } from "@/components/ui/Skeleton";
import { GENRE_MAP, LANGUAGES, REGIONS, SORT_OPTIONS } from "@/constant/main";
import { discover } from "@/lib/services/tmdb";
import {
  FaChevronLeft,
  FaChevronRight,
  FaXmark,
  FaFilter,
  FaStar,
  FaFilm,
  FaTv,
  FaRotateLeft,
  FaSliders,
} from "react-icons/fa6";
import { HiOutlineChevronDown } from "react-icons/hi2";

export default function ExploreClient() {
  const currentYear = new Date().getFullYear();
  const [mediaType, setMediaType] = useState<"movie" | "tv">("movie");
  const [year, setYear] = useState<number>(currentYear);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [region, setRegion] = useState("");
  const [contentLang, setContentLang] = useState("");
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [page, setPage] = useState(1);

  const [results, setResults] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id],
    );
    setPage(1);
  };

  const resetFilters = () => {
    setYear(currentYear);
    setMinRating(0);
    setSelectedGenres([]);
    setRegion("");
    setContentLang("");
    setSortBy("popularity.desc");
    setPage(1);
  };

  const activeFilterCount =
    selectedGenres.length +
    (minRating > 0 ? 1 : 0) +
    (year < currentYear ? 1 : 0) +
    (region !== "" ? 1 : 0) +
    (contentLang !== "" ? 1 : 0) +
    (sortBy !== "popularity.desc" ? 1 : 0);

  useEffect(() => {
    async function fetchResults() {
      setLoading(true);
      const params: DiscoverParams = {
        page,
        sort_by: sortBy,
      };

      if (region) params.region = region;
      if (contentLang) params.with_original_language = contentLang;

      if (selectedGenres.length > 0) {
        params.with_genres = selectedGenres.join(",");
      }

      if (minRating > 0) {
        params["vote_average.gte"] = minRating;
      }

      if (year < currentYear) {
        if (mediaType === "movie") {
          params.primary_release_year = String(year);
        } else {
          params.first_air_date_year = String(year);
        }
      }

      try {
        const data = await discover(mediaType, params);
        setResults(data.results || []);
        setTotalPages(Math.min(data.total_pages || 1, 500));
        setTotalResults(data.total_results || 0);
      } catch (err) {
        console.error("Discover API error:", err);
        setResults([]);
        setTotalPages(1);
        setTotalResults(0);
      } finally {
        setLoading(false);
      }

      // Scroll the main container to top
      const mainContainer = document.querySelector("main");
      if (mainContainer) {
        mainContainer.scrollTo({ top: 0, behavior: "smooth" });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    fetchResults();
  }, [
    mediaType,
    year,
    minRating,
    selectedGenres,
    region,
    contentLang,
    sortBy,
    page,
    currentYear,
  ]);

  // Helper mapping from Genre ID to name
  const genreIdToNameMap = Object.entries(GENRE_MAP).reduce<
    Record<number, string>
  >((acc, [name, id]) => {
    acc[id] = name.replace(/_/g, " ");
    return acc;
  }, {});

  const currentSortOption = SORT_OPTIONS.find((opt) => opt.value === sortBy);
  const currentRegionOption = REGIONS.find((opt) => opt.value === region);
  const currentLangOption = LANGUAGES.find((opt) => opt.value === contentLang);

  return (
    <div className="w-full min-h-full bg-black text-white p-4 sm:p-6 lg:p-8 selection:bg-red-600/30">
      <style
        dangerouslySetInnerHTML={{
          __html: `
          .custom-slider {
            -webkit-appearance: none;
            width: 100%;
            height: 6px;
            border-radius: 12px;
            outline: none;
            cursor: pointer;
            transition: all 0.3s ease;
          }
          .custom-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            border: 2px solid #050505;
            background: var(--accent-color);
            box-shadow: 0 0 10px var(--accent-glow);
            transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          }
          .custom-slider::-webkit-slider-thumb:hover {
            transform: scale(1.25);
          }
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #2a2a2a;
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #444;
          }
        `,
        }}
      />

      {/* Page Header */}
      <div className="mb-8 border-b border-white/5 pb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-10 bg-red-600 rounded-full shadow-[0_0_15px_var(--accent-glow)] shrink-0" />
            <div>
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-wider leading-none text-white"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                Explore Catalog
              </h1>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400 mt-1">
                Discovering {totalResults.toLocaleString()} Titles • TMDB Live
                Database
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Toggle Filters Button for Mobile/Tablet */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs font-bold uppercase tracking-wider text-neutral-300 hover:text-white hover:border-red-600 transition-all"
            >
              <FaSliders className="text-red-500" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Quick Media Segment Switch in Header */}
            <div className="flex bg-neutral-900/80 border border-neutral-800 rounded-xl p-1 shadow-inner">
              <button
                onClick={() => {
                  setMediaType("movie");
                  setPage(1);
                }}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                  mediaType === "movie"
                    ? "bg-red-600 text-white shadow-md shadow-red-950/50"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <FaFilm size={12} />
                <span>Movies</span>
              </button>
              <button
                onClick={() => {
                  setMediaType("tv");
                  setPage(1);
                }}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                  mediaType === "tv"
                    ? "bg-red-600 text-white shadow-md shadow-red-950/50"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <FaTv size={12} />
                <span>TV Shows</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Chips Bar */}
        {activeFilterCount > 0 && (
          <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mr-1 flex items-center gap-1.5">
              <FaFilter className="text-red-500 text-[10px]" />
              Active Filters:
            </span>

            {/* Genre Chips */}
            {selectedGenres.map((id) => (
              <button
                key={id}
                onClick={() => toggleGenre(id)}
                className="group flex items-center gap-1.5 bg-neutral-800/80 hover:bg-red-600/20 text-neutral-200 hover:text-red-400 border border-neutral-700/50 hover:border-red-600/40 px-3 py-1 rounded-xl text-xs font-medium transition-all"
              >
                <span>{genreIdToNameMap[id]}</span>
                <FaXmark
                  size={10}
                  className="text-neutral-400 group-hover:text-red-400"
                />
              </button>
            ))}

            {/* Min Rating Chip */}
            {minRating > 0 && (
              <button
                onClick={() => setMinRating(0)}
                className="group flex items-center gap-1.5 bg-neutral-800/80 hover:bg-red-600/20 text-neutral-200 hover:text-red-400 border border-neutral-700/50 hover:border-red-600/40 px-3 py-1 rounded-xl text-xs font-medium transition-all"
              >
                <span>≥ {minRating} ★</span>
                <FaXmark
                  size={10}
                  className="text-neutral-400 group-hover:text-red-400"
                />
              </button>
            )}

            {/* Year Chip */}
            {year < currentYear && (
              <button
                onClick={() => setYear(currentYear)}
                className="group flex items-center gap-1.5 bg-neutral-800/80 hover:bg-red-600/20 text-neutral-200 hover:text-red-400 border border-neutral-700/50 hover:border-red-600/40 px-3 py-1 rounded-xl text-xs font-medium transition-all"
              >
                <span>Released: {year}</span>
                <FaXmark
                  size={10}
                  className="text-neutral-400 group-hover:text-red-400"
                />
              </button>
            )}

            {/* Region Chip */}
            {region && (
              <button
                onClick={() => setRegion("")}
                className="group flex items-center gap-1.5 bg-neutral-800/80 hover:bg-red-600/20 text-neutral-200 hover:text-red-400 border border-neutral-700/50 hover:border-red-600/40 px-3 py-1 rounded-xl text-xs font-medium transition-all"
              >
                <span>Region: {currentRegionOption?.label}</span>
                <FaXmark
                  size={10}
                  className="text-neutral-400 group-hover:text-red-400"
                />
              </button>
            )}

            {/* Content Language Chip */}
            {contentLang && (
              <button
                onClick={() => setContentLang("")}
                className="group flex items-center gap-1.5 bg-neutral-800/80 hover:bg-red-600/20 text-neutral-200 hover:text-red-400 border border-neutral-700/50 hover:border-red-600/40 px-3 py-1 rounded-xl text-xs font-medium transition-all"
              >
                <span>Language: {currentLangOption?.label}</span>
                <FaXmark
                  size={10}
                  className="text-neutral-400 group-hover:text-red-400"
                />
              </button>
            )}

            {/* Sort Chip */}
            {sortBy !== "popularity.desc" && (
              <button
                onClick={() => setSortBy("popularity.desc")}
                className="group flex items-center gap-1.5 bg-neutral-800/80 hover:bg-red-600/20 text-neutral-200 hover:text-red-400 border border-neutral-700/50 hover:border-red-600/40 px-3 py-1 rounded-xl text-xs font-medium transition-all"
              >
                <span>Sort: {currentSortOption?.label}</span>
                <FaXmark
                  size={10}
                  className="text-neutral-400 group-hover:text-red-400"
                />
              </button>
            )}

            {/* Reset All Button */}
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-[11px] font-bold text-red-500 hover:text-red-400 underline underline-offset-4 ml-2 transition-colors"
            >
              <FaRotateLeft size={10} />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Layout */}
      <div className="flex flex-col lg:flex-row-reverse gap-8 items-start w-full">
        {/* Desktop Left Filter Panel */}
        <aside
          className={`w-full lg:w-72 xl:w-80 shrink-0 ${
            showMobileFilters ? "block" : "hidden lg:block"
          }`}
        >
          <div className="bg-neutral-900/40 backdrop-blur-xl border border-neutral-800 rounded-3xl p-6 shadow-2xl space-y-6 lg:sticky lg:top-4">
            {/* Filter Panel Header */}
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800/80">
              <div className="flex items-center gap-2">
                <FaSliders className="text-red-500" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                  Refine Catalog
                </h2>
              </div>

              {activeFilterCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="text-[11px] font-bold text-neutral-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                >
                  <FaRotateLeft size={10} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Sort Criteria Dropdown */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Sort Criteria
              </label>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-neutral-900 border border-neutral-800 text-white text-xs font-semibold rounded-xl py-3 px-4 appearance-none outline-none focus:border-red-600 transition-all cursor-pointer hover:bg-neutral-800/80"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-neutral-900 text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500">
                  <HiOutlineChevronDown size={14} />
                </div>
              </div>
            </div>

            {/* Genres Tag Pills */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Genres
                </label>
                {selectedGenres.length > 0 && (
                  <span className="text-[10px] font-bold text-red-500">
                    {selectedGenres.length} selected
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
                {Object.entries(GENRE_MAP).map(([name, id]) => {
                  const isSelected = selectedGenres.includes(id);
                  const cleanName = name.replace(/_/g, " ");
                  return (
                    <button
                      key={id}
                      onClick={() => toggleGenre(id)}
                      className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition-all duration-200 ${
                        isSelected
                          ? "bg-red-600 text-white shadow-md shadow-red-950/40 border border-red-500 scale-[1.02]"
                          : "bg-neutral-800/40 border border-neutral-700/40 text-neutral-400 hover:text-white hover:border-red-600/40 hover:bg-neutral-800"
                      }`}
                    >
                      {cleanName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Release Year Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Release Year
                </label>
                <span className="text-xs font-bold text-red-500">{year}</span>
              </div>
              <input
                type="range"
                min="1900"
                max={currentYear}
                value={year}
                onChange={(e) => {
                  setYear(Number(e.target.value));
                  setPage(1);
                }}
                className="custom-slider"
                style={{
                  background: `linear-gradient(to right, var(--accent-color) ${
                    ((year - 1900) / (currentYear - 1900)) * 100
                  }%, #2a2a2a ${((year - 1900) / (currentYear - 1900)) * 100}%)`,
                }}
              />
              <div className="flex justify-between text-[10px] text-neutral-500 mt-2 font-bold">
                <span>1900</span>
                <span>{currentYear}</span>
              </div>
            </div>

            {/* Minimum Rating Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Min Rating
                </label>
                <span className="text-xs font-bold text-red-500 flex items-center gap-1">
                  <FaStar size={10} />
                  {minRating > 0 ? `${minRating}` : "Any"}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={minRating}
                onChange={(e) => {
                  setMinRating(Number(e.target.value));
                  setPage(1);
                }}
                className="custom-slider"
                style={{
                  background: `linear-gradient(to right, var(--accent-color) ${
                    (minRating / 10) * 100
                  }%, #2a2a2a ${(minRating / 10) * 100}%)`,
                }}
              />
            </div>

            {/* Region Dropdown */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Region
              </label>
              <div className="relative">
                <select
                  value={region}
                  onChange={(e) => {
                    setRegion(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-neutral-900 border border-neutral-800 text-white text-xs font-semibold rounded-xl py-3 px-4 appearance-none outline-none focus:border-red-600 transition-all cursor-pointer hover:bg-neutral-800/80"
                >
                  {REGIONS.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-neutral-900 text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500">
                  <HiOutlineChevronDown size={14} />
                </div>
              </div>
            </div>

            {/* Content Language Dropdown */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Content Language
              </label>
              <div className="relative">
                <select
                  value={contentLang}
                  onChange={(e) => {
                    setContentLang(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-neutral-900 border border-neutral-800 text-white text-xs font-semibold rounded-xl py-3 px-4 appearance-none outline-none focus:border-red-600 transition-all cursor-pointer hover:bg-neutral-800/80"
                >
                  {LANGUAGES.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-neutral-900 text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500">
                  <HiOutlineChevronDown size={14} />
                </div>
              </div>
            </div>

            {/* Clear All Filters Button */}
            <button
              onClick={resetFilters}
              className="w-full py-3 bg-neutral-800/60 hover:bg-red-600 border border-neutral-700/50 hover:border-red-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-300 shadow-md active:scale-95 flex items-center justify-center gap-2"
            >
              <FaRotateLeft size={11} />
              <span>Reset All Filters</span>
            </button>
          </div>
        </aside>

        {/* Main Results Display Grid */}
        <main className="flex-1 min-w-0 w-full">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 w-full justify-items-center">
              {[...Array(12)].map((_, i) => (
                <MovieCardSkeleton key={i} />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-12">
              {/* Responsive Desktop Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 w-full justify-items-center">
                {results.map((movie) => (
                  <div key={movie.id} className="w-full flex justify-center">
                    <MovieCard movie={{ ...movie, media_type: mediaType }} />
                  </div>
                ))}
              </div>

              {/* Desktop Pagination Controls */}
              <div className="flex items-center justify-center border-t border-white/5 pt-8 pb-12">
                <div className="flex flex-row gap-4 items-center">
                  <button
                    disabled={page <= 1}
                    onClick={() => {
                      setPage(page - 1);
                      const mainEl = document.querySelector("main");
                      if (mainEl)
                        mainEl.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group flex items-center gap-2 px-5 py-3 bg-neutral-900/60 border border-neutral-800 rounded-xl hover:bg-red-600 hover:border-red-600 transition-all disabled:opacity-20 disabled:hover:bg-neutral-900/60 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-wider"
                  >
                    <FaChevronLeft className="group-hover:-translate-x-0.5 transition-transform" />
                    <span>Prev</span>
                  </button>

                  <div className="flex items-center gap-2 px-5 py-3 bg-neutral-900/40 rounded-xl border border-white/5">
                    <span className="text-red-500 font-black text-sm">
                      {page}
                    </span>
                    <span className="text-neutral-600 font-bold">/</span>
                    <span className="text-neutral-400 font-bold text-xs">
                      {totalPages}
                    </span>
                  </div>

                  <button
                    disabled={page >= totalPages}
                    onClick={() => {
                      setPage(page + 1);
                      const mainEl = document.querySelector("main");
                      if (mainEl)
                        mainEl.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group flex items-center gap-2 px-5 py-3 bg-neutral-900/60 border border-neutral-800 rounded-xl hover:bg-red-600 hover:border-red-600 transition-all disabled:opacity-20 disabled:hover:bg-neutral-900/60 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-wider"
                  >
                    <span>Next</span>
                    <FaChevronRight className="group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Empty State Container */
            <div className="flex flex-col items-center justify-center py-28 border border-neutral-800/80 rounded-3xl bg-neutral-900/20 text-center px-6">
              <div className="w-16 h-16 bg-neutral-900 rounded-2xl border border-neutral-800 flex items-center justify-center mb-4 text-neutral-500 shadow-inner">
                <FaFilter size={24} />
              </div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-2">
                No Titles Found
              </h3>
              <p className="text-neutral-400 text-xs font-medium max-w-sm mb-6">
                We couldn&apos;t find any{" "}
                {mediaType === "movie" ? "movies" : "TV shows"} matching your
                filter criteria.
              </p>
              <button
                onClick={resetFilters}
                className="px-6 py-3 bg-red-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-red-700 transition-all active:scale-95 shadow-md shadow-red-950/40 flex items-center gap-2"
              >
                <FaRotateLeft size={11} />
                <span>Reset All Filters</span>
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
