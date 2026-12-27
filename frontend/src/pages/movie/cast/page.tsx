import { useMemo, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import { useParams } from "react-router-dom";
import CastList from "@/components/cards/CastCard";
import { CastPageSkeleton } from "@/components/Skeleton/CastPageSkeleton";
import BackButton from "@/components/ui/BackButton";
import NotFoundMessage from "@/components/ui/NotFoundMessage";
import { useMovieDetails } from "@/hooks/useMovieDetails";
import { decodeId } from "@/lib/hash";

export default function MovieCastPage() {
  const { id: encodedId = "" } = useParams<{ id: string }>();
  const id = decodeId(encodedId);
  const { movie: data, loading } = useMovieDetails(id);
  const [filter, setFilter] = useState("");

  const cast = data?.credits?.cast ?? [];
  const filteredCast = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return cast;
    return cast.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.character ?? "").toLowerCase().includes(q),
    );
  }, [cast, filter]);

  if (loading) {
    return <CastPageSkeleton />;
  }

  if (!id || !data) {
    return <NotFoundMessage message="Movie not found." />;
  }

  return (
    <div className="min-h-screen bg-black text-white px-8 md:px-12 py-8 pb-16 space-y-8">
      <div className="self-start">
        <BackButton label="Back" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span
            className="w-1 h-10 rounded-full shadow-[0_0_12px_var(--accent-glow)] shrink-0"
            style={{ backgroundColor: "var(--accent-color)" }}
          />
          <div>
            <p
              className="text-[11px] font-bold tracking-[0.22em] uppercase"
              style={{ color: "var(--accent-color)" }}
            >
              Full Cast • {cast.length} Members
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl text-white leading-none mt-1">
              {data.title}
            </h1>
          </div>
        </div>

        <div className="relative w-full md:w-72">
          <FaSearch
            size={13}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
          />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter cast or character..."
            className="w-full rounded-xl border border-white/10 bg-neutral-900/60 py-2.5 pl-10 pr-9 text-xs text-white placeholder-neutral-500 outline-none focus:border-white/25"
          />
          {filter && (
            <button
              type="button"
              onClick={() => setFilter("")}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:bg-white/10 hover:text-white"
            >
              <FaXmark size={12} />
            </button>
          )}
        </div>
      </div>

      <CastList cast={filteredCast} navig="movie" />
    </div>
  );
}
