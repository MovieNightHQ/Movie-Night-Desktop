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

export type PyWebViewApi = {
  minimize?: () => Promise<void> | void
  close_window?: () => Promise<void> | void
  toggle_fullscreen?: () => Promise<void> | void
  open_external?: (url: string) => Promise<void> | void
  app_info?: () => Promise<{ name: string; version: string; mode: string }>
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
