import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import { useUserStore } from "@/store/useUserStore";
import type { Bookmark } from "@/types";
import {
  fetchIsBookMarked,
  removeBookMark,
  addBookMark,
  UpdateBookMark,
} from "@/services/bookmarkService";
import { showToast } from "@/lib/toast";
import { FaBookmark, FaPlay, FaRegBookmark, FaTimes } from "react-icons/fa";
import { MdOutlineAccessTimeFilled } from "react-icons/md";
import { IoCheckmarkCircle, IoCloseCircle } from "react-icons/io5";
import { FiTrash2 } from "react-icons/fi";

export default function BookMarkModel({
  movieID,
  title,
  overview,
  backdrop,
  poster,
  type,
}: Bookmark) {
  const [isBookmark, setBookmark] = useState(false);
  const [isBookmarkModel, setIsBookmarkModel] = useState(false);
  const [status, setStatus] = useState("");
  const userID = useUserStore((state) => state.user);

  useEffect(() => {
    if (!userID?.id) return;

    const fetchStatus = async () => {
      const bookmarked = await fetchIsBookMarked(movieID);
      if (bookmarked.length > 0) {
        setBookmark(true);
        setStatus(bookmarked[0].status);
      } else {
        setBookmark(false);
        setStatus("");
      }
    };

    fetchStatus();
  }, [movieID, userID]);

  const handleToggleBookmark = () => {
    setIsBookmarkModel(true);
  };

  const handleRemoveFromBookmark = async () => {
    const result = await removeBookMark(movieID);
    if (result.success) {
      showToast.success("Removed from bookmarks");
      setBookmark(false);
      setStatus("");
    } else {
      showToast.error("Failed to remove bookmark");
    }
  };

  const handleUpdateBookmark = async (newStatus: string) => {
    const result = await UpdateBookMark(movieID, newStatus);
    if (result.success) {
      showToast.success(`Bookmark updated to "${newStatus}"`);
      setBookmark(true);
      setStatus(newStatus);
    } else {
      showToast.error("Failed to update bookmark");
    }
  };

  const handleAddToBookmark = async (newStatus: string) => {
    const result = await addBookMark(
      movieID,
      title,
      overview,
      backdrop || "",
      poster,
      type,
      newStatus
    );
    if (result.success) {
      showToast.success(`Added to bookmarks as "${newStatus}"`);
      setBookmark(true);
      setStatus(newStatus);
    } else {
      showToast.error("Failed to add bookmark");
    }
  };

  if (!userID?.id) return null;

  return (
    <div
      onClick={handleToggleBookmark}
      className="flex justify-center items-center"
    >
      <div className="relative group">
        <button
          type="button"
          aria-label="Bookmark"
          className="w-9 h-9 flex justify-center items-center rounded-lg text-neutral-200 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
        >
          {isBookmark ? (
            <FaBookmark size={17} color="#facc15" />
          ) : (
            <FaRegBookmark size={17} />
          )}
        </button>

        {/* Tooltip */}
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/90 text-white text-xs px-2 py-1 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none border border-white/10">
          {isBookmarkModel ? status || "In Bookmark" : "Add to Bookmark"}
        </span>
      </div>

      {isBookmarkModel && (
        <BookmarkModal
          setIsOpen={setIsBookmarkModel}
          status={status}
          setStatus={setStatus}
          isBookmark={isBookmark}
          setBookmark={setBookmark}
          title={title}
          handleAddToBookmark={handleAddToBookmark}
          handleRemoveFromBookmark={handleRemoveFromBookmark}
          handleUpdateBookmark={handleUpdateBookmark}
        />
      )}
    </div>
  );
}

// ─── Status Options ──────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  {
    icon: FaPlay,
    label: "Watching",
    color: "#4CAF50",
    bgGlow: "rgba(76,175,80,0.15)",
    borderActive: "#4CAF50",
    description: "Currently watching",
  },
  {
    icon: MdOutlineAccessTimeFilled,
    label: "Watch Later",
    color: "#2196F3",
    bgGlow: "rgba(33,150,243,0.15)",
    borderActive: "#2196F3",
    description: "Add to queue",
  },
  {
    icon: IoCheckmarkCircle,
    label: "Completed",
    color: "#9C27B0",
    bgGlow: "rgba(156,39,176,0.15)",
    borderActive: "#9C27B0",
    description: "Finished watching",
  },
  {
    icon: IoCloseCircle,
    label: "Dropped",
    color: "#F44336",
    bgGlow: "rgba(244,67,54,0.15)",
    borderActive: "#F44336",
    description: "Stopped watching",
  },
];

