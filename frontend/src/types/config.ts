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
  downloads: boolean;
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
