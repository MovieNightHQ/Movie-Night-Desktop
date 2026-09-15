"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardMovieCard from "@/components/cards/DashboardMovieCard";
import { fetchUserBookmarks } from "@/lib/services/BookmarkManager";
import {
  FaHeart,
  FaHistory,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { STATUS } from "@/constant/main";

export default function BookmarkPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const router = useRouter();

  useEffect(() => {
    const fetchWatchlist = async () => {
      setLoading(true);
      try {
        const data = await fetchUserBookmarks();
        setBookmarks(data || []);
      } catch (err) {
        console.error("Error fetching watchlist:", err);
        setBookmarks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlist();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, bookmarks.length]);

  const filteredBookmarks = bookmarks.filter(
    (bookmark) => filter === "All" || bookmark.status === filter,
  );

  const totalPages = Math.ceil(filteredBookmarks.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedBookmarks = filteredBookmarks.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  return (
    <div className="rounded-2xl bg-neutral-900/30 p-4 sm:p-5 ring-1 ring-neutral-800 min-h-[360px]">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600/10 text-red-500 ring-1 ring-red-600/20">
            <FaHeart />
          </span>
          <div>
            <h2
              className="text-2xl font-bold uppercase tracking-widest leading-none"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Bookmarks
            </h2>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
              {filteredBookmarks.length}{" "}
              {filteredBookmarks.length === 1 ? "title" : "titles"}
            </p>
          </div>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-1.5 rounded-xl bg-black/30 p-1 ring-1 ring-neutral-800">
        {STATUS.map((status) => {
          const Icon = status.icon;
          const isActive = filter === status.name;
          return (
            <button
              key={status.name}
              type="button"
              onClick={() => setFilter(status.name)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-red-600 text-white shadow-lg shadow-red-950/40"
                  : "text-neutral-400 hover:bg-neutral-900/80 hover:text-white"
              }`}
            >
              <Icon className="text-[11px]" />
              {status.name}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-xl bg-neutral-900/50 ring-1 ring-neutral-800 animate-pulse"
            />
          ))}
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-800 py-16 text-neutral-500">
          <FaHistory className="mb-3 text-3xl opacity-50" />
          <p className="text-sm">Your bookmarks are empty.</p>
          <p className="mt-1 text-xs text-neutral-500">
            Save movies and shows from the catalog to watch them later.
          </p>
          <button
            type="button"
            onClick={() => router.push("/explore")}
            className="mt-5 rounded-xl bg-red-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-500"
          >
            Explore catalog
          </button>
        </div>
      ) : filteredBookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-800 py-16 text-neutral-500">
          <p className="text-sm">No results for &quot;{filter}&quot;</p>
          <p className="mt-1 text-xs text-neutral-500">
            Try another filter or add more titles.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-3">
            {paginatedBookmarks.map((bookmark) => (
              <DashboardMovieCard
                key={bookmark.created_at}
                {...bookmark.movies}
                status={bookmark.status}
              />
            ))}
          </div>

          {filteredBookmarks.length > itemsPerPage && (
            <div className="flex items-center justify-center gap-3 border-t border-neutral-800/60 pt-5">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-400 ring-1 ring-neutral-800 transition-all hover:text-white hover:ring-red-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:ring-neutral-800"
              >
                <FaChevronLeft className="text-[10px]" /> Prev
              </button>
              <span className="text-xs font-medium text-neutral-400">
                Page <span className="font-bold text-red-500">{currentPage}</span> of{" "}
                {totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-400 ring-1 ring-neutral-800 transition-all hover:text-white hover:ring-red-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:ring-neutral-800"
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