// ─── Modal Component ─────────────────────────────────────────────────────────

function BookmarkModal({
  setIsOpen,
  status,
  setStatus,
  isBookmark,
  setBookmark,
  title,
  handleAddToBookmark,
  handleRemoveFromBookmark,
  handleUpdateBookmark,
}: {
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  status: string;
  setStatus: Dispatch<SetStateAction<string>>;
  isBookmark: boolean;
  setBookmark: Dispatch<SetStateAction<boolean>>;
  title: string;
  handleAddToBookmark: (status: string) => void;
  handleRemoveFromBookmark: () => void;
  handleUpdateBookmark: (status: string) => void;
}) {
  const [isClosing, setIsClosing] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => setIsOpen(false), 160);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectStatus = async (newStatus: string) => {
    setLoadingStatus(newStatus);
    if (isBookmark) {
      await handleUpdateBookmark(newStatus);
    } else {
      await handleAddToBookmark(newStatus);
    }
    setLoadingStatus(null);
    handleClose();
  };

  const handleRemove = async () => {
    setLoadingStatus("remove");
    await handleRemoveFromBookmark();
    setBookmark(false);
    setStatus("");
    setLoadingStatus(null);
    handleClose();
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
        aria-label="Bookmark options"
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
                Bookmark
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
            aria-label="Close bookmark modal"
            className="rounded-full p-2 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <FaTimes size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="relative z-10 p-6 space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-400">
            {isBookmark ? "Update Status" : "Choose Status"}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {STATUS_OPTIONS.map((opt) => {
              const isSelected = status === opt.label;
              const isLoading = loadingStatus === opt.label;

              return (
                <button
                  key={opt.label}
                  type="button"
                  id={`bookmark-status-${opt.label.toLowerCase().replace(" ", "-")}`}
                  disabled={isLoading}
                  onClick={() => handleSelectStatus(opt.label)}
                  className="flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-all cursor-pointer hover:bg-white/[0.06]"
                  style={{
                    background: isSelected
                      ? opt.bgGlow
                      : "rgba(255,255,255,0.03)",
                    borderColor: isSelected
                      ? opt.borderActive
                      : "rgba(255,255,255,0.08)",
                  }}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-xl"
                      style={{
                        background: opt.bgGlow,
                        border: `1px solid ${opt.color}40`,
                      }}
                    >
                      {isLoading ? (
                        <span
                          className="h-4 w-4 border-2 border-t-transparent rounded-full animate-spin"
                          style={{ borderColor: `${opt.color} transparent` }}
                        />
                      ) : (
                        <opt.icon color={opt.color} size={14} />
                      )}
                    </span>

                    {isSelected && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                        style={{
                          background: `${opt.color}22`,
                          color: opt.color,
                        }}
                      >
                        Active
                      </span>
                    )}
                  </div>

                  <div>
                    <p
                      className="text-sm font-semibold leading-tight"
                      style={{ color: isSelected ? opt.color : "#ffffff" }}
                    >
                      {opt.label}
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {isBookmark && (
            <button
              type="button"
              id="bookmark-remove-btn"
              disabled={loadingStatus === "remove"}
              onClick={handleRemove}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-600/10 py-2.5 text-xs font-semibold text-red-400 hover:bg-red-600/20 hover:text-red-300 transition-colors cursor-pointer"
            >
              {loadingStatus === "remove" ? (
                <span className="h-4 w-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <FiTrash2 size={14} />
              )}
              <span>Remove from Bookmark</span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="relative z-10 px-6 py-4 border-t border-white/10 bg-black/30 flex items-center justify-between">
          <p className="text-xs text-neutral-500">
            {isBookmark ? (
              <>
                Currently:{" "}
                <span className="text-neutral-200 font-semibold">{status}</span>
              </>
            ) : (
              "Track what you're watching"
            )}
          </p>
          <button
            type="button"
            id="bookmark-cancel-btn"
            onClick={handleClose}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
