import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AccentTheme = "red" | "blue" | "emerald" | "amber" | "purple";

interface PreferencesState {
  region: string | null;
  sidebarCollapsed: boolean;
  accentTheme: AccentTheme;
  setRegion: (region: string) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setAccentTheme: (theme: AccentTheme) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      region: null,
      sidebarCollapsed: false,
      accentTheme: "red",
      setRegion: (region) => {
        set({ region });
        if (typeof window !== "undefined") {
          document.cookie = `region=${region}; path=/; max-age=31536000`;
        }
      },
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setAccentTheme: (accentTheme) => {
        set({ accentTheme });
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-theme", accentTheme);
        }
      },
    }),
    {
      name: "movie-night-preferences",
    },
  ),
);
