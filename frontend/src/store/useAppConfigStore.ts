import { create } from "zustand";
import {
  DEFAULT_APP_CONFIG,
  type DesktopRemoteConfig,
  fetchRemoteAppConfig,
  isUpdateAvailable,
  isUpdateRequired,
} from "@/services/configService";

const DISMISSED_ANNOUNCEMENTS_KEY = "movienight_dismissed_announcements";

function loadDismissedAnnouncements(): string[] {
  try {
    const raw = localStorage.getItem(DISMISSED_ANNOUNCEMENTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

interface AppConfigState {
  config: DesktopRemoteConfig;
  isLoading: boolean;
  isLoaded: boolean;
  updateRequired: boolean;
  updateAvailable: boolean;
  dismissedAnnouncementIds: string[];
  fetchConfig: () => Promise<DesktopRemoteConfig>;
  dismissAnnouncement: (id: string) => void;
  isAnnouncementVisible: () => boolean;
}

export const useAppConfigStore = create<AppConfigState>((set, get) => ({
  config: DEFAULT_APP_CONFIG,
  isLoading: false,
  isLoaded: false,
  updateRequired: false,
  updateAvailable: false,
  dismissedAnnouncementIds: loadDismissedAnnouncements(),

  fetchConfig: async () => {
    set({ isLoading: true });
    try {
      const config = await fetchRemoteAppConfig();
      set({
        config,
        isLoading: false,
        isLoaded: true,
        updateRequired: isUpdateRequired(config.version),
        updateAvailable: isUpdateAvailable(config.version),
      });
      return config;
    } catch {
      set({ isLoading: false, isLoaded: true });
      return get().config;
    }
  },

  dismissAnnouncement: (id: string) => {
    if (!id) return;
    const current = get().dismissedAnnouncementIds;
    if (current.includes(id)) return;
    const next = [...current, id];
    try {
      localStorage.setItem(DISMISSED_ANNOUNCEMENTS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
    set({ dismissedAnnouncementIds: next });
  },

  isAnnouncementVisible: () => {
    const { config, dismissedAnnouncementIds } = get();
    const { enabled, id } = config.announcement;
    return Boolean(enabled && id && !dismissedAnnouncementIds.includes(id));
  },
}));
