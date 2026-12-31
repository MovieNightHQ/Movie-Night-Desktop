import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaRegCommentDots, FaStar } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import AppImage from "@/components/ui/AppImage";
import { imageUrl } from "@movienighthq/tmdb";
import type { Review } from "@/types";
import formatDate from "@/lib/formatDate";
import generateMovieAvatar from "@/lib/generateMovieAvatar";

/* -------------------- Modal -------------------- */

export default function ReviewsCard({
  data,
  isLoading,
  onClose,
}: {
  data: Review[];
  isLoading: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg md:max-w-2xl max-h-[85dvh] sm:max-h-[82vh] flex flex-col bg-neutral-950/95 border border-white/15 backdrop-blur-2xl shadow-2xl rounded-t-3xl sm:rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden flex justify-center pt-3 shrink-0">
          <div className="w-10 h-1 rounded-full bg-neutral-700" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-3">
            <span
              className="w-1 h-6 rounded-full shadow-[0_0_10px_var(--accent-glow)]"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <h3 className="text-xl sm:text-2xl font-bold tracking-wide text-white">
              Reviews
            </h3>
            {!isLoading && data.length > 0 && (
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-neutral-300">
                {data.length}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close reviews"
            className="rounded-full p-2 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <FaXmark size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-4 custom-scrollbar">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3 animate-pulse"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/10" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-32 rounded bg-white/10" />
                      <div className="h-2.5 w-20 rounded bg-white/5" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 w-full rounded bg-white/5" />
                    <div className="h-3 w-5/6 rounded bg-white/5" />
                    <div className="h-3 w-2/3 rounded bg-white/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : !data.length ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center text-neutral-400 mb-3">
                <FaRegCommentDots size={22} />
              </div>
              <p className="text-sm font-semibold text-white">No Reviews Yet</p>
              <p className="text-xs text-neutral-400 mt-1">
                There are no community reviews for this title right now.
              </p>
            </div>
          ) : (
            data.map((review) => <ReviewItem key={review.id} review={review} />)
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* -------------------- Helpers -------------------- */

function getAvatarSrc(review: Review): string {
  const avatarPath = review.author_details?.avatar_path;

  if (!avatarPath) return generateMovieAvatar(review.author);

  if (avatarPath.startsWith("/https") || avatarPath.startsWith("/http")) {
    return avatarPath.replace(/^\//, "");
  }

  return imageUrl(avatarPath, "w185") || generateMovieAvatar(review.author);
}

const TRUNCATE_LENGTH = 300;

/* -------------------- Review Item -------------------- */

function ReviewItem({ review }: { review: Review }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.content.length > TRUNCATE_LENGTH;
  const displayedContent =
    expanded || !isLong
      ? review.content
      : `${review.content.slice(0, TRUNCATE_LENGTH)}…`;
  const rating = review.author_details?.rating;

  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 transition-colors hover:border-white/15">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-10 h-10 rounded-full overflow-hidden ring-1 ring-white/15 bg-neutral-900 shrink-0">
            <AppImage
              src={getAvatarSrc(review)}
              fallbackSrc={generateMovieAvatar(review.author)}
              alt={review.author}
              fill
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p
              className="text-sm font-semibold text-white truncate"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              {review.author}
            </p>
            {review.created_at && (
              <p className="text-[11px] text-neutral-400">
                {formatDate(review.created_at)}
              </p>
            )}
          </div>
        </div>

        {typeof rating === "number" && rating > 0 && (
          <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/50 px-2.5 py-1 text-xs font-semibold text-white shrink-0">
            <FaStar style={{ color: "var(--accent-color)" }} size={11} />
            <span>{rating}/10</span>
          </span>
        )}
      </div>

      <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-line">
        {displayedContent}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-2 text-xs font-semibold hover:underline cursor-pointer"
          style={{ color: "var(--accent-color)" }}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </article>
  );
}
