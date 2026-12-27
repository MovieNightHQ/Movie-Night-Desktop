import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Bookmark, Playlist, Visibility } from "@/constant/types";
import {
  addMovieToWatchlist,
  createPlaylists,
  getMyPlaylists,
} from "@/services/playlistService";
import { useUserStore } from "@/store/useUserStore";
import { CgPlayListAdd, CgPlayListCheck } from "react-icons/cg";
import { FaTimes, FaGlobe, FaLock, FaLink } from "react-icons/fa";
import { toast } from "react-toastify";

export default function PlaylistModel({
  movieID,
  title,
  overview,
  backdrop,
  poster,
  type,
}: Bookmark) {
  const [isPlaylist, setIsPlaylist] = useState(false);
  const [isPlaylistModelOpen, setIsPlaylistModelOpen] = useState(false);
  const userID = useUserStore((state) => state.user);

  const handleTooglePlaylist = () => {
    setIsPlaylistModelOpen(true);
  };

    if (!userID?.id) return;
  
  // useEffect(()=>{
  //   const fetchStatus = async ()=>{
  //     const data = await fetch(`/api/dashboard/playlist/${}`)
  //   }


  // },[userID,movieID])

  return (
    <div
      onClick={handleTooglePlaylist}
      className="flex justify-center items-center"
    >
      <button
        type="button"
        aria-label="Add to Playlist"
        title={isPlaylist ? "Movie is bookmarked in a playlist" : "Add to Playlist"}
        className="w-9 h-9 flex justify-center items-center rounded-lg text-neutral-200 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
      >
        {isPlaylist ? (
          <CgPlayListCheck size={22} className="text-emerald-400" />
        ) : (
          <CgPlayListAdd size={22} />
        )}
      </button>

      {isPlaylistModelOpen ? (
        <PlayListModel
          setIsPlaylistModelOpen={setIsPlaylistModelOpen}
          setIsPlaylist={setIsPlaylist}
          title={title}
          movieID={movieID}
          overview={overview}
          backdrop={backdrop || ""}
          poster={poster}
          type={type}
        />
      ) : null}
    </div>
  );
}




