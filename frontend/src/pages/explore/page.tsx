import { FaFilm, FaFilter, FaRotateLeft, FaTv } from "react-icons/fa6";
import MediaGrid from "@/components/ui/MediaGrid";
import Pagination from "@/components/ui/Pagination";
import { useExploreCatalog } from "@/hooks/useExploreCatalog";
import ExploreActiveChips from "@/pages/explore/components/ExploreActiveChips";
import ExploreFilterBar from "@/pages/explore/components/ExploreFilterBar";

export default function ExplorePage() {
  const {
    currentYear,
    mediaType,
    setMediaType,
    year,
    setYear,
    minRating,
    setMinRating,
    selectedGenres,
    toggleGenre,
    region,
    setRegion,
    contentLang,
    setContentLang,
    sortBy,
    setSortBy,
    page,
    setPage,
    resetFilters,
    activeFilterCount,
    results,
    totalPages,
    totalResults,
    loading,
  } = useExploreCatalog();

  const clearAllGenres = () => {
    selectedGenres.forEach((id) => toggleGenre(id));
  };

  return (
    <div className="w-full min-h-full bg-black text-white px-8 md:px-12 py-8 selection:bg-red-600/30">
      <div className="mb-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-1 h-9 rounded-full shadow-[0_0_15px_var(--accent-glow)] shrink-0"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <div>
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-wider leading-none text-white"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                Explore Catalog
              </h1>
              <p className="text-xs font-medium tracking-wide text-neutral-400 mt-1">
                {totalResults.toLocaleString()} titles available
              </p>
            </div>
          </div>

          <div className="flex self-start sm:self-auto bg-neutral-900/80 border border-white/10 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setMediaType("movie")}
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
              type="button"
              onClick={() => setMediaType("tv")}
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

        <ExploreFilterBar
          activeFilterCount={activeFilterCount}
          sortBy={sortBy}
          selectedGenres={selectedGenres}
          year={year}
          currentYear={currentYear}
          minRating={minRating}
          region={region}
          contentLang={contentLang}
          onSortChange={setSortBy}
          onToggleGenre={toggleGenre}
          onClearGenres={clearAllGenres}
          onYearChange={setYear}
          onMinRatingChange={setMinRating}
          onRegionChange={setRegion}
          onContentLangChange={setContentLang}
          onReset={resetFilters}
        />

        {activeFilterCount > 0 && (
          <ExploreActiveChips
            selectedGenres={selectedGenres}
            minRating={minRating}
            year={year}
            currentYear={currentYear}
            region={region}
            contentLang={contentLang}
            sortBy={sortBy}
            onToggleGenre={toggleGenre}
            onClearMinRating={() => setMinRating(0)}
            onClearYear={() => setYear(currentYear)}
            onClearRegion={() => setRegion("")}
            onClearLang={() => setContentLang("")}
            onClearSort={() => setSortBy("popularity.desc")}
            onResetAll={resetFilters}
          />
        )}
      </div>

      {loading || results.length > 0 ? (
        <div className="space-y-12">
          <MediaGrid
            items={results}
            loading={loading}
            forcedMediaType={mediaType}
            cardSize="full"
            columnsClassName="grid grid-cols-[repeat(auto-fill,minmax(175px,1fr))] gap-5 w-full"
          />
          {!loading && (
            <div className="border-t border-white/5 pt-8 pb-12">
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-28 border border-white/10 rounded-3xl bg-neutral-900/20 text-center px-6">
          <div className="w-16 h-16 bg-neutral-900 rounded-2xl border border-white/10 flex items-center justify-center mb-4 text-neutral-500 shadow-inner">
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
            type="button"
            onClick={resetFilters}
            className="px-6 py-3 bg-red-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-red-700 transition-all active:scale-95 shadow-md shadow-red-950/40 flex items-center gap-2"
          >
            <FaRotateLeft size={11} />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
