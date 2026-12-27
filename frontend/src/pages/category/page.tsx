import { useEffect } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import MediaGrid from "@/components/ui/MediaGrid";
import Pagination from "@/components/ui/Pagination";
import { CategoryPageSkeleton } from "@/components/Skeleton/Skeleton";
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

  if (loading && movies.length === 0) {
    return <CategoryPageSkeleton />;
  }

  return (
    <div className="overflow-x-hidden bg-black min-h-screen">
      <div className="pt-6 px-4 md:px-8 lg:px-16 mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-white/5 pb-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 md:gap-4 group">
              <div className="w-1 md:w-1.5 h-8 md:h-14 bg-red-700 rounded-full shadow-[0_0_15px_rgba(185,28,28,0.7)] group-hover:h-16 transition-all duration-300" />
              <div className="flex flex-col">
                <h1 className="text-2xl md:text-5xl lg:text-6xl font-black text-white tracking-wide uppercase leading-none">
                  {title}
                </h1>
                <div className="h-1 w-24 bg-linear-to-r from-red-700 to-transparent mt-3 rounded-full" />
              </div>
            </div>
            <p className="text-gray-400 text-sm md:text-lg max-w-2xl ml-4 md:ml-8">
              Explore our curated selection of top cinema and television.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em] hidden sm:block">
              Media Type:
            </span>
            <div className="relative group/filter w-full sm:w-auto">
              <select
                value={typeParam}
                onChange={(e) =>
                  updateUrl(1, e.target.value === "tv" ? "tv" : "movie")
                }
                className="appearance-none bg-neutral-900 border border-neutral-800 rounded-xl px-6 py-3.5 pr-14 text-[11px] font-black uppercase tracking-widest text-white hover:border-red-600 hover:bg-neutral-800 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-600/50 w-full sm:w-48 shadow-xl"
              >
                <option value="movie">Movies</option>
                <option value="tv">TV Shows</option>
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-[8px] opacity-40 group-hover/filter:scale-125 transition-all">
                ▼
              </div>
            </div>
          </div>
        </div>

        {!loading && movies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="bg-neutral-900/50 p-8 rounded-3xl border border-neutral-800">
              <p className="text-white text-2xl font-semibold mb-4">
                No content found
              </p>
              <p className="text-gray-500 max-w-xs">
                We couldn&apos;t find any{" "}
                {typeParam === "movie" ? "movies" : "tv shows"} for this
                category right now.
              </p>
              <Link
                to="/explore"
                className="inline-block mt-8 px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-red-900/20 uppercase tracking-widest text-xs"
              >
                Back to Explore
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <MediaGrid
              items={movies}
              loading={loading}
              forcedMediaType={typeParam}
            />
            {!loading && (
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={(next) => updateUrl(next, typeParam)}
                className="mt-10 md:mt-16 mb-6"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