function PlayListModel({
  setIsPlaylistModelOpen,
  setIsPlaylist,
  movieID,
  title,
  overview,
  backdrop,
  poster,
  type,
}: {
  setIsPlaylistModelOpen: Dispatch<SetStateAction<boolean>>;
  setIsPlaylist: Dispatch<SetStateAction<boolean>>;
  title: string;
  movieID: number;
  overview: string;
  backdrop: string;
  poster: string;
  type: "movie" | "tv";
}) {
  const [isClosing, setIsClosing] = useState(false);
  const [myPlaylists, setMyPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);

  const handleAddToPlaylist = async (playlistId: string): Promise<boolean> => {
    try {
      const data = await addMovieToWatchlist(
        movieID,
        title,
        overview,
        backdrop,
        poster,
        type,
        playlistId,
      );

      if (!data || data.error) {
        toast.error(data?.error || "Something went wrong");
        return false;
      }

      toast.success("Added to playlist successfully 🎉");
      setIsPlaylist(true);
      return true;
    } catch (err: any) {
      toast.error(err.message || "Unexpected error");
      return false;
    }
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => setIsPlaylistModelOpen(false), 160);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const getMyPlaylist = async () => {
      setLoading(true);
      try {
        const playlists = await getMyPlaylists();
        if (Array.isArray(playlists)) {
          setMyPlaylists(playlists);
        } else {
          setMyPlaylists([]);
        }
      } catch (err) {
        console.error("Error fetching playlists:", err);
        setMyPlaylists([]);
      } finally {
        setLoading(false);
      }
    };
    getMyPlaylist();
  }, []);

  const handlePlaylistCreated = (newPlaylist: Playlist) => {
    setMyPlaylists((prev) => [newPlaylist, ...prev]);
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[9995] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md transition-opacity duration-150 ${
        isClosing ? "opacity-0" : "opacity-100"
      }`}
      onClick={(e) => {
        e.stopPropagation();
        handleClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Playlist options"
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/95 shadow-2xl backdrop-blur-2xl transition-all duration-150 ${
          isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        {/* Ambient glow */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-48 w-48 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: "var(--accent-color)" }}
        />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-1 h-7 rounded-full shadow-[0_0_10px_var(--accent-glow)] shrink-0"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-wide text-white leading-tight">
                Add to Playlists
              </h2>
              <p
                className="text-xs text-neutral-400 truncate mt-0.5"
                style={{ fontFamily: "var(--font-roboto), sans-serif" }}
              >
                {title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close playlist modal"
            className="rounded-full p-2 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <FaTimes size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="relative z-10">
          <PlaylistsUI
            myPlaylists={myPlaylists}
            loading={loading}
            movieID={movieID}
            handleAddToPlaylist={handleAddToPlaylist}
            onPlaylistCreated={handlePlaylistCreated}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

type Props = {
  myPlaylists: Playlist[];
  loading: boolean;
  movieID: number;
  handleAddToPlaylist: (playlistId: string) => Promise<boolean>;
  onPlaylistCreated: (newPlaylist: Playlist) => void;
};

const createPlaylistSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Playlist name is required")
    .max(60, "Playlist name must be 60 characters or less"),
  description: z
    .string()
    .trim()
    .max(200, "Description must be 200 characters or less"),
  visibility: z.enum(["private", "public", "unlisted"]),
});

type CreatePlaylistValues = z.infer<typeof createPlaylistSchema>;

export function PlaylistsUI({
  myPlaylists,
  loading,
  movieID,
  handleAddToPlaylist,
  onPlaylistCreated,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [addedPlaylistIds, setAddedPlaylistIds] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreatePlaylistValues>({
    defaultValues: {
      name: "",
      description: "",
      visibility: "private",
    },
    resolver: async (values) => {
      const parsed = createPlaylistSchema.safeParse(values);
      if (parsed.success) {
        return { values: parsed.data, errors: {} };
      }
      const fieldErrors: Record<string, { type: string; message: string }> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "root");
        if (!fieldErrors[key]) {
          fieldErrors[key] = { type: "validation", message: issue.message };
        }
      }
      return { values: {}, errors: fieldErrors };
    },
  });

  const selectedVisibility = watch("visibility");

  useEffect(() => {
    if (Array.isArray(myPlaylists)) {
      const alreadyAdded = myPlaylists
        .filter((list) =>
          list.playlist_items?.some((item: any) => item.movie_id === movieID)
        )
        .map((list) => list.id);
      setAddedPlaylistIds(alreadyAdded);
    }
  }, [myPlaylists, movieID]);

  const onCreateList = async (values: CreatePlaylistValues) => {
    setServerError(null);
    try {
      const data = await createPlaylists(
        values.name,
        values.description,
        values.visibility,
      );

      if (!data || data.error) {
        setServerError(data?.error || "Failed to create playlist");
        return;
      }

      onPlaylistCreated(data);
      reset();
      setShowForm(false);
      toast.success("Playlist created successfully! 🎉");
    } catch (err: any) {
      setServerError(err.message || "An unexpected error occurred");
    }
  };

  const handleAddClick = async (playlistId: string) => {
    const success = await handleAddToPlaylist(playlistId);
    if (success) {
      setAddedPlaylistIds((prev) => [...prev, playlistId]);
    }
  };

  const getVisibilityIcon = (visibility: Visibility) => {
    switch (visibility) {
      case "public":
        return <FaGlobe className="text-emerald-400 text-[10px]" />;
      case "private":
        return <FaLock className="text-neutral-300 text-[10px]" />;
      case "unlisted":
        return <FaLink className="text-amber-400 text-[10px]" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col w-full p-6 gap-4">
      {/* Subheader Toolbar */}
      <div className="flex w-full justify-between items-center pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">
            {showForm ? "Create New Playlist" : "My Playlists"}
          </span>
          {!showForm && !loading && myPlaylists.length > 0 && (
            <span
              className="text-[11px] px-2 py-0.5 rounded-full font-bold text-white"
              style={{ backgroundColor: "var(--accent-color)" }}
            >
              {myPlaylists.length}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm(!showForm);
            setServerError(null);
            if (showForm) reset();
          }}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            showForm
              ? "border border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white"
              : "text-white shadow-md hover:opacity-90"
          }`}
          style={
            showForm
              ? undefined
              : {
                  backgroundColor: "var(--accent-color)",
                  boxShadow: "0 4px 14px var(--accent-glow)",
                }
          }
        >
          {showForm ? "Cancel" : "+ New List"}
        </button>
      </div>

      {/* Body Area */}
      <div className="relative w-full min-h-[230px] max-h-[340px] flex items-start justify-center">
        {showForm ? (
          <form onSubmit={handleSubmit(onCreateList)} className="w-full space-y-3.5" noValidate>
            <div>
              <input
                type="text"
                placeholder="Playlist name *"
                {...register("name")}
                className={`w-full rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:bg-white/[0.06] ${
                  errors.name
                    ? "border-red-500/60 focus:border-red-500"
                    : "border-white/10 focus:border-white/30"
                }`}
                disabled={isSubmitting}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
              )}
            </div>

            <div>
              <textarea
                placeholder="Description (optional)"
                {...register("description")}
                className={`w-full rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:bg-white/[0.06] min-h-[72px] max-h-[96px] resize-none ${
                  errors.description
                    ? "border-red-500/60 focus:border-red-500"
                    : "border-white/10 focus:border-white/30"
                }`}
                disabled={isSubmitting}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Visibility Selector */}
            <div className="grid grid-cols-3 gap-2">
              {(["private", "public", "unlisted"] as Visibility[]).map((v) => {
                const selected = selectedVisibility === v;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() =>
                      !isSubmitting &&
                      setValue("visibility", v, { shouldValidate: true })
                    }
                    className={`py-2 text-xs font-semibold rounded-xl capitalize transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
                      selected
                        ? "border-white/25 bg-white/12 text-white shadow-sm"
                        : "border-white/10 bg-white/[0.03] text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-200"
                    }`}
                    style={
                      selected
                        ? { borderColor: "var(--accent-color)" }
                        : undefined
                    }
                  >
                    {getVisibilityIcon(v)}
                    <span>{v}</span>
                  </button>
                );
              })}
            </div>

            {serverError && (
              <div className="text-center p-2.5 text-xs rounded-xl border border-red-500/25 bg-red-600/10 text-red-400">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl text-white font-semibold text-sm transition-all cursor-pointer disabled:opacity-50 hover:opacity-90"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 16px var(--accent-glow)",
              }}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
                  Creating...
                </span>
              ) : (
                "Create Playlist"
              )}
            </button>
          </form>
        ) : loading ? (
          <div className="w-full space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3.5 rounded-2xl border border-white/10 bg-white/[0.03] animate-pulse"
              >
                <div className="flex flex-col gap-2 flex-1 pr-3">
                  <div className="h-3.5 w-1/2 rounded bg-white/10" />
                  <div className="h-2.5 w-1/3 rounded bg-white/5" />
                </div>
                <div className="h-7 w-16 rounded-lg bg-white/10 shrink-0" />
              </div>
            ))}
          </div>
        ) : myPlaylists.length > 0 ? (
          <div className="w-full max-h-[310px] overflow-y-auto pr-1 space-y-2 custom-scrollbar">
            {myPlaylists.map((list) => {
              const isAdded = addedPlaylistIds.includes(list.id);
              return (
                <div
                  key={list.id}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border transition-colors ${
                    isAdded
                      ? "border-emerald-500/30 bg-emerald-500/10"
                      : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex flex-col min-w-0 pr-3 gap-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold text-sm truncate max-w-[180px] ${
                          isAdded ? "text-emerald-400" : "text-white"
                        }`}
                        title={list.name}
                      >
                        {list.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase border border-white/10 bg-white/5 text-neutral-300 shrink-0">
                        {getVisibilityIcon(list.visibility)}
                        <span>{list.visibility}</span>
                      </span>
                    </div>
                    {list.description ? (
                      <p
                        className="text-xs text-neutral-400 truncate max-w-[220px]"
                        title={list.description}
                      >
                        {list.description}
                      </p>
                    ) : (
                      <p className="text-xs text-neutral-500 italic">
                        No description
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddClick(list.id)}
                    disabled={isAdded}
                    className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      isAdded
                        ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 cursor-default"
                        : "text-white hover:opacity-90 cursor-pointer"
                    }`}
                    style={
                      isAdded
                        ? undefined
                        : {
                            backgroundColor: "var(--accent-color)",
                            boxShadow: "0 2px 10px var(--accent-glow)",
                          }
                    }
                  >
                    {isAdded ? (
                      <>
                        <CgPlayListCheck size={15} />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <CgPlayListAdd size={14} />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="w-full flex flex-col items-center justify-center text-center gap-3 py-10">
            <div
              className="w-14 h-14 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center"
              style={{ color: "var(--accent-color)" }}
            >
              <CgPlayListAdd size={26} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">No playlists yet</p>
              <p className="text-xs text-neutral-400 mt-1">
                Create your first playlist to start organizing.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
