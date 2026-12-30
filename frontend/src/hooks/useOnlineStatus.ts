import { useCallback, useEffect, useRef, useState } from "react";

const CONNECTIVITY_PROBE_URL = "https://clients3.google.com/generate_204";
const PROBE_TIMEOUT_MS = 3500;
const ONLINE_HEARTBEAT_MS = 5000;
const OFFLINE_RETRY_MS = 3000;
const NETWORK_CHECK_EVENT = "movienight:network-check";

export function triggerConnectivityCheck() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(NETWORK_CHECK_EVENT));
  }
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );
  const inFlightRef = useRef<Promise<boolean> | null>(null);

  const checkConnection = useCallback(async (): Promise<boolean> => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOnline(false);
      return false;
    }

    if (inFlightRef.current) {
      return inFlightRef.current;
    }

    const run = (async () => {
      const controller = new AbortController();
      const timer = window.setTimeout(
        () => controller.abort(),
        PROBE_TIMEOUT_MS,
      );

      try {
        await fetch(CONNECTIVITY_PROBE_URL, {
          method: "HEAD",
          mode: "no-cors",
          cache: "no-store",
          signal: controller.signal,
        });
        setIsOnline(true);
        return true;
      } catch {
        setIsOnline(false);
        return false;
      } finally {
        window.clearTimeout(timer);
        inFlightRef.current = null;
      }
    })();

    inFlightRef.current = run;
    return run;
  }, []);

  useEffect(() => {
    void checkConnection();

    const handleOnline = () => {
      void checkConnection();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    const handleFocus = () => {
      void checkConnection();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkConnection();
      }
    };
    const handleNetworkCheck = () => {
      void checkConnection();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener(NETWORK_CHECK_EVENT, handleNetworkCheck);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener(NETWORK_CHECK_EVENT, handleNetworkCheck);
    };
  }, [checkConnection]);

  useEffect(() => {
    const intervalMs = isOnline ? ONLINE_HEARTBEAT_MS : OFFLINE_RETRY_MS;
    const timer = window.setInterval(() => {
      void checkConnection();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isOnline, checkConnection]);

  return { isOnline, checkConnection };
}
