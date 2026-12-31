import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useTMDB } from "@movienighthq/tmdb/react";
import {
  FaClosedCaptioning,
  FaDownload,
  FaFilm,
  FaFolderOpen,
  FaListUl,
  FaSpinner,
  FaTimes,
} from "react-icons/fa";
import { routes } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import { useDownloadStore } from "@/store/useDownloadStore";
import type {
  DetectedStream,
  OpenSubtitleItem,
  StreamVariant,
} from "@/types/desktop";

interface StreamDownloadModalProps {
  isOpen: boolean;
  title: string;
  tmdbId?: string | number;
  mediaType?: "movie" | "tv";
  season?: number;
  episode?: number;
  streams: DetectedStream[];
  onClose: () => void;
}

async function fetchOpenSubtitlesDirect(
  imdbId: string,
  mediaType: "movie" | "tv",
  season?: number,
  episode?: number,
): Promise<OpenSubtitleItem[]> {
  const cleanImdb = imdbId.startsWith("tt") ? imdbId : `tt${imdbId}`;
  const url =
    mediaType === "tv"
      ? `https://opensubtitles-v3.strem.io/subtitles/series/${cleanImdb}:${season || 1}:${episode || 1}.json`
      : `https://opensubtitles-v3.strem.io/subtitles/movie/${cleanImdb}.json`;

  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`OpenSubtitles HTTP ${resp.status}`);
  const data = (await resp.json()) as {
    subtitles?: Array<{
      id?: string;
      lang?: string;
      url?: string;
      subtitleFileName?: string;
      movieReleaseName?: string;
    }>;
  };

  const seen = new Set<string>();
  const ar: OpenSubtitleItem[] = [];
  const en: OpenSubtitleItem[] = [];

  for (const sub of data.subtitles ?? []) {
    const lang = (sub.lang || "").toLowerCase();
    const dlUrl = sub.url || "";
    if (!dlUrl || seen.has(dlUrl)) continue;
    const isAr = lang === "ara" || lang === "ar";
    const isEn = lang === "eng" || lang === "en";
    if (!isAr && !isEn) continue;
    seen.add(dlUrl);

    const item: OpenSubtitleItem = {
      id: String(sub.id || dlUrl),
      lang: isAr ? "ar" : "en",
      lang_label: isAr ? "Arabic (AR)" : "English (EN)",
      name:
        sub.subtitleFileName ||
        sub.movieReleaseName ||
        `Subtitle (${isAr ? "AR" : "EN"})`,
      url: dlUrl,
    };
    if (isAr && ar.length < 25) ar.push(item);
    else if (isEn && en.length < 25) en.push(item);
    if (ar.length >= 25 && en.length >= 25) break;
  }

  return [...ar, ...en];
}

