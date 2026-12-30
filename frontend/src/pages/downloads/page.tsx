import { Navigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaDownload,
  FaFolderOpen,
  FaPause,
  FaPlay,
  FaSpinner,
  FaTimes,
  FaTrash,
} from "react-icons/fa";
import { useAppConfigStore } from "@/store/useAppConfigStore";
import {
  formatBytes,
  formatSpeed,
  useDownloadStore,
} from "@/store/useDownloadStore";

export default function DownloadsPage() {
  const downloadsEnabled = useAppConfigStore(
    (state) => state.config.features.downloads,
  );
  const jobs = useDownloadStore((state) => state.jobs);
  const pauseDownload = useDownloadStore((state) => state.pauseDownload);
  const resumeDownload = useDownloadStore((state) => state.resumeDownload);
  const cancelDownload = useDownloadStore((state) => state.cancelDownload);
  const removeDownload = useDownloadStore((state) => state.removeDownload);
  const clearFinished = useDownloadStore((state) => state.clearFinished);

  const activeCount = jobs.filter(
    (j) =>
      j.status === "starting" ||
      j.status === "downloading" ||
      j.status === "merging",
  ).length;
  const completedCount = jobs.filter((j) => j.status === "completed").length;
  const hasFinished = jobs.some(
    (j) =>
      j.status === "completed" ||
      j.status === "error" ||
      j.status === "cancelled",
  );

  if (!downloadsEnabled) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="relative min-h-full w-full bg-black text-white px-8 md:px-12 pt-11 pb-12">
      <div
        className="pointer-events-none fixed top-0 left-1/3 h-72 w-72 rounded-full blur-[150px] opacity-15"
        style={{ backgroundColor: "var(--accent-color)" }}
      />

      <div className="relative z-10 space-y-6">
        {/* Header */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <span
              className="h-9 w-1 shrink-0 rounded-full shadow-[0_0_12px_var(--accent-glow)]"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
              <FaDownload size={17} style={{ color: "var(--accent-color)" }} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-wider uppercase text-white leading-none">
                Download Manager
              </h1>
              <p
                className="mt-1 text-xs sm:text-[13px] text-neutral-400"
                style={{ fontFamily: "var(--font-roboto), sans-serif" }}
              >
                {activeCount} active • {completedCount} completed • {jobs.length}{" "}
                total
              </p>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-2.5 lg:pr-20"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            {hasFinished && (
              <button
                type="button"
                onClick={() => void clearFinished()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/10 px-3.5 py-2 text-xs font-semibold text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                <FaTrash size={11} />
                <span>Clear Finished</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                void window.pywebview?.api?.open_downloads_folder?.()
              }
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 14px var(--accent-glow)",
              }}
            >
              <FaFolderOpen size={12} />
              <span>Open Downloads Folder</span>
            </button>
          </div>
        </header>

        {/* Queue List */}
        <section
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 backdrop-blur-xl"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          {jobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-16 text-center text-neutral-500">
              <FaDownload className="mb-3 text-3xl opacity-45" />
              <p className="text-sm font-medium text-neutral-300">
                No downloads in queue
              </p>
              <p className="mt-1 max-w-sm text-xs text-neutral-500">
                Open any movie or episode, press Play, and click Download to add
                it here. Downloads continue in the background while you browse.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.map((job) => {
                const isBusy =
                  job.status === "starting" ||
                  job.status === "downloading" ||
                  job.status === "merging";
                const speed = formatSpeed(job.speed_bps);

                return (
                  <div
                    key={job.job_id}
                    className="rounded-2xl border border-white/10 bg-black/45 p-4 transition-colors hover:border-white/20"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          {job.status === "completed" ? (
                            <FaCheckCircle
                              className="shrink-0 text-emerald-400"
                              size={14}
                            />
                          ) : isBusy ? (
                            <FaSpinner
                              className="shrink-0 animate-spin"
                              size={13}
                              style={{ color: "var(--accent-color)" }}
                            />
                          ) : null}
                          <h2 className="truncate text-sm sm:text-base font-semibold text-white">
                            {job.title}
                          </h2>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400">
                          <span className="capitalize font-medium text-neutral-300">
                            {job.status === "merging"
                              ? "Finalizing video"
                              : job.status}
                          </span>
                          <span>•</span>
                          <span>
                            {formatBytes(job.bytes_downloaded)}
                            {job.bytes_total
                              ? ` / ~${formatBytes(job.bytes_total)}`
                              : ""}
                          </span>
                          {isBusy && speed && (
                            <>
                              <span>•</span>
                              <span
                                className="font-mono font-semibold"
                                style={{ color: "var(--accent-color)" }}
                              >
                                {speed}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-xs font-bold text-neutral-200 mr-1">
                          {job.progress}%
                        </span>

                        {isBusy ? (
                          <div className="flex items-center gap-1.5">
                            {job.status !== "merging" && (
                              <button
                                type="button"
                                onClick={() => void pauseDownload(job.job_id)}
                                title="Pause download"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 transition-colors cursor-pointer"
                              >
                                <FaPause size={10} />
                                <span>Pause</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void cancelDownload(job.job_id)}
                              title="Cancel download"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/35 bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/25 transition-colors cursor-pointer"
                            >
                              <FaTimes size={11} />
                              <span>Cancel</span>
                            </button>
                          </div>
                        ) : (
                          <>
                            {(job.status === "paused" ||
                              job.status === "error") && (
                              <button
                                type="button"
                                onClick={() => void resumeDownload(job.job_id)}
                                title="Resume download"
                                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                                style={{
                                  backgroundColor: "var(--accent-color)",
                                }}
                              >
                                <FaPlay size={10} />
                                <span>Resume</span>
                              </button>
                            )}
                            {job.status === "completed" && (
                              <button
                                type="button"
                                onClick={() =>
                                  void window.pywebview?.api?.open_downloads_folder?.()
                                }
                                title="Open folder"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                              >
                                <FaFolderOpen size={11} />
                                <span>Folder</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void removeDownload(job.job_id)}
                              title="Remove from queue"
                              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-neutral-400 hover:border-red-500/50 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                            >
                              <FaTrash size={11} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${job.progress}%`,
                          backgroundColor:
                            job.status === "error"
                              ? "#ef4444"
                              : job.status === "paused"
                                ? "#f59e0b"
                                : job.status === "completed"
                                  ? "#10b981"
                                  : "var(--accent-color)",
                        }}
                      />
                    </div>

                    {job.status === "error" && job.error && (
                      <p className="mt-2 text-xs text-red-400">{job.error}</p>
                    )}

                    {job.status === "completed" && job.file_path && (
                      <p className="mt-2 truncate font-mono text-[11px] text-neutral-500">
                        {job.file_path}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
