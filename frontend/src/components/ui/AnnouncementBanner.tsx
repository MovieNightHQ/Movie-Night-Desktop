import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { LuDownload, LuX } from "react-icons/lu";
import { useAppConfigStore } from "@/store/useAppConfigStore";

const TYPE_STYLES = {
  info: {
    wrapper: "bg-sky-950/60 border-sky-700/40 text-sky-100",
    badge: "text-sky-400",
    Icon: FaInfoCircle,
  },
  warning: {
    wrapper: "bg-amber-950/60 border-amber-700/40 text-amber-100",
    badge: "text-amber-400",
    Icon: FaExclamationTriangle,
  },
  success: {
    wrapper: "bg-emerald-950/60 border-emerald-700/40 text-emerald-100",
    badge: "text-emerald-400",
    Icon: FaCheckCircle,
  },
  error: {
    wrapper: "bg-red-950/60 border-red-700/40 text-red-100",
    badge: "text-red-400",
    Icon: FaTimesCircle,
  },
} as const;

export default function AnnouncementBanner() {
  const config = useAppConfigStore((state) => state.config);
  const updateAvailable = useAppConfigStore((state) => state.updateAvailable);
  const dismissAnnouncement = useAppConfigStore(
    (state) => state.dismissAnnouncement,
  );
  const isAnnouncementVisible = useAppConfigStore(
    (state) => state.isAnnouncementVisible,
  );

  const showAnnouncement = isAnnouncementVisible();
  const { announcement, version } = config;
  const style = TYPE_STYLES[announcement.type] ?? TYPE_STYLES.info;
  const Icon = style.Icon;

  if (!showAnnouncement && !updateAvailable) {
    return null;
  }

  return (
    <div className="w-full space-y-2 px-4 pt-3">
      {updateAvailable && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-700/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-100">
          <div className="flex items-center gap-2.5">
            <LuDownload className="shrink-0 text-red-400" size={16} />
            <span>
              A new version (<span className="font-mono font-semibold">v{version.latest}</span>) is available.
            </span>
          </div>
          <a
            href={version.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-red-600 px-3 py-1 font-semibold text-white transition-colors hover:bg-red-500"
          >
            Download
          </a>
        </div>
      )}

      {showAnnouncement && (
        <div
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs ${style.wrapper}`}
        >
          <div className="flex items-start gap-2.5">
            <Icon className={`mt-0.5 shrink-0 ${style.badge}`} size={16} />
            <div className="space-y-0.5">
              {announcement.title && (
                <p className="font-semibold">{announcement.title}</p>
              )}
              {announcement.message && (
                <p className="opacity-90">{announcement.message}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {announcement.actionLabel && announcement.actionUrl && (
              <a
                href={announcement.actionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-white/10 px-3 py-1 font-medium text-white transition-colors hover:bg-white/20"
              >
                {announcement.actionLabel}
              </a>
            )}
            <button
              type="button"
              onClick={() => dismissAnnouncement(announcement.id)}
              aria-label="Dismiss announcement"
              className="rounded-md p-1 opacity-70 transition-opacity hover:bg-white/10 hover:opacity-100"
            >
              <LuX size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
