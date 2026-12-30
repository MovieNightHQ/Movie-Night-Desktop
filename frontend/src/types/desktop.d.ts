export type FindInPageOptions = {
  forward?: boolean
  findNext?: boolean
}

export type FindResult = {
  requestId: number
  matches: number
  activeMatchOrdinal: number
}

export type DesktopApi = {
  platform: string
  minimize: () => void
  maximize: () => void
  close: () => void
  isMaximized: () => Promise<boolean>
  onMaximizedChange: (callback: (maximized: boolean) => void) => () => void
  openExternal: (url: string) => void
  findInPage: (text: string, options?: FindInPageOptions) => Promise<void>
  stopFind: () => void
  onFindResult: (callback: (result: FindResult) => void) => () => void
  onFindRequested: (callback: () => void) => () => void
}

export type DetectedStream = {
  url: string
  referer: string
  user_agent: string
  cookie?: string
  origin?: string
  content_type: string
}

export type StreamVariant = {
  label: string
  resolution?: string
  bandwidth?: number
  url: string
}

export type DownloadJobStatus = {
  job_id: string
  title: string
  status:
    | "starting"
    | "downloading"
    | "paused"
    | "merging"
    | "completed"
    | "cancelled"
    | "error"
  progress: number
  downloaded: number
  total: number
  bytes_downloaded?: number
  bytes_total?: number
  speed_bps?: number
  created_at?: number
  file_path: string
  error: string
}

export type OpenSubtitleItem = {
  id: string
  lang: "ar" | "en"
  lang_label: string
  name: string
  url: string
}

export type PyWebViewApi = {
  minimize?: () => Promise<void> | void
  close_window?: () => Promise<void> | void
  toggle_fullscreen?: () => Promise<{ fullscreen: boolean } | void> | void
  get_window_state?: () => Promise<{ fullscreen: boolean; screens: number }>
  move_to_next_screen?: () => Promise<{
    moved: boolean
    screenIndex: number
    totalScreens: number
  }>
  start_drag?: () => Promise<void> | void
  open_external?: (url: string) => Promise<void> | void
  app_info?: () => Promise<{ name: string; version: string; mode: string }>
  get_detected_streams?: () => Promise<DetectedStream[]>
  clear_detected_streams?: () => Promise<void>
  get_stream_variants?: (
    url: string,
    referer?: string,
    userAgent?: string,
    cookie?: string,
    origin?: string,
  ) => Promise<{ type: string; variants: StreamVariant[]; error?: string }>
  start_stream_download?: (
    url: string,
    title: string,
    referer?: string,
    userAgent?: string,
    cookie?: string,
    origin?: string,
  ) => Promise<{ job_id?: string; error?: string }>
  get_download_status?: (jobId: string) => Promise<DownloadJobStatus>
  list_downloads?: () => Promise<DownloadJobStatus[]>
  remove_download?: (jobId: string) => Promise<{ ok?: boolean }>
  pause_download?: (jobId: string) => Promise<{ ok?: boolean }>
  resume_download?: (jobId: string) => Promise<{ ok?: boolean; error?: string }>
  cancel_download?: (jobId: string) => Promise<{ ok?: boolean }>
  open_downloads_folder?: () => Promise<void> | void
  search_subtitles?: (
    imdbId: string,
    mediaType?: "movie" | "tv",
    season?: number | null,
    episode?: number | null,
  ) => Promise<{ subtitles: OpenSubtitleItem[]; error?: string }>
  download_subtitle?: (
    url: string,
    title: string,
    lang: "ar" | "en",
  ) => Promise<{ success?: boolean; file_path?: string; error?: string }>
}

declare global {
  interface Window {
    desktop?: DesktopApi
    pywebview?: {
      api?: PyWebViewApi
    }
  }
}

export {}
