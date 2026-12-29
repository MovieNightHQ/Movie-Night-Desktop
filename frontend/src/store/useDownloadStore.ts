import { create } from "zustand";
import { showToast } from "@/lib/toast";
import type { DownloadJobStatus } from "@/types/desktop";

interface DownloadState {
  jobs: DownloadJobStatus[];
  notifiedIds: Record<string, true>;
  syncJobs: () => Promise<void>;
  startDownload: (params: {
    url: string;
    title: string;
    referer?: string;
    userAgent?: string;
    cookie?: string;
    origin?: string;
  }) => Promise<boolean>;
  cancelDownload: (jobId: string) => Promise<void>;
  pauseDownload: (jobId: string) => Promise<void>;
  resumeDownload: (jobId: string) => Promise<void>;
  removeDownload: (jobId: string) => Promise<void>;
  clearFinished: () => Promise<void>;
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "0 MB";
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function formatSpeed(bps?: number): string {
  if (!bps || bps <= 0) return "";
  const mbps = bps / (1024 * 1024);
  if (mbps >= 1) return `${mbps.toFixed(1)} MB/s`;
  const kbps = bps / 1024;
  return `${Math.round(kbps)} KB/s`;
}

export const useDownloadStore = create<DownloadState>((set, get) => ({
  jobs: [],
  notifiedIds: {},

  syncJobs: async () => {
    const api = window.pywebview?.api;
    if (!api?.list_downloads) return;
    try {
      const list = await api.list_downloads();
      if (!Array.isArray(list)) return;

      const notified = { ...get().notifiedIds };
      for (const job of list) {
        if (notified[job.job_id]) continue;
        if (job.status === "completed") {
          notified[job.job_id] = true;
          showToast.success(`Downloaded: ${job.title}`);
        } else if (job.status === "error") {
          notified[job.job_id] = true;
          showToast.error(job.error || `Failed: ${job.title}`);
        }
      }
      set({ jobs: list, notifiedIds: notified });
    } catch {
      // ignore polling failures
    }
  },

  startDownload: async ({
    url,
    title,
    referer = "",
    userAgent = "",
    cookie = "",
    origin = "",
  }) => {
    const api = window.pywebview?.api;
    if (!api?.start_stream_download) {
      showToast.error("Download requires the Movie Night Desktop shell.");
      return false;
    }

    try {
      const res = await api.start_stream_download(
        url,
        title,
        referer,
        userAgent,
        cookie,
        origin,
      );
      if (res?.error || !res?.job_id) {
        showToast.error(res?.error || "Could not start download.");
        return false;
      }

      const optimisticJob: DownloadJobStatus = {
        job_id: res.job_id,
        title,
        status: "starting",
        progress: 0,
        downloaded: 0,
        total: 0,
        bytes_downloaded: 0,
        bytes_total: 0,
        speed_bps: 0,
        file_path: "",
        error: "",
      };

      set((state) => ({
        jobs: [optimisticJob, ...state.jobs],
      }));
      void get().syncJobs();
      showToast.info(`Added "${title}" to Downloads queue`);
      return true;
    } catch {
      showToast.error("Failed to start stream download.");
      return false;
    }
  },

  cancelDownload: async (jobId) => {
    await window.pywebview?.api?.cancel_download?.(jobId);
    void get().syncJobs();
  },

  pauseDownload: async (jobId) => {
    await window.pywebview?.api?.pause_download?.(jobId);
    void get().syncJobs();
  },

  resumeDownload: async (jobId) => {
    const res = await window.pywebview?.api?.resume_download?.(jobId);
    if (res?.error) {
      showToast.error(res.error);
    }
    void get().syncJobs();
  },

  removeDownload: async (jobId) => {
    await window.pywebview?.api?.remove_download?.(jobId);
    set((state) => ({
      jobs: state.jobs.filter((j) => j.job_id !== jobId),
    }));
  },

  clearFinished: async () => {
    const finished = get().jobs.filter(
      (j) =>
        j.status === "completed" ||
        j.status === "error" ||
        j.status === "cancelled",
    );
    await Promise.all(
      finished.map((j) => window.pywebview?.api?.remove_download?.(j.job_id)),
    );
    set((state) => ({
      jobs: state.jobs.filter(
        (j) =>
          j.status === "starting" ||
          j.status === "downloading" ||
          j.status === "merging",
      ),
    }));
  },
}));
