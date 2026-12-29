import { useEffect } from "react";
import { useDownloadStore } from "@/store/useDownloadStore";

export function useDownloadPoller() {
  const jobs = useDownloadStore((state) => state.jobs);
  const syncJobs = useDownloadStore((state) => state.syncJobs);

  const hasActive = jobs.some(
    (j) =>
      j.status === "starting" ||
      j.status === "downloading" ||
      j.status === "merging",
  );

  useEffect(() => {
    void syncJobs();
  }, [syncJobs]);

  useEffect(() => {
    if (!hasActive) return;
    const timer = window.setInterval(() => {
      void syncJobs();
    }, 800);
    return () => window.clearInterval(timer);
  }, [hasActive, syncJobs]);
}
