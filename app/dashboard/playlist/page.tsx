"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FaChevronLeft, FaChevronRight, FaPlus } from "react-icons/fa";
import { CgPlayList } from "react-icons/cg";
import DashboardPlaylistCard from "@/components/cards/DashboardPlaylistCard";
import PlaylistDetailViewContainer from "./PlaylistDetailClient";
import {
  createPlaylists,
  getMyPlaylists,
  deletePlaylistById,
} from "@/lib/services/PlaylistManger";
import { toast } from "react-toastify";

export default function PlaylistPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public" | "unlisted">(
    "private",
  );
  const itemsPerPage = 10;

  useEffect(() => {
    if (id) return;
    const fetchPlaylist = async () => {
      setLoading(true);
      try {
        const data = await getMyPlaylists();
        setPlaylist(data || []);
      } catch (err) {
        console.error("Error fetching playlist:", err);
        setPlaylist([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPlaylist();
  }, [id]);

  if (id) {
    return <PlaylistDetailViewContainer id={id} />;
  }

  const handleDelete = async (e: React.MouseEvent, playlistId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const confirmDelete = confirm("Are you sure you want to delete this playlist?");
    if (!confirmDelete) return;

    try {
      const res = await deletePlaylistById(playlistId);
      if (res && res.error) throw new Error(res.error);
      setPlaylist((prev) => prev.filter((item) => item.id !== playlistId));
      toast.success("Playlist deleted successfully.");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to delete playlist.");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || creating) return;
    setCreating(true);
    try {
      const data = await createPlaylists(name.trim(), description.trim(), visibility);
      if (!data?.id) throw new Error(data?.error || "Failed to create playlist");
      setPlaylist((prev) => [data, ...prev]);
      setName("");
      setDescription("");
      setVisibility("private");
      setShowCreate(false);
      toast.success("Playlist created");
    } catch (err) {
      console.error(err);
      toast.error("Failed to create playlist");
    } finally {
      setCreating(false);
    }
  };

  const totalPages = Math.ceil(playlist.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedWatchlist = playlist.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="rounded-2xl bg-neutral-900/30 p-4 sm:p-5 ring-1 ring-neutral-800 min-h-[360px]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600/10 text-red-500 ring-1 ring-red-600/20">
            <CgPlayList className="text-xl" />
          </span>
          <div>
            <h2
              className="text-2xl font-bold uppercase tracking-widest leading-none"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Playlists
            </h2>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
              {playlist.length} {playlist.length === 1 ? "collection" : "collections"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((open) => !open)}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-red-950/40 transition-colors hover:bg-red-500"
        >
          <FaPlus className="text-[10px]" />
          New playlist
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="mb-5 grid gap-3 rounded-xl bg-black/30 p-4 ring-1 ring-neutral-800 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
              Name
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Weekend picks"
              required
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900/90 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:border-red-600/70"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
              Visibility
            </span>
            <select
              value={visibility}
              onChange={(e) =>
                setVisibility(e.target.value as "private" | "public" | "unlisted")
              }
              className="w-full appearance-none rounded-xl border border-neutral-800 bg-neutral-900/90 px-3 py-2 text-sm text-white outline-none transition-all focus:border-red-600/70"
            >
              <option value="private">Private</option>
              <option value="unlisted">Unlisted</option>
              <option value="public">Public</option>
            </select>
          </label>
          <button
            type="submit"
            disabled={creating}
            className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-500 disabled:opacity-50"
          >
            {creating ? "Creating…" : "Create"}
          </button>
          <label className="block sm:col-span-3">
            <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
              Description
            </span>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes"
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900/90 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:border-red-600/70"
            />
          </label>
        </form>
      )}

      {loading ? (
        <div className="flex flex-col gap-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-40 rounded-xl bg-neutral-900/50 ring-1 ring-neutral-800 animate-pulse"
            />
          ))}
        </div>
      ) : playlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-800 py-16 text-neutral-500">
          <CgPlayList className="mb-3 text-4xl opacity-50" />
          <p className="text-sm">No playlists yet.</p>
          <p className="mt-1 text-xs text-neutral-500">
            Create a collection, then add titles from movie and TV pages.
          </p>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="mt-5 rounded-xl bg-red-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-500"
          >
            Create playlist
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 overflow-visible">
            {paginatedWatchlist.map((item) => (
              <DashboardPlaylistCard
                key={item.id || item.created_at}
                {...item}
                handleDelete={handleDelete}
              />
            ))}
          </div>

          {playlist.length > itemsPerPage && (
            <div className="flex items-center justify-center gap-3 border-t border-neutral-800/60 pt-5">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-400 ring-1 ring-neutral-800 transition-all hover:text-white hover:ring-red-600 disabled:cursor-not-allowed disabled:opacity-30"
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
                className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-400 ring-1 ring-neutral-800 transition-all hover:text-white hover:ring-red-600 disabled:cursor-not-allowed disabled:opacity-30"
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
