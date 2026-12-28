import { useEffect } from "react";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { LuDownload, LuExternalLink, LuX } from "react-icons/lu";
import { useAppConfigStore } from "@/store/useAppConfigStore";

const TYPE_STYLES = {
  info: {
    badge: "bg-sky-500/15 border-sky-500/40 text-sky-400",
    glow: "bg-sky-500/15",
    pill: "bg-sky-950/70 border-sky-800/60 text-sky-300",
    button: "from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 shadow-sky-950/60",
    label: "Announcement",
    Icon: FaInfoCircle,
  },
  warning: {
    badge: "bg-amber-500/15 border-amber-500/40 text-amber-400",
    glow: "bg-amber-500/15",
    pill: "bg-amber-950/70 border-amber-800/60 text-amber-300",
    button: "from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-950/60",
    label: "Notice",
    Icon: FaExclamationTriangle,
  },
  success: {
    badge: "bg-emerald-500/15 border-emerald-500/40 text-emerald-400",
    glow: "bg-emerald-500/15",
    pill: "bg-emerald-950/70 border-emerald-800/60 text-emerald-300",
    button: "from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-950/60",
    label: "What's New",
    Icon: FaCheckCircle,
  },
  error: {
    badge: "bg-red-500/15 border-red-500/40 text-red-400",
    glow: "bg-red-600/15",
    pill: "bg-red-950/70 border-red-800/60 text-red-300",
    button: "from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-red-950/60",
    label: "Important Alert",
    Icon: FaTimesCircle,
  },
} as const;

export default function AnnouncementBanner() {
  const config = useAppConfigStore((state) => state.config);
  const updateAvailable = useAppConfigStore((state) => state.updateAvailable);
  const dismissedAnnouncementIds = useAppConfigStore(
    (state) => state.dismissedAnnouncementIds,
  );
  const dismissAnnouncement = useAppConfigStore(
    (state) => state.dismissAnnouncement,
  );

  const { announcement, version } = config;
  const showAnnouncement = Boolean(
    announcement.enabled &&
      announcement.id &&
      !dismissedAnnouncementIds.includes(announcement.id),
  );
  const style = TYPE_STYLES[announcement.type] ?? TYPE_STYLES.info;
  const Icon = style.Icon;

  useEffect(() => {
    if (!showAnnouncement) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismissAnnouncement(announcement.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showAnnouncement, announcement.id, dismissAnnouncement]);

  if (!showAnnouncement && !updateAvailable) {
    return null;
  }

  return (
    <>
      {updateAvailable && (
        <div
          className="w-full px-8 md:px-12 pt-3 lg:pr-28"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs text-neutral-200 backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <LuDownload
                className="shrink-0"
                size={15}
                style={{ color: "var(--accent-color)" }}
              />
              <span>
                A new version (
                <span className="font-mono font-semibold text-white">
                  v{version.latest}
                </span>
                ) is available.
              </span>
            </div>
            <a
              href={version.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 12px var(--accent-glow)",
              }}
            >
              Download
            </a>
          </div>
        </div>
      )}

      {showAnnouncement && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => dismissAnnouncement(announcement.id)}
          className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/95 p-7 text-center shadow-2xl backdrop-blur-2xl"
          >
            <div
              className={`pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full blur-3xl ${style.glow}`}
            />

            <button
              type="button"
              onClick={() => dismissAnnouncement(announcement.id)}
              aria-label="Close announcement"
              className="absolute right-4 top-4 rounded-full p-2 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <LuX size={18} />
            </button>

            <div className="relative z-10 flex flex-col items-center">
              <div
                className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border shadow-lg ${style.badge}`}
              >
                <Icon size={28} />
              </div>

              <span
                className={`mb-3 inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest ${style.pill}`}
              >
                {style.label}
              </span>

              {announcement.title && (
                <h2 className="mb-2 text-2xl font-bold tracking-tight text-white">
                  {announcement.title}
                </h2>
              )}

              {announcement.message && (
                <p className="mb-6 w-full rounded-2xl border border-white/5 bg-black/40 p-4 text-sm leading-relaxed text-neutral-300">
                  {announcement.message}
                </p>
              )}

              <div className="flex w-full flex-col gap-2.5 sm:flex-row">
                {announcement.actionLabel && announcement.actionUrl && (
                  <a
                    href={announcement.actionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => dismissAnnouncement(announcement.id)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] ${style.button}`}
                  >
                    <span>{announcement.actionLabel}</span>
                    <LuExternalLink size={15} />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => dismissAnnouncement(announcement.id)}
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-neutral-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
