import { useEffect } from "react";
import { useAppConfigStore } from "@/store/useAppConfigStore";
import { useDownloadStore } from "@/store/useDownloadStore";

export function useDownloadPoller() {
  const downloadsEnabled = useAppConfigStore(
    (state) => state.config.features.downloads,
  );
  const jobs = useDownloadStore((state) => state.jobs);
  const syncJobs = useDownloadStore((state) => state.syncJobs);

  const hasActive =
    downloadsEnabled &&
    jobs.some(
      (j) =>
        j.status === "starting" ||
        j.status === "downloading" ||
        j.status === "merging",
    );

  useEffect(() => {
    if (!downloadsEnabled) return;
    void syncJobs();
  }, [downloadsEnabled, syncJobs]);

  useEffect(() => {
    if (!downloadsEnabled || !hasActive) return;
    const timer = window.setInterval(() => {
      void syncJobs();
    }, 800);
    return () => window.clearInterval(timer);
  }, [downloadsEnabled, hasActive, syncJobs]);
}
