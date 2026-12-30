import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import {
  FaCheck,
  FaCopy,
  FaFacebook,
  FaRedditAlien,
  FaShareAlt,
  FaTelegramPlane,
  FaWhatsapp,
} from "react-icons/fa";
import { FaXTwitter, FaXmark } from "react-icons/fa6";
import { showToast } from "@/lib/toast";
import AppImage from "@/components/ui/AppImage";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { encodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";
import { buildShareUrl, formatShareText } from "@/services/configService";
import { useAppConfigStore } from "@/store/useAppConfigStore";

export type ShareContentType = "movie" | "tv" | "actor" | "playlist";

interface ShareButtonProps {
  type: ShareContentType;
  id: string | number;
  title: string;
  image?: string | null;
  shareToken?: string;
  unlisted?: boolean;
  variant?: "button" | "icon";
  className?: string;
}

function resolveRoutePath(
  type: ShareContentType,
  id: string | number,
  shareToken?: string,
  unlisted?: boolean,
): string {
  if (type === "playlist") {
    if (unlisted && shareToken) return routes.playlistShare(shareToken);
    return routes.playlist(String(id));
  }

  const numericId = typeof id === "number" ? id : Number(id);
  const encoded = Number.isFinite(numericId) ? encodeId(numericId) : String(id);

  if (type === "tv") return routes.tv(encoded);
  if (type === "actor") return routes.actor(encoded);
  return routes.movie(encoded);
}

export default function ShareButton({
  type,
  id,
  title,
  image,
  shareToken,
  unlisted = false,
  variant = "button",
  className = "",
}: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedType, setCopiedType] = useState<"url" | "text" | null>(null);

  const config = useAppConfigStore((state) => state.config);

  const { shareUrl, shareText } = useMemo(() => {
    const path = resolveRoutePath(type, id, shareToken, unlisted);
    const url = buildShareUrl(config.links.website, path);
    const template = config.share[type] || "{title}\n{url}";
    const text = formatShareText(template, {
      title,
      name: title,
      url,
    });
    return { shareUrl: url, shareText: text };
  }, [type, id, title, shareToken, unlisted, config.links.website, config.share]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleOpen = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(true);
  };

  const handleCopy = async (value: string, kind: "url" | "text") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedType(kind);
      showToast.success(
        kind === "url" ? "Link copied to clipboard!" : "Share message copied!",
      );
      setTimeout(() => setCopiedType(null), 1800);
    } catch {
      showToast.error("Failed to copy to clipboard.");
    }
  };

  const fallbackAvatar = generateMovieAvatar(title || "Movie Night");
  const posterSrc = image || fallbackAvatar;

  const platforms = [
    {
      name: "WhatsApp",
      Icon: FaWhatsapp,
      color:
        "hover:bg-emerald-600/20 hover:border-emerald-500/50 hover:text-emerald-400",
      href: `https://wa.me/?text=${encodeURIComponent(shareText)}`,
    },
    {
      name: "X",
      Icon: FaXTwitter,
      color: "hover:bg-white/15 hover:border-white/30 hover:text-white",
      href: `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
    },
    {
      name: "Telegram",
      Icon: FaTelegramPlane,
      color: "hover:bg-sky-500/20 hover:border-sky-400/50 hover:text-sky-400",
      href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
    },
    {
      name: "Facebook",
      Icon: FaFacebook,
      color:
        "hover:bg-blue-600/20 hover:border-blue-500/50 hover:text-blue-400",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: "Reddit",
      Icon: FaRedditAlien,
      color:
        "hover:bg-orange-600/20 hover:border-orange-500/50 hover:text-orange-400",
      href: `https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(title)}`,
    },
  ];

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={handleOpen}
          title={`Share ${title}`}
          aria-label={`Share ${title}`}
          className={`w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 bg-white/5 text-neutral-200 hover:bg-white/15 hover:text-white transition-all cursor-pointer ${className}`}
        >
          <FaShareAlt size={16} />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleOpen}
          className={`inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-neutral-200 hover:bg-white/15 hover:text-white transition-all ${className}`}
        >
          <FaShareAlt size={13} />
          <span>Share</span>
        </button>
      )}

      {isOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[9995] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-150"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/95 p-6 shadow-2xl backdrop-blur-2xl space-y-5"
            >
              {/* Ambient glow behind poster */}
              <div
                className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full blur-3xl opacity-20"
                style={{ backgroundColor: "var(--accent-color)" }}
              />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                }}
                aria-label="Close share modal"
                className="absolute right-4 top-4 z-20 rounded-full p-2 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <FaXmark size={16} />
              </button>

              {/* Poster + Title Header */}
              <div className="relative z-10 flex items-center gap-4 pr-8">
                <div className="relative aspect-2/3 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-neutral-900 shadow-lg">
                  <AppImage
                    src={posterSrc}
                    fallbackSrc={fallbackAvatar}
                    alt={title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-neutral-300"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: "var(--accent-color)" }}
                    />
                    Share {type}
                  </span>
                  <h3 className="text-2xl font-bold text-white line-clamp-2 leading-tight mt-1.5">
                    {title}
                  </h3>
                </div>
              </div>

              {/* Social Platforms */}
              <div className="relative z-10 grid grid-cols-5 gap-2">
                {platforms.map(({ name, Icon, color, href }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Share on ${name}`}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 py-3 text-neutral-300 transition-all ${color}`}
                  >
                    <Icon size={18} />
                    <span className="text-[10px] font-medium truncate max-w-full px-1">
                      {name}
                    </span>
                  </a>
                ))}
              </div>

              {/* Direct Link Box */}
              <div className="relative z-10 space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Share Link
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 p-1.5 pl-3">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 bg-transparent text-xs text-neutral-300 outline-none select-all"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopy(shareUrl, "url")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors shrink-0"
                  >
                    {copiedType === "url" ? (
                      <>
                        <FaCheck size={11} className="text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <FaCopy size={11} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Full Message Copy */}
              <button
                type="button"
                onClick={() => void handleCopy(shareText, "text")}
                className="relative z-10 w-full flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-neutral-200 hover:bg-white/10 hover:text-white transition-colors"
              >
                {copiedType === "text" ? (
                  <>
                    <FaCheck size={12} className="text-emerald-400" />
                    <span>Share Message Copied!</span>
                  </>
                ) : (
                  <>
                    <FaCopy size={12} />
                    <span>Copy Full Share Message</span>
                  </>
                )}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
