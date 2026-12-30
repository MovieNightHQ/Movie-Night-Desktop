import { Suspense, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import ToastProvider from "@/components/ui/ToastProvider";
import AnnouncementBanner from "@/components/ui/AnnouncementBanner";
import DesktopSidebar from "@/components/ui/DesktopSidebar";
import DesktopTopbar from "@/components/ui/DesktopTopbar";
import ForceUpdateScreen from "@/components/ui/ForceUpdateScreen";
import KeyboardShortcutsModal from "@/components/ui/KeyboardShortcutsModal";
import MaintenanceScreen from "@/components/ui/MaintenanceScreen";
import OfflineScreen from "@/components/ui/OfflineScreen";
import QuickSearchModal from "@/components/ui/QuickSearchModal";
import SplashScreen from "@/components/ui/SplashScreen";
import { useAccentThemeSync } from "@/hooks/useAccentThemeSync";
import { useDownloadPoller } from "@/hooks/useDownloadPoller";
import { useMaintenanceStatus } from "@/hooks/useMaintenanceStatus";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useGlobalHotkeys } from "@/hooks/useGlobalHotkeys";
import { useAppConfigStore } from "@/store/useAppConfigStore";
import { scrollMainToTop } from "@/lib/scroll";

export default function Layout() {
  const { pathname, search } = useLocation();
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => {
    scrollMainToTop("auto");
  }, [pathname, search]);

  const queryClient = useQueryClient();
  const { isOnline, checkConnection } = useOnlineStatus();
  const wasOfflineRef = useRef(false);
  const { maintenance, checkMaintenance, config } = useMaintenanceStatus();

  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
      return;
    }
    if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      void checkMaintenance();
      void queryClient.invalidateQueries();
    }
  }, [isOnline, checkMaintenance, queryClient]);
  const updateRequired = useAppConfigStore((state) => state.updateRequired);
  useAccentThemeSync();
  useDownloadPoller();
  useGlobalHotkeys({
    onOpenQuickSearch: () => setQuickSearchOpen(true),
    onOpenShortcuts: () => setShortcutsOpen(true),
  });

  return (
    <>
      <SplashScreen />
      {!isOnline && <OfflineScreen onRetry={checkConnection} />}
      {maintenance.isMaintenance ? (
        <MaintenanceScreen
          message={maintenance.message}
          onRetry={checkMaintenance}
        />
      ) : updateRequired ? (
        <ForceUpdateScreen
          version={config.version}
          onRetry={checkMaintenance}
        />
      ) : (
        <SkeletonTheme baseColor="#1a1a1a" highlightColor="#333">
          <div className="relative h-screen w-full max-w-full overflow-hidden flex flex-col bg-black text-white">
            <DesktopTopbar />
            <div className="flex flex-1 min-h-0 min-w-0 overflow-hidden">
              <DesktopSidebar
                onOpenQuickSearch={() => setQuickSearchOpen(true)}
                onOpenShortcuts={() => setShortcutsOpen(true)}
              />
              <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-black">
                <AnnouncementBanner />
                <Suspense
                  fallback={
                    <div className="flex h-full min-h-[60vh] w-full items-center justify-center">
                      <div
                        className="h-9 w-9 animate-spin rounded-full border-2 border-white/15"
                        style={{ borderTopColor: "var(--accent-color)" }}
                      />
                    </div>
                  }
                >
                  <Outlet />
                </Suspense>
              </main>
            </div>
          </div>
          <ToastProvider />
          <QuickSearchModal
            isOpen={quickSearchOpen}
            onClose={() => setQuickSearchOpen(false)}
          />
          <KeyboardShortcutsModal
            isOpen={shortcutsOpen}
            onClose={() => setShortcutsOpen(false)}
          />
        </SkeletonTheme>
      )}
    </>
  );
}