export default function StreamDownloadModal({
  isOpen,
  title,
  tmdbId,
  mediaType = "movie",
  season,
  episode,
  streams,
  onClose,
}: StreamDownloadModalProps) {
  const navigate = useNavigate();
  const tmdb = useTMDB();
  const startDownload = useDownloadStore((state) => state.startDownload);
  const activeCount = useDownloadStore(
    (state) =>
      state.jobs.filter(
        (j) =>
          j.status === "starting" ||
          j.status === "downloading" ||
          j.status === "merging",
      ).length,
  );

  const [activeTab, setActiveTab] = useState<"video" | "subtitles">("video");
  const [selectedStream, setSelectedStream] = useState<DetectedStream | null>(
    null,
  );
  const [variants, setVariants] = useState<StreamVariant[]>([]);
  const [selectedVariantUrl, setSelectedVariantUrl] = useState("");
  const [inspecting, setInspecting] = useState(false);
  const [starting, setStarting] = useState(false);

  const [subtitles, setSubtitles] = useState<OpenSubtitleItem[]>([]);
  const [subsLoading, setSubsLoading] = useState(false);
  const [subsError, setSubsError] = useState<string | null>(null);
  const [subLangFilter, setSubLangFilter] = useState<"all" | "ar" | "en">(
    "all",
  );
  const [downloadingSubId, setDownloadingSubId] = useState<string | null>(null);
  const loadedSubKeyRef = useRef<string>("");

  const [resolvedStreams, setResolvedStreams] = useState<
    Array<{ stream: DetectedStream; type: string; variants: StreamVariant[] }>
  >([]);
  const inspectCacheRef = useRef<
    Map<string, { stream: DetectedStream; type: string; variants: StreamVariant[] }>
  >(new Map());
  const streamsKey = useMemo(
    () => streams.map((s) => s.url).join("|"),
    [streams],
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || streams.length === 0) {
      if (!isOpen) return;
      setResolvedStreams([]);
      setSelectedStream(null);
      setVariants([]);
      setSelectedVariantUrl("");
      return;
    }

    let cancelled = false;
    const inspectAll = async () => {
      const api = window.pywebview?.api;
      const needsFetch = streams.some((s) => !inspectCacheRef.current.has(s.url));
      if (needsFetch) setInspecting(true);

      try {
        const inspected = await Promise.all(
          streams.map(async (s) => {
            const cached = inspectCacheRef.current.get(s.url);
            if (cached) return cached;

            if (!api?.get_stream_variants) {
              const entry = {
                stream: s,
                type: "media",
                variants: [{ label: "Default Stream", url: s.url }],
              };
              inspectCacheRef.current.set(s.url, entry);
              return entry;
            }
            try {
              const res = await api.get_stream_variants(
                s.url,
                s.referer,
                s.user_agent,
                s.cookie || "",
                s.origin || "",
              );
              const list =
                res?.variants && res.variants.length > 0
                  ? res.variants
                  : [{ label: "Default Stream", url: s.url }];
              const entry = {
                stream: s,
                type: res?.type || "media",
                variants: list,
              };
              inspectCacheRef.current.set(s.url, entry);
              return entry;
            } catch {
              return {
                stream: s,
                type: "media",
                variants: [{ label: "Default Stream", url: s.url }],
              };
            }
          }),
        );
        if (cancelled) return;

        // Deduplicate: drop any media stream whose URL is already a variant inside a master playlist
        const masterChildUrls = new Set<string>();
        for (const item of inspected) {
          if (item.type === "master") {
            for (const v of item.variants) masterChildUrls.add(v.url);
          }
        }

        const unique = inspected.filter(
          (item) =>
            item.type === "master" || !masterChildUrls.has(item.stream.url),
        );
        unique.sort((a, b) =>
          a.type === "master" && b.type !== "master"
            ? -1
            : b.type === "master" && a.type !== "master"
              ? 1
              : 0,
        );

        const finalStreams = unique.length > 0 ? unique : inspected;
        setResolvedStreams(finalStreams);

        setSelectedStream((prev) => {
          const stillExists =
            prev && finalStreams.some((item) => item.stream.url === prev.url);
          if (stillExists) return prev;
          const first = finalStreams[0];
          if (first) {
            setVariants(first.variants);
            setSelectedVariantUrl(first.variants[0]?.url || first.stream.url);
            return first.stream;
          }
          return null;
        });
      } finally {
        if (!cancelled) setInspecting(false);
      }
    };

    void inspectAll();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, streamsKey]);

  useEffect(() => {
    if (!isOpen || activeTab !== "subtitles" || !tmdbId) return;
    const subKey = `${mediaType}-${tmdbId}-${season ?? ""}-${episode ?? ""}`;
    if (loadedSubKeyRef.current === subKey) return;

    let cancelled = false;
    const loadSubtitles = async () => {
      setSubsLoading(true);
      setSubsError(null);
      try {
        const ext = await tmdb.request<{ imdb_id?: string | null }>({
          method: "GET",
          path: `/${mediaType}/${tmdbId}/external_ids`,
          access: "public",
        });
        if (cancelled) return;
        if (!ext?.imdb_id) {
          setSubsError("No IMDb ID found for this title on TMDB.");
          return;
        }

        const api = window.pywebview?.api;
        if (api?.search_subtitles) {
          const res = await api.search_subtitles(
            ext.imdb_id,
            mediaType,
            season ?? null,
            episode ?? null,
          );
          if (cancelled) return;
          if (res?.subtitles && res.subtitles.length > 0) {
            loadedSubKeyRef.current = subKey;
            setSubtitles(res.subtitles);
            return;
          }
        }

        const direct = await fetchOpenSubtitlesDirect(
          ext.imdb_id,
          mediaType,
          season,
          episode,
        );
        if (!cancelled) {
          loadedSubKeyRef.current = subKey;
          setSubtitles(direct);
        }
      } catch {
        if (!cancelled) {
          setSubsError("Could not fetch OpenSubtitles results.");
        }
      } finally {
        if (!cancelled) setSubsLoading(false);
      }
    };

    void loadSubtitles();
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeTab, tmdbId, mediaType, season, episode, tmdb]);

  const filteredSubtitles = useMemo(() => {
    if (subLangFilter === "all") return subtitles;
    return subtitles.filter((s) => s.lang === subLangFilter);
  }, [subtitles, subLangFilter]);

  if (!isOpen) return null;

  const handleStart = async () => {
    const targetUrl = selectedVariantUrl || selectedStream?.url;
    if (!targetUrl || starting) return;
    setStarting(true);
    try {
      const selectedQuality = variants.find((v) => v.url === targetUrl)?.label;
      const jobTitle = selectedQuality
        ? `${title} (${selectedQuality.split(" • ")[0]})`
        : title;
      const ok = await startDownload({
        url: targetUrl,
        title: jobTitle,
        referer: selectedStream?.referer || "",
        userAgent: selectedStream?.user_agent || "",
        cookie: selectedStream?.cookie || "",
        origin: selectedStream?.origin || "",
      });
      if (ok) {
        onClose();
      }
    } finally {
      setStarting(false);
    }
  };

  const handleDownloadSubtitle = async (sub: OpenSubtitleItem) => {
    if (downloadingSubId) return;
    setDownloadingSubId(sub.id);
    try {
      const api = window.pywebview?.api;
      if (api?.download_subtitle) {
        const res = await api.download_subtitle(sub.url, title, sub.lang);
        if (res?.success) {
          showToast.success(`Saved ${sub.lang_label} subtitle!`);
        } else {
          showToast.error(res?.error || "Failed to download subtitle.");
        }
        return;
      }
      window.open(sub.url, "_blank", "noopener,noreferrer");
    } catch {
      showToast.error("Failed to download subtitle.");
    } finally {
      setDownloadingSubId(null);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9995] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-150"
      style={{ fontFamily: "var(--font-roboto), sans-serif" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/95 shadow-2xl backdrop-blur-2xl"
      >
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-48 w-48 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: "var(--accent-color)" }}
        />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5"
              style={{ color: "var(--accent-color)" }}
            >
              <FaDownload size={14} />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white truncate">
                Download Center
              </h2>
              <p className="text-xs text-neutral-400 truncate">{title}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <FaTimes size={14} />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="relative z-10 px-6 pt-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-black/50 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("video")}
              className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "video"
                  ? "text-white shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
              style={
                activeTab === "video"
                  ? { backgroundColor: "var(--accent-color)" }
                  : undefined
              }
            >
              <FaFilm size={12} />
              <span>Video Stream</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("subtitles")}
              className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "subtitles"
                  ? "text-white shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
              style={
                activeTab === "subtitles"
                  ? { backgroundColor: "var(--accent-color)" }
                  : undefined
              }
            >
              <FaClosedCaptioning size={13} />
              <span>Subtitles (OpenSubtitles)</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="relative z-10 p-6 space-y-5">
          {activeTab === "video" ? (
            <>
              {streams.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center space-y-2">
                  <p className="text-sm font-medium text-neutral-200">
                    No video stream detected yet
                  </p>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Press Play on the server player first so Movie Night Desktop
                    can capture the video stream automatically.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                      Captured Streams ({resolvedStreams.length || streams.length})
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(resolvedStreams.length > 0
                        ? resolvedStreams
                        : streams.map((s) => ({
                            stream: s,
                            type: "media",
                            variants: [{ label: "Default Stream", url: s.url }],
                          }))
                      ).map((entry, idx) => {
                        const active = selectedStream?.url === entry.stream.url;
                        return (
                          <button
                            key={entry.stream.url}
                            type="button"
                            onClick={() => {
                              setSelectedStream(entry.stream);
                              setVariants(entry.variants);
                              setSelectedVariantUrl(
                                entry.variants[0]?.url || entry.stream.url,
                              );
                            }}
                            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? "border-white/25 bg-white/10 text-white"
                                : "border-white/10 bg-white/[0.03] text-neutral-400 hover:bg-white/[0.06] hover:text-white"
                            }`}
                          >
                            <span>Video Source #{idx + 1}</span>
                            <span
                              className="rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase"
                              style={{
                                backgroundColor: "var(--accent-glow)",
                                color: "var(--accent-color)",
                              }}
                            >
                              {entry.type === "master"
                                ? "HD Master"
                                : entry.stream.content_type || "HLS"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                      Quality
                    </label>
                    {inspecting ? (
                      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-neutral-400">
                        <FaSpinner className="animate-spin" size={12} />
                        <span>Reading stream qualities...</span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {variants.map((v) => {
                          const active = selectedVariantUrl === v.url;
                          return (
                            <button
                              key={v.url}
                              type="button"
                              onClick={() => setSelectedVariantUrl(v.url)}
                              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? "text-white"
                                  : "border-white/10 bg-white/[0.04] text-neutral-300 hover:bg-white/10"
                              }`}
                              style={
                                active
                                  ? {
                                      backgroundColor: "var(--accent-color)",
                                      borderColor: "var(--accent-color)",
                                    }
                                  : undefined
                              }
                            >
                              {v.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1">
                  {(
                    [
                      { id: "all", label: "All (AR & EN)" },
                      { id: "ar", label: "Arabic" },
                      { id: "en", label: "English" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSubLangFilter(opt.id)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        subLangFilter === opt.id
                          ? "bg-white/15 text-white"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-neutral-400">
                  {filteredSubtitles.length} available
                </span>
              </div>

              {subsLoading ? (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] py-10 text-xs text-neutral-400">
                  <FaSpinner className="animate-spin" size={14} />
                  <span>Searching OpenSubtitles for {title}...</span>
                </div>
              ) : subsError ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center text-xs text-neutral-400">
                  {subsError}
                </div>
              ) : filteredSubtitles.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center text-xs text-neutral-400">
                  No Arabic or English subtitles found on OpenSubtitles.
                </div>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto pr-1 custom-scrollbar">
                  {filteredSubtitles.map((sub) => {
                    const isDl = downloadingSubId === sub.id;
                    return (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 hover:border-white/20 transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase"
                            style={{
                              backgroundColor: "var(--accent-glow)",
                              color: "var(--accent-color)",
                            }}
                          >
                            {sub.lang === "ar" ? "AR" : "EN"}
                          </span>
                          <span className="text-xs font-medium text-white truncate">
                            {sub.name}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={Boolean(downloadingSubId)}
                          onClick={() => void handleDownloadSubtitle(sub)}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/15 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {isDl ? (
                            <FaSpinner className="animate-spin" size={11} />
                          ) : (
                            <FaDownload size={10} />
                          )}
                          <span>{isDl ? "Saving" : "SRT"}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between gap-2.5 border-t border-white/10 bg-black/30 px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void window.pywebview?.api?.open_downloads_folder?.()
              }
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <FaFolderOpen size={12} />
              <span>Folder</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(routes.downloads());
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <FaListUl size={11} />
              <span>Queue{activeCount > 0 ? ` (${activeCount})` : ""}</span>
            </button>
          </div>

          {activeTab === "video" && (
            <button
              type="button"
              disabled={streams.length === 0 || inspecting || starting}
              onClick={() => void handleStart()}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-45 cursor-pointer"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 14px var(--accent-glow)",
              }}
            >
              <FaDownload size={11} />
              <span>{starting ? "Adding..." : "Start Download"}</span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
