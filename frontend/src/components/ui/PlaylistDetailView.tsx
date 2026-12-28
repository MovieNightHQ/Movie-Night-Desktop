import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CgPlayList } from "react-icons/cg";
import {
  FaCalendarAlt,
  FaChevronLeft,
  FaFilm,
  FaGlobe,
  FaLink,
  FaLock,
  FaSearch,
  FaShareAlt,
  FaTimes,
} from "react-icons/fa";
import PlaylistMovieCard from "@/components/cards/PlaylistMovieCard";
import AppImage from "@/components/ui/AppImage";
import { backdropUrl } from "@/constant/main";
import type { Movie } from "@/constant/types";
import { routes } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import { buildShareUrl, formatShareText } from "@/services/configService";
import { useAppConfigStore } from "@/store/useAppConfigStore";

type MediaFilter = "all" | "movie" | "tv";

type PlaylistDetailProps = {
  playlist: {
    id: string;
    name: string;
    description?: string;
    visibility: "public" | "private" | "unlisted";
    share_token?: string;
    created_at: string;
    playlist_items?: Array<{
      movie_id: number;
      movies: {
        movie_id: number;
        title: string;
        overview: string;
        poster_path: string | null;
        backdrop_path: string | null;
        type: "movie" | "tv";
      } | null;
    }>;
  };
};

export default function PlaylistDetailView({ playlist }: PlaylistDetailProps) {
  const [search, setSearch] = useState("");
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");

  const playlistItems = playlist.playlist_items || [];

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return playlistItems.filter((item) => {
      if (!item.movies) return false;
      const m = item.movies;
      const type = m.type === "tv" ? "tv" : "movie";
      const matchesType = mediaFilter === "all" || type === mediaFilter;
      const matchesSearch = !q || (m.title || "").toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [playlistItems, search, mediaFilter]);

  const handleCopyShare = () => {
    if (playlist.visibility === "private") {
      showToast.info("This playlist is private and cannot be shared.");
      return;
    }
    const { links, share } = useAppConfigStore.getState().config;
    const shareUrl =
      playlist.visibility === "public"
        ? buildShareUrl(links.website, routes.playlist(playlist.id))
        : playlist.share_token
          ? buildShareUrl(
              links.website,
              routes.playlistShare(playlist.share_token),
            )
          : null;

    if (!shareUrl) {
      showToast.error("Share link unavailable for this playlist.");
      return;
    }

    const shareText = formatShareText(share.playlist, {
      title: playlist.name,
      url: shareUrl,
    });
    navigator.clipboard
      .writeText(shareText)
      .then(() => showToast.success("Share message copied to clipboard!"))
      .catch(() => showToast.error("Failed to copy link."));
  };

  const formattedDate = playlist.created_at
    ? new Date(playlist.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const firstBackdrop = playlistItems.find(
    (item) => item.movies?.backdrop_path,
  )?.movies?.backdrop_path;
  const headerCoverSrc = firstBackdrop ? backdropUrl + firstBackdrop : null;

  return (
    <div className="space-y-5">
      {/* Back Button */}
      <div style={{ fontFamily: "var(--font-roboto), sans-serif" }}>
        <Link
          to={routes.playlists()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-neutral-300 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
        >
          <FaChevronLeft size={10} />
          <span>Back to Playlists</span>
        </Link>
      </div>

      {/* Hero Banner */}
      <div className="relative flex min-h-[190px] w-full flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 p-6 md:p-7">
        <div className="absolute inset-0 z-0">
          {headerCoverSrc ? (
            <AppImage
              src={headerCoverSrc}
              alt={playlist.name}
              fill
              className="object-cover opacity-30 blur-xs"
              priority
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-neutral-950 via-neutral-900 to-black" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/75 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3 max-w-3xl">
            <div
              className="flex items-center gap-2 flex-wrap"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <span
                className="px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-md bg-white/[0.06] border border-white/10"
                style={{ color: "var(--accent-color)" }}
              >
                Collection
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-md border bg-neutral-900/70 text-neutral-300 border-white/10">
                {playlist.visibility === "public" && (
                  <FaGlobe className="text-emerald-400 text-xs" />
                )}
                {playlist.visibility === "private" && (
                  <FaLock className="text-neutral-300 text-xs" />
                )}
                {playlist.visibility === "unlisted" && (
                  <FaLink className="text-amber-400 text-xs" />
                )}
                {playlist.visibility}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-wide leading-none text-white drop-shadow-md">
              {playlist.name}
            </h1>

            <p
              className="text-neutral-300 text-sm max-w-2xl leading-relaxed"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              {playlist.description ||
                "No description available for this playlist."}
            </p>

            <div
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-400 pt-2 border-t border-white/10"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <span className="flex items-center gap-2">
                <FaFilm style={{ color: "var(--accent-color)" }} />
                {playlistItems.length}{" "}
                {playlistItems.length === 1 ? "Title" : "Titles"}
              </span>
              {formattedDate && (
                <span className="flex items-center gap-2">
                  <FaCalendarAlt style={{ color: "var(--accent-color)" }} />
                  Created {formattedDate}
                </span>
              )}
            </div>
          </div>

          {playlist.visibility !== "private" && (
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer shrink-0"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 14px var(--accent-glow)",
                fontFamily: "var(--font-roboto), sans-serif",
              }}
            >
              <FaShareAlt size={11} />
              <span>Share</span>
            </button>
          )}
        </div>
      </div>

      {/* Items Section */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span
              className="h-5 w-1 rounded-full"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <h2 className="text-xl font-bold uppercase tracking-wider text-white">
              Movies &amp; Shows ({filteredItems.length})
            </h2>
          </div>

          {playlistItems.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-2.5"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <div className="relative flex-1 sm:w-56 sm:flex-initial">
                <FaSearch
                  size={11}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter titles..."
                  className="w-full rounded-xl border border-white/10 bg-black/40 pl-8 pr-8 py-1.5 text-xs text-white placeholder-neutral-500 outline-none focus:border-white/30"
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

              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "movie", label: "Movies" },
                    { id: "tv", label: "TV" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMediaFilter(opt.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      mediaFilter === opt.id
                        ? "bg-white/15 text-white"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {playlistItems.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] py-16 text-neutral-500"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <CgPlayList
              size={48}
              className="text-neutral-700 mb-3 opacity-60"
            />
            <p className="font-semibold text-base text-neutral-300">
              No titles added yet
            </p>
            <p className="text-xs text-neutral-500 mt-1 max-w-xs text-center">
              Explore the database to add your favorite movies and TV shows to
              this collection!
            </p>
            <Link
              to={routes.explore()}
              className="mt-6 px-5 py-2.5 text-white font-semibold text-xs rounded-xl transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 14px var(--accent-glow)",
              }}
            >
              Explore Titles
            </Link>
          </div>
        ) : filteredItems.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-12 text-neutral-500"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <p className="text-sm text-neutral-300">No matching titles</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setMediaFilter("all");
              }}
              className="mt-3 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3.5">
            {filteredItems.map((item) => {
              const m = item.movies!;
              const movieCardProp: Movie = {
                id: m.movie_id,
                title: m.title,
                name: m.title,
                poster_path: m.poster_path,
                backdrop_path: m.backdrop_path,
                overview: m.overview || "",
                vote_average: 0,
                media_type: m.type || "movie",
                adult: false,
                genre_ids: [],
                original_language: "en",
                popularity: 0,
                video: false,
                vote_count: 0,
                profile_path: "",
              };

              return (
                <PlaylistMovieCard key={m.movie_id} movie={movieCardProp} />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
