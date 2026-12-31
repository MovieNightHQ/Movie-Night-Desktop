import { useEffect, useRef, useState, type ReactNode } from "react";
import { FaBan, FaCheck, FaDownload, FaShieldHalved } from "react-icons/fa6";
import { HiOutlineChevronDown } from "react-icons/hi2";
import { StreamButtonSkeleton } from "@/components/player/StreamButtonSkeleton";
import StreamDownloadModal from "@/components/player/StreamDownloadModal";
import AppImage from "@/components/ui/AppImage";
import BackButton from "@/components/ui/BackButton";
import type { StreamSource } from "@/types";
import { generateServerAvatar } from "@/lib/generateMovieAvatar";
import { useAppConfigStore } from "@/store/useAppConfigStore";
import type { DetectedStream } from "@/types/desktop";

interface StreamPlayerLayoutProps {
  title: string;
  subtitle?: string;
  tmdbId?: string | number;
  mediaType?: "movie" | "tv";
  season?: number;
  episode?: number;
  backLabel: string;
  embedUrl: string | null;
  sources: StreamSource[];
  streamsLoading: boolean;
  isSourceActive: (source: StreamSource) => boolean;
  onSelectSource: (source: StreamSource) => void;
  headerActions?: ReactNode;
  children?: ReactNode;
}

