import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { CgPlayList } from "react-icons/cg";
import {
  FaChevronLeft,
  FaChevronRight,
  FaGlobe,
  FaLink,
  FaList,
  FaLock,
  FaPlus,
  FaSearch,
  FaTimes,
} from "react-icons/fa";
import { z } from "zod";
import DashboardPlaylistCard, {
  type EditablePlaylist,
} from "@/components/cards/DashboardPlaylistCard";
import ConfirmModal from "@/components/modals/ConfirmModal";
import EditPlaylistModal from "@/components/modals/EditPlaylistModal";
import type { Visibility } from "@/constant/types";
import { useMyPlaylists } from "@/hooks/usePlaylistsData";
import { showToast } from "@/lib/toast";
import { zodFormResolver } from "@/lib/validations/auth";
import {
  createPlaylists,
  deletePlaylistById,
} from "@/services/playlistService";

const createPlaylistSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Playlist name must be at least 2 characters")
    .max(60, "Playlist name must be 60 characters or less"),
  description: z
    .string()
    .trim()
    .max(200, "Description must be 200 characters or less"),
  visibility: z.enum(["private", "unlisted", "public"]),
});

type CreatePlaylistValues = z.infer<typeof createPlaylistSchema>;

const VISIBILITY_TABS = [
  { id: "all", label: "All", icon: FaList },
  { id: "public", label: "Public", icon: FaGlobe },
  { id: "unlisted", label: "Unlisted", icon: FaLink },
  { id: "private", label: "Private", icon: FaLock },
] as const;

