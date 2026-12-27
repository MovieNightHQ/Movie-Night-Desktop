import { useEffect, useState, type FormEvent } from "react";
import { FaFilm, FaSearch, FaTv, FaUser } from "react-icons/fa";
import { FaLayerGroup, FaXmark } from "react-icons/fa6";
import { useNavigate, useSearchParams } from "react-router-dom";
import MediaGrid from "@/components/ui/MediaGrid";
import Pagination from "@/components/ui/Pagination";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSearchCatalog, type SearchMediaType } from "@/hooks/useSearchCatalog";
import { scrollMainToTop } from "@/lib/scroll";

const VALID_TYPES = new Set<SearchMediaType>(["multi", "movie", "tv", "person"]);

const TYPE_TABS: { value: SearchMediaType; label: string; Icon: typeof FaFilm }[] = [
  { value: "multi", label: "All", Icon: FaLayerGroup },
  { value: "movie", label: "Movies", Icon: FaFilm },
  { value: "tv", label: "TV Shows", Icon: FaTv },
  { value: "person", label: "Actors", Icon: FaUser },
];

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const rawType = searchParams.get("type") || "multi";
  const mediaType: SearchMediaType = VALID_TYPES.has(rawType as SearchMediaType)
    ? (rawType as SearchMediaType)
    : "multi";

  const [inputValue, setInputValue] = useState(query);
  const debouncedInput = useDebouncedValue(inputValue, 600);

  useEffect(() => {
    setInputValue(query);
  }, [query]);

  const { movies, totalPages, totalResults, loading } = useSearchCatalog(
    query,
    page,
    mediaType,
  );

  useEffect(() => {
    scrollMainToTop();
  }, [query, page, mediaType]);

  const updateUrl = (
    nextQuery: string,
    nextPage: number,
    nextType: SearchMediaType,
    replace = false,
  ) => {
    const params = new URLSearchParams();
    const clean = nextQuery.trim();
    if (clean) params.set("q", clean);
    if (nextPage > 1) params.set("page", String(nextPage));
    if (nextType !== "multi") params.set("type", nextType);
    const qs = params.toString();
    navigate(qs ? `/search?${qs}` : "/search", { replace });
  };

  useEffect(() => {
    const cleanDebounced = debouncedInput.trim();
    if (cleanDebounced === query.trim()) return;
    updateUrl(cleanDebounced, 1, mediaType, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedInput]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateUrl(inputValue, 1, mediaType);
  };

  return (
    <div className="w-full min-h-full bg-black text-white px-8 md:px-12 py-8 selection:bg-red-600/30">
      <div className="mb-8 space-y-5">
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
                {query ? (
                  <>
                    Results for{" "}
                    <span style={{ color: "var(--accent-color)" }}>
                      &quot;{query}&quot;
                    </span>
                  </>
                ) : (
                  "Find Your Next Watch"
                )}
              </h1>
              <p className="text-xs font-medium tracking-wide text-neutral-400 mt-1">
                {query
                  ? `${totalResults.toLocaleString()} matching titles found`
                  : "Find movies, TV shows, and actors"}
              </p>
            </div>
          </div>

          {/* Segmented Media Type Tabs */}
          <div className="flex flex-wrap self-start sm:self-auto bg-neutral-900/80 border border-white/10 rounded-xl p-1 gap-1">
            {TYPE_TABS.map(({ value, label, Icon }) => {
              const active = mediaType === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => updateUrl(query, 1, value)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                    active
                      ? "bg-red-600 text-white shadow-md shadow-red-950/50"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <Icon size={12} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inline Search Input */}
        <form onSubmit={handleSubmit} className="relative max-w-2xl">
          <FaSearch
            size={14}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
          />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search movies, TV shows, or actors..."
            className="w-full rounded-2xl border border-white/10 bg-neutral-900/60 py-3 pl-11 pr-24 text-sm text-white placeholder-neutral-500 outline-none backdrop-blur-xl transition-colors focus:border-white/25"
          />
          {inputValue && (
            <button
              type="button"
              onClick={() => {
                setInputValue("");
                updateUrl("", 1, mediaType);
              }}
              aria-label="Clear search"
              className="absolute right-20 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <FaXmark size={13} />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            Search
          </button>
        </form>
      </div>

      {loading || movies.length > 0 ? (
        <div className="space-y-12">
          <MediaGrid
            items={movies}
            loading={loading}
            forcedMediaType={
              mediaType === "movie" || mediaType === "tv"
                ? mediaType
                : undefined
            }
            cardSize="full"
          />
          {!loading && (
            <div className="border-t border-white/5 pt-8 pb-12">
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={(next) => updateUrl(query, next, mediaType)}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-28 border border-white/10 rounded-3xl bg-neutral-900/20 text-center px-6">
          <div className="w-16 h-16 bg-neutral-900 rounded-2xl border border-white/10 flex items-center justify-center mb-4 text-neutral-500 shadow-inner">
            <FaSearch size={22} />
          </div>
          <h2 className="text-lg font-bold text-white uppercase tracking-wider mb-2">
            {query ? "No Results Found" : "Start Searching"}
          </h2>
          <p className="text-neutral-400 text-xs font-medium max-w-md">
            {query
              ? `We couldn't find any matches for "${query}". Try another title or switch the media type tab.`
              : "Type a title or actor name above, or press Ctrl + K from anywhere in the app."}
          </p>
        </div>
      )}
    </div>
  );
}