export default function StreamPlayerLayout({
  title,
  subtitle,
  tmdbId,
  mediaType = "movie",
  season,
  episode,
  backLabel,
  embedUrl,
  sources,
  streamsLoading,
  isSourceActive,
  onSelectSource,
  headerActions,
  children,
}: StreamPlayerLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [detectedStreams, setDetectedStreams] = useState<DetectedStream[]>([]);
  const [isIframeLoading, setIsIframeLoading] = useState(Boolean(embedUrl));
  const [adShield, setAdShield] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const watchEnabled = useAppConfigStore(
    (state) => state.config.features.watchPlayer,
  );
  const downloadsEnabled = useAppConfigStore(
    (state) => state.config.features.downloads,
  );

  useEffect(() => {
    setDetectedStreams([]);
    void window.pywebview?.api?.clear_detected_streams?.();

    if (embedUrl) {
      setIsIframeLoading(true);
    } else {
      setIsIframeLoading(false);
    }
  }, [embedUrl]);

  useEffect(() => {
    if (!embedUrl || !downloadsEnabled) return;
    const api = window.pywebview?.api;
    if (!api?.get_detected_streams) return;

    const poll = async () => {
      try {
        const list = await api.get_detected_streams!();
        if (Array.isArray(list)) {
          setDetectedStreams((prev) => {
            if (
              prev.length === list.length &&
              prev.every((item, i) => item.url === list[i]?.url)
            ) {
              return prev;
            }
            return list;
          });
        }
      } catch {
        // ignore polling errors
      }
    };

    void poll();
    const timer = window.setInterval(poll, 2000);
    return () => window.clearInterval(timer);
  }, [embedUrl, downloadsEnabled]);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const activeIndex = sources.findIndex((s) => isSourceActive(s));
  const activeSource = activeIndex >= 0 ? sources[activeIndex] : sources[0];
  const activeName =
    activeSource?.name ||
    (activeIndex >= 0 ? `Server ${activeIndex + 1}` : "Select Server");

  return (
    <div className="bg-black min-h-screen px-8 md:px-12 py-6 pb-12">
      <div className="w-full space-y-5">
        <div className="self-start">
          <BackButton label={backLabel} />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span
              className="w-1 h-10 rounded-full shadow-[0_0_12px_var(--accent-glow)] shrink-0"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <div className="min-w-0">
              <p
                className="text-[11px] font-bold tracking-[0.22em] uppercase"
                style={{ color: "var(--accent-color)" }}
              >
                Now playing
              </p>
              <h1 className="text-2xl md:text-4xl text-white leading-tight truncate mt-0.5">
                {title}
                {subtitle ? (
                  <span className="text-neutral-400 ml-2">{subtitle}</span>
                ) : null}
              </h1>
            </div>
          </div>

          {watchEnabled && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {headerActions}

              {downloadsEnabled && (
                <button
                  type="button"
                  onClick={() => setDownloadOpen(true)}
                  title={
                    detectedStreams.length > 0
                      ? `${detectedStreams.length} stream(s) ready to download`
                      : "Press Play on a server to capture stream for download"
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    detectedStreams.length > 0
                      ? "border-white/20 bg-white/10 text-white hover:bg-white/15"
                      : "border-white/10 bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <FaDownload
                    size={12}
                    style={
                      detectedStreams.length > 0
                        ? { color: "var(--accent-color)" }
                        : undefined
                    }
                  />
                  <span>Download</span>
                  {detectedStreams.length > 0 && (
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: "var(--accent-color)" }}
                    >
                      {detectedStreams.length}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setAdShield((prev) => !prev)}
                title={
                  adShield
                    ? "Popup & redirect blocker is ON (click to disable if a server won't play)"
                    : "Popup & redirect blocker is OFF"
                }
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  adShield
                    ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20"
                    : "border-white/10 bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <FaShieldHalved size={13} />
                <span>AdBlock {adShield ? "ON" : "OFF"}</span>
              </button>

              {/* Servers Dropdown Menu */}
              {streamsLoading ? (
                <StreamButtonSkeleton />
              ) : sources.length > 0 ? (
                <div ref={dropdownRef} className="relative z-30">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/12 cursor-pointer"
                  >
                    <AppImage
                      src={generateServerAvatar(activeName)}
                      alt={activeName}
                      width={22}
                      height={22}
                      className="rounded-md shrink-0"
                    />
                    <span className="max-w-[140px] truncate">{activeName}</span>
                    <HiOutlineChevronDown
                      size={13}
                      className={`text-neutral-400 transition-transform duration-200 ${
                        menuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-white/15 bg-neutral-950/95 p-2 shadow-2xl backdrop-blur-2xl">
                      <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                        Streaming Servers ({sources.length})
                      </p>
                      <div className="max-h-72 overflow-y-auto space-y-1 custom-scrollbar">
                        {sources.map((source, index) => {
                          const name = source.name || `Server ${index + 1}`;
                          const active = isSourceActive(source);
                          return (
                            <button
                              type="button"
                              key={source.id || `${name}-${index}`}
                              onClick={() => {
                                onSelectSource(source);
                                setMenuOpen(false);
                              }}
                              className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? "bg-white/12 text-white"
                                  : "text-neutral-300 hover:bg-white/8 hover:text-white"
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <AppImage
                                  src={generateServerAvatar(name)}
                                  alt={name}
                                  width={24}
                                  height={24}
                                  className="rounded-md shrink-0"
                                />
                                <span className="truncate">{name}</span>
                              </span>
                              {active && (
                                <FaCheck
                                  size={11}
                                  style={{ color: "var(--accent-color)" }}
                                  className="shrink-0"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-neutral-500">
                  No servers found
                </span>
              )}
            </div>
          )}
        </div>

        {!watchEnabled ? (
          <div className="w-full aspect-video rounded-2xl border border-white/10 bg-neutral-950 flex flex-col items-center justify-center text-center p-6">
            <div className="w-14 h-14 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center text-neutral-400 mb-3">
              <FaBan size={22} />
            </div>
            <p className="text-base font-semibold text-white">
              Player Currently Disabled
            </p>
            <p className="text-xs text-neutral-400 mt-1 max-w-md">
              Streaming playback is temporarily turned off in remote
              configuration.
            </p>
          </div>
        ) : (
          <>
            <div className="relative w-full aspect-video bg-neutral-950 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
              {embedUrl ? (
                <>
                  <iframe
                    key={`${embedUrl}-${adShield ? "shield" : "open"}`}
                    src={embedUrl}
                    className="w-full h-full"
                    allowFullScreen
                    referrerPolicy="no-referrer"
                    sandbox={
                      adShield
                        ? "allow-scripts allow-same-origin allow-forms allow-presentation allow-encrypted-media"
                        : undefined
                    }
                    onLoad={() => setIsIframeLoading(false)}
                    title={`Watch ${title}`}
                  />
                  {isIframeLoading && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/75 backdrop-blur-sm">
                      <span
                        className="h-9 w-9 rounded-full border-2 border-t-transparent animate-spin"
                        style={{
                          borderColor: "var(--accent-color)",
                          borderTopColor: "transparent",
                        }}
                      />
                      <p className="text-xs font-semibold tracking-wider uppercase text-neutral-200">
                        Connecting to {activeName}...
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-neutral-400 text-sm">
                  <p>
                    {streamsLoading
                      ? "Loading sources..."
                      : "No stream available."}
                  </p>
                </div>
              )}
            </div>

            {children}
          </>
        )}
      </div>

      {downloadsEnabled && (
        <StreamDownloadModal
          isOpen={downloadOpen}
          title={subtitle ? `${title} - ${subtitle}` : title}
          tmdbId={tmdbId}
          mediaType={mediaType}
          season={season}
          episode={episode}
          streams={detectedStreams}
          onClose={() => setDownloadOpen(false)}
        />
      )}
    </div>
  );
}