export default function DashboardPlaylistsPage() {
  const queryClient = useQueryClient();
  const { data: playlist = [], isLoading: loading } = useMyPlaylists();
  const [visibilityFilter, setVisibilityFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<EditablePlaylist | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const itemsPerPage = 10;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreatePlaylistValues>({
    resolver: zodFormResolver(createPlaylistSchema),
    defaultValues: {
      name: "",
      description: "",
      visibility: "private",
    },
  });

  const selectedVisibility = watch("visibility");

  useEffect(() => {
    setCurrentPage(1);
  }, [visibilityFilter, search, playlist.length]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      all: playlist.length,
      public: 0,
      unlisted: 0,
      private: 0,
    };
    for (const item of playlist as any[]) {
      const v = item.visibility || "private";
      map[v] = (map[v] || 0) + 1;
    }
    return map;
  }, [playlist]);

  const filteredPlaylists = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (playlist as any[]).filter((item) => {
      const matchesVis =
        visibilityFilter === "all" || item.visibility === visibilityFilter;
      const matchesSearch =
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q);
      return matchesVis && matchesSearch;
    });
  }, [playlist, visibilityFilter, search]);

  const handleRequestEdit = (e: MouseEvent, item: EditablePlaylist) => {
    e.preventDefault();
    e.stopPropagation();
    setEditTarget(item);
  };

  const handleUpdatedPlaylist = (updated: {
    id: string;
    name: string;
    description: string;
    visibility: Visibility;
  }) => {
    queryClient.setQueryData(["my-playlists"], (prev: any[] = []) =>
      prev.map((item) =>
        item.id === updated.id ? { ...item, ...updated } : item,
      ),
    );
  };

  const handleRequestDelete = (e: MouseEvent, playlistId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const target = (playlist as any[]).find((p) => p.id === playlistId);
    setDeleteTarget({ id: playlistId, name: target?.name || "this playlist" });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await deletePlaylistById(deleteTarget.id);
      if (res && res.error) throw new Error(res.error);
      queryClient.setQueryData(["my-playlists"], (prev: any[] = []) =>
        prev.filter((item) => item.id !== deleteTarget.id),
      );
      showToast.success("Playlist deleted successfully.");
      setDeleteTarget(null);
    } catch (err: unknown) {
      console.error(err);
      showToast.error(
        err instanceof Error ? err.message : "Failed to delete playlist.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const onCreateSubmit = async (values: CreatePlaylistValues) => {
    try {
      const data = await createPlaylists(
        values.name,
        values.description,
        values.visibility,
      );
      if (!data?.id) throw new Error(data?.error || "Failed to create playlist");
      queryClient.setQueryData(["my-playlists"], (prev: any[] = []) => [
        data,
        ...prev,
      ]);
      reset();
      setShowCreate(false);
      showToast.success("Playlist created!");
    } catch (err) {
      console.error(err);
      showToast.error("Failed to create playlist");
    }
  };

  const totalPages = Math.ceil(filteredPlaylists.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedWatchlist = filteredPlaylists.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const hasFilters = visibilityFilter !== "all" || search.trim().length > 0;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 backdrop-blur-xl min-h-[420px] space-y-5">
      {/* Header + Search + New Button */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <CgPlayList size={21} style={{ color: "var(--accent-color)" }} />
          </span>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wider leading-none text-white">
              Playlists
            </h2>
            <p
              className="mt-1 text-xs text-neutral-400"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              Showing {filteredPlaylists.length} of {playlist.length}{" "}
              {playlist.length === 1 ? "collection" : "collections"}
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-2.5"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <div className="relative flex-1 sm:w-64 sm:flex-initial">
            <FaSearch
              size={12}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter playlists..."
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

          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: "var(--accent-color)",
              boxShadow: "0 4px 14px var(--accent-glow)",
            }}
          >
            <FaPlus size={11} />
            <span>{showCreate ? "Close" : "New playlist"}</span>
          </button>
        </div>
      </div>

      {/* Create Playlist Drawer */}
      {showCreate && (
        <form
          onSubmit={handleSubmit(onCreateSubmit)}
          noValidate
          className="grid gap-4 rounded-2xl border border-white/12 bg-black/45 p-4 sm:p-5"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                Playlist Name *
              </label>
              <input
                {...register("name")}
                placeholder="e.g. Weekend Sci-Fi, Classics..."
                disabled={isSubmitting}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-white/30"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                Visibility
              </label>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                {(
                  [
                    { id: "private", label: "Private", icon: FaLock },
                    { id: "unlisted", label: "Unlisted", icon: FaLink },
                    { id: "public", label: "Public", icon: FaGlobe },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedVisibility === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setValue("visibility", opt.id)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "text-white shadow-sm"
                          : "text-neutral-400 hover:text-white"
                      }`}
                      style={
                        active
                          ? { backgroundColor: "var(--accent-color)" }
                          : undefined
                      }
                    >
                      <Icon size={10} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
              Description (Optional)
            </label>
            <input
              {...register("description")}
              placeholder="Short note about this collection..."
              disabled={isSubmitting}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-white/30"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                reset();
                setShowCreate(false);
              }}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 14px var(--accent-glow)",
              }}
            >
              {isSubmitting ? "Creating..." : "Create Playlist"}
            </button>
          </div>
        </form>
      )}

      {/* Visibility Filter Pills with Counts */}
      <div
        className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-black/40 p-1.5"
        style={{ fontFamily: "var(--font-roboto), sans-serif" }}
      >
        {VISIBILITY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = visibilityFilter === tab.id;
          const count = counts[tab.id] ?? 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setVisibilityFilter(tab.id)}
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
              <span>{tab.label}</span>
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

      {/* List / Empty / Loading */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-40 rounded-2xl border border-white/10 bg-white/[0.03] animate-pulse"
            />
          ))}
        </div>
      ) : playlist.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-16 text-neutral-500"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <CgPlayList className="mb-3 text-4xl opacity-50" />
          <p className="text-sm font-medium text-neutral-300">
            No playlists yet.
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Create a collection, then add titles from movie and TV pages.
          </p>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="mt-5 rounded-xl px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: "var(--accent-color)",
              boxShadow: "0 4px 14px var(--accent-glow)",
            }}
          >
            Create playlist
          </button>
        </div>
      ) : filteredPlaylists.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-16 text-neutral-500"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <p className="text-sm font-medium text-neutral-300">
            No matching playlists found
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Try clearing your search or switching visibility filters.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setVisibilityFilter("all");
                setSearch("");
              }}
              className="mt-4 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 overflow-visible">
            {paginatedWatchlist.map((item: any) => (
              <DashboardPlaylistCard
                key={item.id || item.created_at}
                {...item}
                handleEdit={handleRequestEdit}
                handleDelete={handleRequestDelete}
              />
            ))}
          </div>

          {filteredPlaylists.length > itemsPerPage && (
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

      <EditPlaylistModal
        isOpen={Boolean(editTarget)}
        playlist={editTarget}
        onUpdated={handleUpdatedPlaylist}
        onClose={() => setEditTarget(null)}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Playlist"
        message={`Are you sure you want to delete "${deleteTarget?.name ?? ""}"? All saved items in this collection will be removed.`}
        confirmLabel="Delete Playlist"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
