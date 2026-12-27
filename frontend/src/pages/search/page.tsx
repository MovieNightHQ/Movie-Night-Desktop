import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MediaGrid from "@/components/ui/MediaGrid";
import Pagination from "@/components/ui/Pagination";
import { useSearchCatalog, type SearchMediaType } from "@/hooks/useSearchCatalog";
import { scrollMainToTop } from "@/lib/scroll";

const VALID_TYPES = new Set<SearchMediaType>(["multi", "movie", "tv", "person"]);

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const rawType = searchParams.get("type") || "multi";
  const mediaType: SearchMediaType = VALID_TYPES.has(rawType as SearchMediaType)
    ? (rawType as SearchMediaType)
    : "multi";

  const { movies, totalPages, totalResults, loading } = useSearchCatalog(
    query,
    page,
    mediaType,
  );

  useEffect(() => {
    scrollMainToTop();
  }, [query, page, mediaType]);

  const updateUrl = (nextPage: number, nextType: SearchMediaType) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (nextPage > 1) params.set("page", String(nextPage));
    if (nextType !== "multi") params.set("type", nextType);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-black text-white pt-10 pb-20 px-4 md:px-10 lg:px-20">
      <div className="container mx-auto">
        <div className="mb-8 md:mb-14 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
          <div className="flex-1">
            <h1 className="text-4xl md:text-6xl font-black tracking-wide mb-2 leading-none">
              {query ? (
                <>
                  RESULTS FOR{" "}
                  <span className="text-red-600">
                    &quot;{query.toUpperCase()}&quot;
                  </span>
                </>
              ) : (
                "SEARCH"
              )}
            </h1>
            <div className="h-1 w-50 bg-linear-to-r from-red-700 to-transparent mb-2 rounded-full" />

            <div className="flex items-center gap-4 text-neutral-500 font-bold text-xs md:text-sm uppercase tracking-[0.2em]">
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
                FOUND {totalResults.toLocaleString()} ITEMS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em] hidden sm:block">
              Filter by Type:
            </span>
            <div className="relative group/filter w-full sm:w-auto">
              <select
                value={mediaType}
                onChange={(e) =>
                  updateUrl(1, e.target.value as SearchMediaType)
                }
                className="appearance-none bg-neutral-900 border border-neutral-800 rounded-xl px-6 py-3.5 pr-14 text-[11px] font-black uppercase tracking-[0.1em] text-white hover:border-red-600 hover:bg-neutral-800 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-600/50 w-full sm:w-48"
              >
                <option value="multi">All Items</option>
                <option value="movie">Movies</option>
                <option value="tv">TV Shows</option>
                <option value="person">Actors</option>
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-[8px] opacity-40 group-hover/filter:scale-125 transition-all">
                ▼
              </div>
            </div>
          </div>
        </div>

        {loading || movies.length > 0 ? (
          <>
            <MediaGrid
              items={movies}
              loading={loading}
              forcedMediaType={
                mediaType === "movie" || mediaType === "tv"
                  ? mediaType
                  : undefined
              }
            />
            {!loading && (
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={(next) => updateUrl(next, mediaType)}
                className="mt-16 lg:mt-20"
              />
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center bg-neutral-950/30 rounded-3xl border border-neutral-900">
            <h2 className="text-2xl md:text-3xl font-bold text-neutral-300 mb-2">
              No Results Found
            </h2>
            <p className="text-neutral-600 max-w-md mx-auto">
              {query
                ? `We couldn't find any matches for "${query}". Try searching for another title or adjusting the media type filter.`
                : "Use Quick Search (Ctrl + K) to search movies, TV shows, or actors."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
