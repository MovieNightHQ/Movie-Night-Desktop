import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { CgPlayList } from "react-icons/cg";
import {
  FaCalendarAlt,
  FaChevronLeft,
  FaFilm,
  FaGlobe,
  FaLink,
  FaLock,
  FaPen,
  FaSearch,
  FaShareAlt,
  FaTimes,
} from "react-icons/fa";
import PlaylistMovieCard from "@/components/cards/PlaylistMovieCard";
import ConfirmModal from "@/components/modals/ConfirmModal";
import EditPlaylistModal from "@/components/modals/EditPlaylistModal";
import AppImage from "@/components/ui/AppImage";
import { backdropUrl } from "@/constant/main";
import type { Movie, Visibility } from "@/constant/types";
import { usePlaylistDetail } from "@/hooks/usePlaylistsData";
import { routes } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import { buildShareUrl, formatShareText } from "@/services/configService";
import { deleteMovieFromPlaylist } from "@/services/playlistService";
import { useAppConfigStore } from "@/store/useAppConfigStore";

type MediaFilter = "all" | "movie" | "tv";

export default function DashboardPlaylistDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { data: playlist, isLoading, error } = usePlaylistDetail(id);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [removeTargetId, setRemoveTargetId] = useState<number | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");

  const playlistItems = playlist?.playlist_items || [];

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return playlistItems.filter((item: any) => {
      if (!item.movies) return false;
      const m = item.movies;
      const type = m.type === "tv" ? "tv" : "movie";
      const matchesType = mediaFilter === "all" || type === mediaFilter;
      const matchesSearch = !q || (m.title || "").toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [playlistItems, search, mediaFilter]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[280px] gap-3 rounded-2xl border border-white/10 bg-white/[0.03]">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-white/15"
          style={{ borderTopColor: "var(--accent-color)" }}
        />
        <p
          className="text-xs text-neutral-400"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          Loading playlist…
        </p>
      </div>
    );
  }

  if (error || !playlist) {
    const message =
      error instanceof Error ? error.message : "Failed to load playlist.";
    return (
      <div
        className="mx-auto flex max-w-md flex-col items-center justify-center space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center"
        style={{ fontFamily: "var(--font-roboto), sans-serif" }}
      >
        <h2
          className="text-xl font-bold uppercase tracking-wider"
          style={{ color: "var(--accent-color)" }}
        >
          Access Restricted
        </h2>
        <p className="text-sm leading-relaxed text-neutral-400">
          {message === "Unauthorized"
            ? "This is a private playlist. You must be logged in as the owner to view it."
            : message}
        </p>
        <Link
          to={routes.dashboardPlaylists()}
          className="rounded-xl border border-white/10 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-white transition hover:border-white/25 hover:bg-white/10"
        >
          Back to Playlists
        </Link>
      </div>
    );
  }

  const handleConfirmRemoveMovie = async () => {
    if (!removeTargetId) return;
    const movieId = removeTargetId;
    setRemovingId(movieId);
    try {
      const data: any = await deleteMovieFromPlaylist(playlist.id, movieId);
      if (data?.error) throw new Error(data.error);

      queryClient.setQueryData(["playlist-detail", id], (prev: any) =>
        prev
          ? {
              ...prev,
              playlist_items: (prev.playlist_items || []).filter(
                (item: any) =>
                  item.movie_id !== movieId &&
                  item.movies?.movie_id !== movieId,
              ),
            }
          : prev,
      );
      showToast.success("Removed from playlist");
      setRemoveTargetId(null);
    } catch (err) {
      console.error(err);
      showToast.error("Failed to remove movie from playlist");
    } finally {
      setRemovingId(null);
    }
  };

  const handleCopyShare = () => {
    if (playlist.visibility === "private") {
      showToast.info("Switch visibility to Public or Unlisted to share.");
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

  const handleUpdatedPlaylist = (updated: {
    id: string;
    name: string;
    description: string;
    visibility: Visibility;
  }) => {
    queryClient.setQueryData(["playlist-detail", id], (prev: any) =>
      prev ? { ...prev, ...updated } : prev,
    );
    queryClient.setQueryData(["my-playlists"], (prev: any[] = []) =>
      prev.map((item) =>
        item.id === updated.id ? { ...item, ...updated } : item,
      ),
    );
  };

  const firstBackdrop = playlistItems.find(
    (item: any) => item.movies?.backdrop_path,
  )?.movies?.backdrop_path;
  const headerCoverSrc = firstBackdrop ? backdropUrl + firstBackdrop : null;
  const formattedDate = playlist.created_at
    ? new Date(playlist.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3"
        style={{ fontFamily: "var(--font-roboto), sans-serif" }}
      >
        <Link
          to={routes.dashboardPlaylists()}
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

          {/* Actions inside Hero */}
          <div
            className="flex items-center gap-2 shrink-0"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/50 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-neutral-200 transition hover:border-white/30 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <FaPen size={11} style={{ color: "var(--accent-color)" }} />
              <span>Edit</span>
            </button>

            {playlist.visibility !== "private" && (
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-color)",
                  boxShadow: "0 4px 14px var(--accent-glow)",
                }}
              >
                <FaShareAlt size={11} />
                <span>Share</span>
              </button>
            )}
          </div>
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
            {filteredItems.map((item: any) => {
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
                <PlaylistMovieCard
                  key={m.movie_id}
                  movie={movieCardProp}
                  onRemove={(mid) => setRemoveTargetId(mid)}
                  removing={removingId === m.movie_id}
                />
              );
            })}
          </div>
        )}
      </div>

      <EditPlaylistModal
        isOpen={editOpen}
        playlist={{
          id: playlist.id,
          name: playlist.name,
          description: playlist.description,
          visibility: playlist.visibility,
        }}
        onUpdated={handleUpdatedPlaylist}
        onClose={() => setEditOpen(false)}
      />

      <ConfirmModal
        isOpen={Boolean(removeTargetId)}
        title="Remove Title"
        message="Are you sure you want to remove this title from the playlist?"
        confirmLabel="Remove"
        loading={removingId !== null}
        onConfirm={() => void handleConfirmRemoveMovie()}
        onClose={() => setRemoveTargetId(null)}
      />
    </div>
  );
}
