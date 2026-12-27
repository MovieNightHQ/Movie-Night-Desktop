export const CURRENT_APP_VERSION = "0.1.0";

const DEFAULT_CONFIG_URL =
  "https://movienight-remote-config.pages.dev/desktop.json";

export interface MaintenanceConfig {
  forceStop: boolean;
  message: string;
}

export interface VersionConfig {
  min: string;
  latest: string;
  forceUpdate: boolean;
  downloadUrl: string;
  releaseNotes: string;
}

export interface AnnouncementConfig {
  enabled: boolean;
  id: string;
  type: "info" | "warning" | "success" | "error";
  title: string;
  message: string;
  actionLabel: string;
  actionUrl: string;
}

export interface FeaturesConfig {
  nightGuide: boolean;
  watchPlayer: boolean;
  auth: boolean;
  playlists: boolean;
  bookmarks: boolean;
  [key: string]: boolean;
}

export interface ShareTemplatesConfig {
  movie: string;
  tv: string;
  actor: string;
  playlist: string;
}

export interface LinksConfig {
  website: string;
  github: string;
  support: string;
}

export interface DesktopRemoteConfig {
  platform: string;
  updatedAt: string;
  maintenance: MaintenanceConfig;
  version: VersionConfig;
  announcement: AnnouncementConfig;
  features: FeaturesConfig;
  share: ShareTemplatesConfig;
  links: LinksConfig;
}

export interface MaintenanceStatus {
  isMaintenance: boolean;
  message: string;
}

export const DEFAULT_APP_CONFIG: DesktopRemoteConfig = {
  platform: "desktop",
  updatedAt: "",
  maintenance: {
    forceStop: false,
    message:
      "Movie Night Desktop is currently under maintenance. We are updating our servers for a better experience. Please check back soon!",
  },
  version: {
    min: CURRENT_APP_VERSION,
    latest: CURRENT_APP_VERSION,
    forceUpdate: false,
    downloadUrl: "https://github.com/MovieNightHQ/Movie-Night-Desktop/releases/latest",
    releaseNotes: "",
  },
  announcement: {
    enabled: false,
    id: "",
    type: "info",
    title: "",
    message: "",
    actionLabel: "",
    actionUrl: "",
  },
  features: {
    nightGuide: true,
    watchPlayer: true,
    auth: true,
    playlists: true,
    bookmarks: true,
  },
  share: {
    movie:
      '🎬 Ready for movie night?\n\n"{title}" is waiting for you 🍿\n\n👉 Watch now: {url}',
    tv: '📺 Binge-watch time!\n\n"{title}" is waiting for you 🍿\n\n👉 Watch now: {url}',
    actor: "⭐ Check out {name} on Movie Night!\n\n👉 Explore filmography: {url}",
    playlist:
      '🎞️ Check out this playlist: "{title}" on Movie Night!\n\n👉 Open playlist: {url}',
  },
  links: {
    website: "https://mymovienight.vercel.app",
    github: "https://github.com/MovieNightHQ",
    support: "https://discord.gg/",
  },
};

function mergeConfig(
  raw: Partial<DesktopRemoteConfig> | null | undefined,
): DesktopRemoteConfig {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_APP_CONFIG;
  }

  return {
    platform: raw.platform ?? DEFAULT_APP_CONFIG.platform,
    updatedAt: raw.updatedAt ?? DEFAULT_APP_CONFIG.updatedAt,
    maintenance: {
      ...DEFAULT_APP_CONFIG.maintenance,
      ...(raw.maintenance ?? {}),
    },
    version: {
      ...DEFAULT_APP_CONFIG.version,
      ...(raw.version ?? {}),
    },
    announcement: {
      ...DEFAULT_APP_CONFIG.announcement,
      ...(raw.announcement ?? {}),
    },
    features: {
      ...DEFAULT_APP_CONFIG.features,
      ...(raw.features ?? {}),
    },
    share: {
      ...DEFAULT_APP_CONFIG.share,
      ...(raw.share ?? {}),
    },
    links: {
      ...DEFAULT_APP_CONFIG.links,
      ...(raw.links ?? {}),
    },
  };
}

/** Compare two semver strings (`a` vs `b`). Returns -1, 0, or 1. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);

  for (let i = 0; i < len; i += 1) {
    const na = pa[i] ?? 0;
    const nb = pb[i] ?? 0;
    if (na < nb) return -1;
    if (na > nb) return 1;
  }
  return 0;
}

export function isUpdateRequired(versionConfig: VersionConfig): boolean {
  if (compareVersions(CURRENT_APP_VERSION, versionConfig.min) < 0) {
    return true;
  }
  return (
    versionConfig.forceUpdate &&
    compareVersions(CURRENT_APP_VERSION, versionConfig.latest) < 0
  );
}

export function isUpdateAvailable(versionConfig: VersionConfig): boolean {
  return compareVersions(CURRENT_APP_VERSION, versionConfig.latest) < 0;
}

export function buildShareUrl(websiteBaseUrl: string, path: string): string {
  const base = (websiteBaseUrl || DEFAULT_APP_CONFIG.links.website).replace(
    /\/+$/,
    "",
  );
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export function formatShareText(
  template: string,
  params: { title?: string; name?: string; url: string },
): string {
  return template
    .replaceAll("{title}", params.title ?? "")
    .replaceAll("{name}", params.name ?? params.title ?? "")
    .replaceAll("{url}", params.url);
}

export async function fetchRemoteAppConfig(): Promise<DesktopRemoteConfig> {
  const url =
    (import.meta.env.VITE_APP_CONFIG_URL as string | undefined)?.trim() ||
    DEFAULT_CONFIG_URL;

  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} while fetching ${url}`);
    }

    const data = (await response.json()) as Partial<DesktopRemoteConfig>;
    return mergeConfig(data);
  } catch (error) {
    console.error("Failed to fetch remote app config:", error);
    return DEFAULT_APP_CONFIG;
  }
}

export default async function AppConfig(): Promise<MaintenanceStatus> {
  const config = await fetchRemoteAppConfig();
  return {
    isMaintenance: Boolean(config.maintenance.forceStop),
    message: config.maintenance.message,
  };
}
