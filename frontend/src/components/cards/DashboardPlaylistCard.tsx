import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { Link } from "react-router-dom";
import { CgPlayList } from "react-icons/cg";
import {
  FaEye,
  FaGlobe,
  FaLink,
  FaLock,
  FaShareAlt,
  FaTrash,
} from "react-icons/fa";
import { toast } from "react-toastify";
import type { PlaylistData, Visibility } from "@/constant/types";
import { routes } from "@/lib/routes";
import { buildShareUrl, formatShareText } from "@/services/configService";
import { updatePlaylistById } from "@/services/playlistService";
import { useAppConfigStore } from "@/store/useAppConfigStore";

type Props = PlaylistData & {
  handleDelete: (e: ReactMouseEvent, id: string) => void;
};

export default function DashboardPlaylistCard({
  id,
  name,
  description,
  visibility,
  share_token,
  created_at,
  handleDelete,
}: Props) {
  const [visibilityModel, setVisibilityModel] = useState(false);
  const [Visibility, setVisibility] = useState(visibility);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visibilityModel) return;

    const placeMenu = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const menuWidth = 176;
      const menuHeight = 148;
      const openUp = window.innerHeight - rect.bottom < menuHeight + 12;
      setMenuPos({
        top: openUp ? rect.top - menuHeight - 8 : rect.bottom + 8,
        left: Math.min(
          Math.max(8, rect.right - menuWidth),
          window.innerWidth - menuWidth - 8,
        ),
      });
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current?.contains(target) ||
        buttonRef.current?.contains(target)
      ) {
        return;
      }
      setVisibilityModel(false);
    };

    placeMenu();
    window.addEventListener("resize", placeMenu);
    document.addEventListener("scroll", placeMenu, true);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("resize", placeMenu);
      document.removeEventListener("scroll", placeMenu, true);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [visibilityModel]);
  const handleCopyLink = (e: ReactMouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!id && !share_token) {
      toast.error("No share token available for this playlist.");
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

    const shareUrl = urls[Visibility];

    if (!shareUrl) {
      toast.error("This playlist cannot be shared.");
      return;
    }

    const shareText = formatShareText(share.playlist, {
      title: name,
      url: shareUrl,
    });
    navigator.clipboard
      .writeText(shareText)
      .then(() => {
        toast.success("Share message copied to clipboard!");
      })
      .catch(() => {
        toast.error("Failed to copy link.");
      });
  };

  const getVisibilityIcon = () => {
    switch (Visibility) {
      case "public":
        return <FaGlobe className="text-emerald-500 text-[10px]" />;
      case "private":
        return <FaLock className="text-red-500 text-[10px]" />;
      case "unlisted":
        return <FaLink className="text-amber-500 text-[10px]" />;
      default:
        return null;
    }
  };

  const getVisibilityBadgeClass = () => {
    switch (Visibility) {
      case "public":
        return "bg-emerald-950/40 text-emerald-400 border-emerald-500/20";
      case "private":
        return "bg-red-950/40 text-red-400 border-red-500/20";
      case "unlisted":
        return "bg-amber-950/40 text-amber-400 border-amber-500/20";
      default:
        return "bg-neutral-800 text-neutral-400 border-neutral-700/20";
    }
  };

  const handleChangeVisibility = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!visibilityModel) {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (rect) {
        const menuWidth = 176;
        const menuHeight = 148;
        const openUp = window.innerHeight - rect.bottom < menuHeight + 12;
        setMenuPos({
          top: openUp ? rect.top - menuHeight - 8 : rect.bottom + 8,
          left: Math.min(
            Math.max(8, rect.right - menuWidth),
            window.innerWidth - menuWidth - 8,
          ),
        });
      }
    }
    setVisibilityModel(!visibilityModel);
  };

  const handleSetVisibility = async (
    value: "public" | "private" | "unlisted",
  ) => {
    try {
      // ✅ optimistic UI
      setVisibilityModel(false);

      const res = await updatePlaylistById(id, name, description || "", value);

      if ("error" in res && res.error) {
        throw new Error(res.error || "Something went wrong");
      }

      setVisibility(value);
      toast.success(`Visibility changed to ${value}`);
    } catch (err) {
      console.error(err);

      // rollback
      setVisibility((prev: Visibility) => prev);

      toast.error("Failed to update visibility");
    }
  };

  const href = routes.dashboardPlaylist(id);

  return (
    <Link
      to={href}
      className={`group relative flex h-40 w-full overflow-visible rounded-xl border border-neutral-800 bg-neutral-900/40 shadow-xl backdrop-blur-md transition-all duration-300 hover:border-red-600/50 hover:shadow-[0_0_20px_rgba(220,38,38,0.15)] ${
        visibilityModel ? "z-40" : "z-0"
      }`}
    >
      {/* Decorative Red Accent Background Hover */}
      <div className="absolute inset-0 bg-liner-to-r from-red-600/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" />

      {/* Card Content Wrapper */}
      <div className="relative z-10 flex flex-row items-center w-full h-full p-3 gap-4">
        {/* Thumbnail Stack Layout (Left) */}
        <div className="relative h-full aspect-9/16 md:aspect-2/3 shrink-0 rounded-lg overflow-hidden border border-white/5 bg-neutral-950/85 flex flex-col items-center justify-center shadow-inner group-hover:border-red-600/30 transition-colors duration-300">
          {/* Layered Cards Effect to represent a playlist/collection */}
          <div className="absolute top-1.5 w-4/5 h-1 bg-neutral-800/80 rounded-t" />
          <div className="absolute top-3 w-11/12 h-1 bg-neutral-700/60 rounded-t" />

          {/* Main Icon Container */}
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-600/10 border border-red-600/20 group-hover:bg-red-600/20 group-hover:scale-110 transition-all duration-300 shadow-[0_0_15px_rgba(220,38,38,0.1)]">
            <CgPlayList className="text-red-500" size={24} />
          </div>
        </div>

        {/* Text details (Right) */}
        <div className="flex flex-col flex-1 min-w-0 h-full justify-between py-1 gap-1">
          <div>
            {/* Badges / Header */}
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="px-2 py-0.5 rounded-sm bg-neutral-800 text-neutral-400 text-[9px] font-black tracking-widest uppercase border border-neutral-700">
                PLAYLIST
              </span>
              <span
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-[9px] font-black tracking-widest uppercase border ${getVisibilityBadgeClass()}`}
              >
                {getVisibilityIcon()}
                {Visibility}
              </span>
            </div>

            {/* Title */}
            <h3
              className="text-lg md:text-xl font-bold text-white leading-tight mb-1 truncate group-hover:text-red-500 transition-colors"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              {name}
            </h3>

            {/* Description */}
            <p className="text-neutral-400 text-xs line-clamp-2 pr-4 leading-relaxed">
              {description || "No description available."}
            </p>
          </div>

          {/* Footer Metadata & Share Action */}
          <div className="flex items-center justify-between mt-auto">
            {created_at ? (
              <span className="text-[10px] text-neutral-500">
                Created: {created_at}
              </span>
            ) : (
              <div />
            )}

            <div className="flex gap-3">
              {/* Copy button */}

              <button
                onClick={(e) => handleDelete(e, id)}
                title="Delete playlist"
                className="flex items-center justify-center w-8 h-8 rounded-full bg-neutral-800/80 border border-neutral-700/60 hover:bg-red-600 hover:border-red-500 text-neutral-400 hover:text-white transition-all duration-200 cursor-pointer shadow-md hover:scale-105 active:scale-95"
              >
                <FaTrash size={12} />
              </button>

              {Visibility !== "private" ? (
                <button
                  onClick={handleCopyLink}
                  title="Copy share link"
                  className="flex items-center justify-center w-8 h-8 rounded-full bg-neutral-800/80 border border-neutral-700/60 hover:bg-red-600 hover:border-red-500 text-neutral-400 hover:text-white transition-all duration-200 cursor-pointer shadow-md hover:scale-105 active:scale-95"
                >
                  <FaShareAlt size={12} />
                </button>
              ) : null}
              {/* Visibility */}
              <div className="relative">
                <button
                  ref={buttonRef}
                  type="button"
                  onClick={handleChangeVisibility}
                  title="Change visibility"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-700/60 bg-neutral-800/80 text-neutral-400 shadow-md transition-all duration-200 hover:scale-105 hover:border-red-500 hover:bg-red-600 hover:text-white active:scale-95 cursor-pointer"
                >
                  <FaEye size={12} />
                </button>

                {visibilityModel && (
                  <div
                    ref={menuRef}
                    role="menu"
                    style={{ top: menuPos.top, left: menuPos.left }}
                    className="fixed z-[200] w-44 overflow-hidden rounded-xl border border-neutral-700 bg-neutral-900 py-1 shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSetVisibility("public");
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-neutral-200 hover:bg-neutral-800"
                    >
                      <FaGlobe className="text-emerald-500" /> Public
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSetVisibility("unlisted");
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-neutral-200 hover:bg-neutral-800"
                    >
                      <FaLink className="text-amber-500" /> Unlisted
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSetVisibility("private");
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-neutral-200 hover:bg-neutral-800"
                    >
                      <FaLock className="text-red-500" /> Private
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
