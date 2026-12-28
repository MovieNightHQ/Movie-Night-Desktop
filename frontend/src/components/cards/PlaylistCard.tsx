import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import { CgPlayList } from "react-icons/cg";
import {
  FaArrowRight,
  FaGlobe,
  FaLink,
  FaLock,
  FaShareAlt,
} from "react-icons/fa";
import type { PlaylistData } from "@/constant/types";
import { routes } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import { buildShareUrl, formatShareText } from "@/services/configService";
import { useAppConfigStore } from "@/store/useAppConfigStore";

export default function PlaylistCard({
  id,
  name,
  description,
  visibility = "public",
  share_token,
  created_at,
}: PlaylistData) {
  const effectiveVisibility = visibility || "public";

  const handleCopyLink = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!id && !share_token) {
      showToast.error("No share token available for this playlist.");
      return;
    }
    const { links, share } = useAppConfigStore.getState().config;

    const urls: Record<string, string | null> = {
      public: buildShareUrl(links.website, routes.playlist(id)),
      unlisted: share_token
        ? buildShareUrl(links.website, routes.playlistShare(share_token))
        : null,
      private: "",
    };

    const shareUrl = urls[effectiveVisibility];

    if (!shareUrl) {
      showToast.error("This playlist cannot be shared.");
      return;
    }

    const shareText = formatShareText(share.playlist, {
      title: name,
      url: shareUrl,
    });

    navigator.clipboard
      .writeText(shareText)
      .then(() => {
        showToast.success("Share message copied to clipboard!");
      })
      .catch(() => {
        showToast.error("Failed to copy link.");
      });
  };

  const getVisibilityIcon = () => {
    switch (effectiveVisibility) {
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

  const getVisibilityBadgeClass = () => {
    switch (effectiveVisibility) {
      case "public":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/25";
      case "private":
        return "bg-white/[0.06] text-neutral-300 border-white/15";
      case "unlisted":
        return "bg-amber-500/10 text-amber-400 border-amber-500/25";
      default:
        return "bg-white/[0.06] text-neutral-400 border-white/10";
    }
  };

  const formattedDate = created_at
    ? new Date(created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const href = routes.playlist(id);

  return (
    <Link
      to={href}
      className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] via-white/[0.02] to-black/40 p-5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06] shadow-xl overflow-hidden"
      style={{ fontFamily: "var(--font-roboto), sans-serif" }}
    >
      {/* Top Accent Strip */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-60 group-hover:opacity-100 transition-opacity"
        style={{
          background:
            "linear-gradient(90deg, var(--accent-color), transparent)",
        }}
      />

      <div
        className="pointer-events-none absolute -top-14 -right-14 h-32 w-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"
        style={{ backgroundColor: "var(--accent-color)" }}
      />

      {/* Top Row */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-black/60 shadow-inner transition-transform duration-200 group-hover:scale-105">
            <CgPlayList size={24} style={{ color: "var(--accent-color)" }} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span
                className="px-2 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-bold tracking-wider uppercase border border-white/10"
                style={{ color: "var(--accent-color)" }}
              >
                Playlist
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase border ${getVisibilityBadgeClass()}`}
              >
                {getVisibilityIcon()}
                {effectiveVisibility}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-white leading-snug truncate group-hover:text-neutral-100">
              {name}
            </h3>
          </div>
        </div>

        {effectiveVisibility !== "private" && (
          <button
            type="button"
            onClick={handleCopyLink}
            title="Copy share link"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-neutral-400 transition-colors hover:border-white/25 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <FaShareAlt size={11} />
          </button>
        )}
      </div>

      {/* Description */}
      <p className="relative z-10 mt-3.5 text-xs text-neutral-400 line-clamp-2 leading-relaxed min-h-[2.25rem]">
        {description || "No description available."}
      </p>

      {/* Footer */}
      <div className="relative z-10 mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-neutral-500">
        <span>{formattedDate || "Collection"}</span>
        <span
          className="inline-flex items-center gap-1.5 font-semibold opacity-85 group-hover:opacity-100 transition-opacity"
          style={{ color: "var(--accent-color)" }}
        >
          <span>View Collection</span>
          <FaArrowRight
            size={10}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}
