import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaHeart,
  FaHistory,
  FaSearch,
  FaTimes,
} from "react-icons/fa";
import DashboardMovieCard from "@/components/cards/DashboardMovieCard";
import { STATUS } from "@/constant/main";
import { useUserBookmarks } from "@/hooks/useDashboardData";
import { routes } from "@/lib/routes";

type MediaFilter = "all" | "movie" | "tv";

export default function BookmarkPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialStatus = searchParams.get("status");
  const validInitial = STATUS.some((s) => s.name === initialStatus)
    ? (initialStatus as string)
    : "All";

  const { data: bookmarks = [], isLoading: loading } = useUserBookmarks();
  const [filter, setFilter] = useState<string>(validInitial);
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    if (initialStatus && STATUS.some((s) => s.name === initialStatus)) {
      setFilter(initialStatus);
    }
  }, [initialStatus]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, mediaFilter, search, bookmarks.length]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { All: bookmarks.length };
    for (const b of bookmarks as any[]) {
      const key = b.status || "Other";
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [bookmarks]);

  const filteredBookmarks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (bookmarks as any[]).filter((bookmark) => {
      const matchesStatus = filter === "All" || bookmark.status === filter;
      const itemType = bookmark.movies?.type === "tv" ? "tv" : "movie";
      const matchesType = mediaFilter === "all" || itemType === mediaFilter;
      const title = (bookmark.movies?.title || "").toLowerCase();
      const matchesSearch = !q || title.includes(q);
      return matchesStatus && matchesType && matchesSearch;
    });
  }, [bookmarks, filter, mediaFilter, search]);

  const totalPages = Math.ceil(filteredBookmarks.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedBookmarks = filteredBookmarks.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const hasActiveFilters =
    filter !== "All" || mediaFilter !== "all" || search.trim().length > 0;

  const resetFilters = () => {
    setFilter("All");
    setMediaFilter("all");
    setSearch("");
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 backdrop-blur-xl min-h-[420px] space-y-5">
      {/* Header + Search + Media Type */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <FaHeart style={{ color: "var(--accent-color)" }} />
          </span>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wider leading-none text-white">
              Bookmarks
            </h2>
            <p
              className="mt-1 text-xs text-neutral-400"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              Showing {filteredBookmarks.length} of {bookmarks.length}{" "}
              {bookmarks.length === 1 ? "title" : "titles"}
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-2.5"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          {/* Search */}
          <div className="relative flex-1 sm:w-64 sm:flex-initial">
            <FaSearch
              size={12}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by title..."
              className="w-full rounded-xl border border-white/10 bg-black/40 pl-8 pr-8 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-colors focus:border-white/30"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
              >
                <FaTimes size={11} />
              </button>
            )}
          </div>

          {/* Media Type Filter */}
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1">
            {(
              [
                { id: "all", label: "All" },
                { id: "movie", label: "Movies" },
                { id: "tv", label: "TV" },
              ] as const
            ).map((opt) => {
              const active = mediaFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMediaFilter(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-white/15 text-white"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Status Filter Pills with Counts */}
      <div
        className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-black/40 p-1.5"
        style={{ fontFamily: "var(--font-roboto), sans-serif" }}
      >
        {STATUS.map((status) => {
          const Icon = status.icon;
          const isActive = filter === status.name;
          const count = statusCounts[status.name] ?? 0;
          return (
            <button
              key={status.name}
              type="button"
              onClick={() => setFilter(status.name)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? "text-white shadow-md"
                  : "text-neutral-400 hover:bg-white/[0.05] hover:text-white"
              }`}
              style={
                isActive
                  ? {
                      backgroundColor: "var(--accent-color)",
                      boxShadow: "0 4px 14px var(--accent-glow)",
                    }
                  : undefined
              }
            >
              <Icon className="text-[11px]" />
              <span>{status.name}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  isActive
                    ? "bg-black/25 text-white"
                    : "bg-white/[0.06] text-neutral-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-2xl border border-white/10 bg-white/[0.03] animate-pulse"
            />
          ))}
        </div>
      ) : bookmarks.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-16 text-neutral-500"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <FaHistory className="mb-3 text-3xl opacity-50" />
          <p className="text-sm font-medium text-neutral-300">
            Your bookmarks are empty.
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Save movies and shows from the catalog to watch them later.
          </p>
          <button
            type="button"
            onClick={() => navigate(routes.explore())}
            className="mt-5 rounded-xl px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: "var(--accent-color)",
              boxShadow: "0 4px 14px var(--accent-glow)",
            }}
          >
            Explore catalog
          </button>
        </div>
      ) : filteredBookmarks.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-16 text-neutral-500"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <p className="text-sm font-medium text-neutral-300">
            No matching bookmarks found
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Try changing the status filter or clearing your search query.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {paginatedBookmarks.map((bookmark: any) => (
              <DashboardMovieCard
                key={bookmark.created_at}
                {...bookmark.movies}
                status={bookmark.status}
              />
            ))}
          </div>

          {filteredBookmarks.length > itemsPerPage && (
            <div
              className="flex items-center justify-center gap-3 border-t border-white/10 pt-5"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-neutral-300 transition-all hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
              >
                <FaChevronLeft className="text-[10px]" /> Prev
              </button>
              <span className="text-xs font-medium text-neutral-400">
                Page{" "}
                <span
                  className="font-bold"
                  style={{ color: "var(--accent-color)" }}
                >
                  {currentPage}
                </span>{" "}
                of {totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-neutral-300 transition-all hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
              >
                Next <FaChevronRight className="text-[10px]" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
