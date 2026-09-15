"use client";
import { useEffect, useState, useCallback } from "react";
import { Bebas_Neue, Roboto_Slab } from "next/font/google";
import { SkeletonTheme } from "react-loading-skeleton";
import "@/styles/globals.css";
import ToastProvider from "@/components/models/ToastProvider";
import DesktopSidebar from "@/components/ui/DesktopSidebar";
import SplashScreen from "@/components/ui/SplashScreen";
import QuickSearchModal from "@/components/ui/QuickSearchModal";
import KeyboardShortcutsModal from "@/components/ui/KeyboardShortcutsModal";
import MaintenanceScreen from "@/components/ui/MaintenanceScreen";
import AppConfig, { MaintenanceStatus } from "@/lib/services/configManager";
import { useGlobalHotkeys } from "@/lib/useGlobalHotkeys";
import { usePreferencesStore } from "@/store/usePreferencesStore";

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
});

const robotoSlab = Roboto_Slab({
  subsets: ["latin"],
  variable: "--font-roboto",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [maintenance, setMaintenance] = useState<MaintenanceStatus>({
    isMaintenance: false,
    message: "",
  });

  const accentTheme = usePreferencesStore((state) => state.accentTheme);

  // Check Supabase maintenance mode
  const checkMaintenance = useCallback(async () => {
    const status = await AppConfig();
    if (status) {
      setMaintenance(status);
    }
  }, []);

  useEffect(() => {
    checkMaintenance();
  }, [checkMaintenance]);

  // Sync theme attribute on mount and theme state change
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", accentTheme);
      document.body.setAttribute("data-theme", accentTheme);
    }
  }, [accentTheme]);

  useGlobalHotkeys({
    onOpenQuickSearch: () => setQuickSearchOpen(true),
    onOpenShortcuts: () => setShortcutsOpen(true),
  });

  return (
    <html lang="en" data-theme={accentTheme}>
      <head>
        <link rel="preconnect" href="https://api.themoviedb.org" />
        <link rel="preconnect" href="https://image.tmdb.org" />
        <link rel="dns-prefetch" href="https://api.themoviedb.org" />
        <link rel="dns-prefetch" href="https://image.tmdb.org" />
      </head>
      <body
        className={`${bebasNeue.variable} ${robotoSlab.variable} antialiased bg-black text-white selection:bg-red-600 selection:text-white flex min-h-screen overflow-x-hidden`}
      >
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
                  {children}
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
      </body>
    </html>
  );
}
