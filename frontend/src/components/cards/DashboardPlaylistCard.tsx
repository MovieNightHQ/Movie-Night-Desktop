import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { CgPlayList } from "react-icons/cg";
import {
  FaArrowRight,
  FaEye,
  FaGlobe,
  FaLink,
  FaLock,
  FaPen,
  FaShareAlt,
  FaTrash,
} from "react-icons/fa";
import type { PlaylistData, Visibility } from "@/constant/types";
import { routes } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import { buildShareUrl, formatShareText } from "@/services/configService";
import { updatePlaylistById } from "@/services/playlistService";
import { useAppConfigStore } from "@/store/useAppConfigStore";

export type EditablePlaylist = Pick<
  PlaylistData,
  "id" | "name" | "description" | "visibility"
>;

type Props = PlaylistData & {
  handleEdit?: (e: ReactMouseEvent, playlist: EditablePlaylist) => void;
  handleDelete: (e: ReactMouseEvent, id: string) => void;
};

export default function DashboardPlaylistCard({
  id,
  name,
  description,
  visibility,
  share_token,
  created_at,
  handleEdit,
  handleDelete,
}: Props) {
  const [visibilityModel, setVisibilityModel] = useState(false);
  const [Visibility, setVisibility] = useState(visibility);

  useEffect(() => {
    setVisibility(visibility);
  }, [visibility]);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visibilityModel) return;

    const placeMenu = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const menuWidth = 176;
      const menuHeight = 136;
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

    const shareUrl = urls[Visibility];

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
    switch (Visibility) {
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
    switch (Visibility) {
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

  const handleChangeVisibility = (e: ReactMouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setVisibilityModel((prev) => !prev);
  };

  const handleSetVisibility = async (
    value: "public" | "private" | "unlisted",
  ) => {
    try {
      setVisibilityModel(false);
      const res = await updatePlaylistById(id, name, description || "", value);
      if ("error" in res && res.error) {
        throw new Error(res.error || "Something went wrong");
      }
      setVisibility(value);
      showToast.success(`Visibility changed to ${value}`);
    } catch (err) {
      console.error(err);
      setVisibility((prev: Visibility) => prev);
      showToast.error("Failed to update visibility");
    }
  };

  const href = routes.dashboardPlaylist(id);

  return (
    <>
      <Link
        to={href}
        className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md transition-all duration-200 hover:border-white/25 hover:bg-white/[0.05] shadow-lg overflow-hidden"
        style={{ fontFamily: "var(--font-roboto), sans-serif" }}
      >
        <div
          className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"
          style={{ backgroundColor: "var(--accent-color)" }}
        />

        {/* Top Row: Icon + Badges + Action Buttons */}
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] transition-transform duration-200 group-hover:scale-105">
              <CgPlayList size={22} style={{ color: "var(--accent-color)" }} />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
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
                {Visibility}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {handleEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleEdit(e, {
                    id,
                    name,
                    description,
                    visibility: Visibility,
                  });
                }}
                title="Edit playlist"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-neutral-400 transition-colors hover:border-white/25 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <FaPen size={11} />
              </button>
            )}

            <button
              ref={buttonRef}
              type="button"
              onClick={handleChangeVisibility}
              title="Change visibility"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-neutral-400 transition-colors hover:border-white/25 hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <FaEye size={12} />
            </button>

            {Visibility !== "private" && (
              <button
                type="button"
                onClick={handleCopyLink}
                title="Copy share link"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-neutral-400 transition-colors hover:border-white/25 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <FaShareAlt size={11} />
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDelete(e, id);
              }}
              title="Delete playlist"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-neutral-400 transition-colors hover:border-red-500/60 hover:bg-red-600 hover:text-white cursor-pointer"
            >
              <FaTrash size={11} />
            </button>
          </div>
        </div>

        {/* Title & Description */}
        <div className="relative z-10 mt-4">
          <h3 className="text-lg font-semibold text-white leading-snug truncate group-hover:text-neutral-100">
            {name}
          </h3>
          <p className="mt-1 text-xs text-neutral-400 line-clamp-2 leading-relaxed min-h-[2.25rem]">
            {description || "No description available."}
          </p>
        </div>

        {/* Footer */}
        <div className="relative z-10 mt-4 flex items-center justify-between border-t border-white/8 pt-3 text-[11px] text-neutral-500">
          <span>
            {created_at
              ? new Date(created_at).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "Collection"}
          </span>
          <span
            className="inline-flex items-center gap-1.5 font-semibold opacity-80 group-hover:opacity-100 transition-opacity"
            style={{ color: "var(--accent-color)" }}
          >
            <span>Open</span>
            <FaArrowRight
              size={10}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </Link>

      {visibilityModel &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              top: menuPos.top,
              left: menuPos.left,
              fontFamily: "var(--font-roboto), sans-serif",
            }}
            className="fixed z-[9998] w-44 overflow-hidden rounded-2xl border border-white/15 bg-neutral-950/95 p-1.5 backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.8)]"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {(
              [
                {
                  value: "public",
                  label: "Public",
                  icon: <FaGlobe className="text-emerald-400" />,
                },
                {
                  value: "unlisted",
                  label: "Unlisted",
                  icon: <FaLink className="text-amber-400" />,
                },
                {
                  value: "private",
                  label: "Private",
                  icon: <FaLock className="text-neutral-300" />,
                },
              ] as const
            ).map((opt) => {
              const active = Visibility === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="menuitem"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSetVisibility(opt.value);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {opt.icon}
                    <span>{opt.label}</span>
                  </span>
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: "var(--accent-color)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
