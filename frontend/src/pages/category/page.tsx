import { useEffect } from "react";
import { FaClapperboard, FaFilm, FaTv } from "react-icons/fa6";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import MediaGrid from "@/components/ui/MediaGrid";
import Pagination from "@/components/ui/Pagination";
import { categories } from "@/constant/main";
import { useCategoryCatalog } from "@/hooks/useCategoryCatalog";
import { routes } from "@/lib/routes";
import { scrollMainToTop } from "@/lib/scroll";

export default function CategoryPage() {
  const navigate = useNavigate();
  const { cat } = useParams<{ cat: string }>();
  const [searchParams] = useSearchParams();

  const category = cat || "";
  const pageParam = searchParams.get("page");
  const typeParam = searchParams.get("type") === "tv" ? "tv" : "movie";
  const currentPage = Math.max(1, Number(pageParam) || 1);

  const { title, movies, totalPages, loading } = useCategoryCatalog(
    category,
    typeParam,
    currentPage,
  );

  useEffect(() => {
    scrollMainToTop();
  }, [category, typeParam, currentPage]);

  const updateUrl = (page: number, type: "movie" | "tv") => {
    navigate(routes.category(category || "popular", { page, type }));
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
                {title}
              </h1>
              <p className="text-xs font-medium tracking-wide text-neutral-400 mt-1">
                Curated {typeParam === "tv" ? "television series" : "cinema"} •
                Page {currentPage} of {totalPages}
              </p>
            </div>
          </div>

          <div className="flex self-start sm:self-auto bg-neutral-900/80 border border-white/10 rounded-xl p-1">
            <button
              type="button"
              onClick={() => updateUrl(1, "movie")}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                typeParam === "movie"
                  ? "bg-red-600 text-white shadow-md shadow-red-950/50"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <FaFilm size={12} />
              <span>Movies</span>
            </button>
            <button
              type="button"
              onClick={() => updateUrl(1, "tv")}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                typeParam === "tv"
                  ? "bg-red-600 text-white shadow-md shadow-red-950/50"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <FaTv size={12} />
              <span>TV Shows</span>
            </button>
          </div>
        </div>

        {/* Quick Feed Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((feed) => {
            const Icon = feed.icon;
            const slug = feed.href.split("/").pop() || "";
            const isActive = category.toLowerCase() === slug.toLowerCase();
            return (
              <Link
                key={feed.href}
                to={routes.category(slug, { type: typeParam })}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? "border-white/25 bg-white/12 text-white shadow-sm"
                    : "border-white/10 bg-white/5 text-neutral-400 hover:border-white/20 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  size={13}
                  style={isActive ? { color: "var(--accent-color)" } : undefined}
                />
                <span>{feed.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {loading || movies.length > 0 ? (
        <div className="space-y-12">
          <MediaGrid
            items={movies}
            loading={loading}
            forcedMediaType={typeParam}
            cardSize="full"
          />
          {!loading && (
            <div className="border-t border-white/5 pt-8 pb-12">
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={(next) => updateUrl(next, typeParam)}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-28 border border-white/10 rounded-3xl bg-neutral-900/20 text-center px-6">
          <div className="w-16 h-16 bg-neutral-900 rounded-2xl border border-white/10 flex items-center justify-center mb-4 text-neutral-500 shadow-inner">
            <FaClapperboard size={24} />
          </div>
          <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-2">
            No Content Found
          </h3>
          <p className="text-neutral-400 text-xs font-medium max-w-sm mb-6">
            We couldn&apos;t find any{" "}
            {typeParam === "movie" ? "movies" : "TV shows"} for this category
            right now.
          </p>
          <Link
            to="/explore"
            className="px-6 py-3 bg-red-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-red-700 transition-all active:scale-95 shadow-md shadow-red-950/40"
          >
            Back to Explore
          </Link>
        </div>
      )}
    </div>
  );
}
