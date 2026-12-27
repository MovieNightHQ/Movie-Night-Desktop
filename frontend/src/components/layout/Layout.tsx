import { useState } from "react";
import { Outlet } from "react-router-dom";
import { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import ToastProvider from "@/components/ui/ToastProvider";
import DesktopSidebar from "@/components/ui/DesktopSidebar";
import KeyboardShortcutsModal from "@/components/ui/KeyboardShortcutsModal";
import MaintenanceScreen from "@/components/ui/MaintenanceScreen";
import QuickSearchModal from "@/components/ui/QuickSearchModal";
import SplashScreen from "@/components/ui/SplashScreen";
import { useAccentThemeSync } from "@/hooks/useAccentThemeSync";
import { useMaintenanceStatus } from "@/hooks/useMaintenanceStatus";
import { useGlobalHotkeys } from "@/hooks/useGlobalHotkeys";

export default function Layout() {
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const { maintenance, checkMaintenance } = useMaintenanceStatus();
  useAccentThemeSync();
  useGlobalHotkeys({
    onOpenQuickSearch: () => setQuickSearchOpen(true),
    onOpenShortcuts: () => setShortcutsOpen(true),
  });

  return (
    <>
      <SplashScreen />
      {maintenance.isMaintenance ? (
        <MaintenanceScreen
          message={maintenance.message}
          onRetry={checkMaintenance}
        />
      ) : (
        <SkeletonTheme baseColor="#1a1a1a" highlightColor="#333">
          <div className="h-screen w-full max-w-full overflow-hidden flex flex-col bg-black text-white">
            <div className="flex flex-1 min-h-0 min-w-0 overflow-hidden">
              <DesktopSidebar
                onOpenQuickSearch={() => setQuickSearchOpen(true)}
                onOpenShortcuts={() => setShortcutsOpen(true)}
              />
              <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-black">
                <Outlet />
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
