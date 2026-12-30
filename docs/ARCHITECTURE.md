# Movie Night Desktop — Architecture

## Overview

Movie Night Desktop combines a **React 19 + Vite 8** Single-Page Application with a lightweight **Python (`pywebview`)** Windows shell powered by **Edge WebView2**.

```text
Movie-night-Desktop/
├── frontend/                   # React 19 + TypeScript + Tailwind CSS v4 SPA
│   ├── src/
│   │   ├── components/         # UI, cards, modals, player, layout
│   │   ├── constants/          # Organized domain constants (tmdb, navigation, bookmarks, about)
│   │   ├── hooks/              # Data fetching, online status, download poller, hotkeys
│   │   ├── lib/                # SDK clients, category config, hashids, toast, scroll
│   │   ├── pages/              # Lazy-loaded route pages
│   │   ├── services/           # Thin wrappers over @movienighthq/supabase & remote config
│   │   ├── store/              # Zustand stores (user, preferences, chat, downloads, config)
│   │   └── types/              # Domain TypeScript types & desktop.d.ts bridge
│   └── vite.config.ts          # Manual vendor chunk splitting
├── src/movienight/             # Python desktop shell
│   ├── main.py                 # WebView2 host, HTTP SPA server, DesktopApi, AdShield, sniffer
│   ├── hls_downloader.py       # Resumable HLS/MP4 downloader (curl_cffi) + OpenSubtitles
│   ├── config.py               # Paths, window sizing, APP_VERSION
│   └── dev_server.py           # Vite dev server launcher for --dev mode
├── packaging/                  # PyInstaller spec, Inno Setup script, icons & BMP banners
├── scripts/                    # dev.bat, build_exe.py, build_all.bat
└── tests/                      # Python pytest unit tests
```

---

## Python ↔ React Bridge (`DesktopApi`)

`src/movienight/main.py` exposes `DesktopApi` to `window.pywebview.api`:

- **Window Controls:**
  - `get_window_state()` — returns `{ fullscreen, screens }` using WinForms `Screen.AllScreens`.
  - `toggle_fullscreen()` — switches between borderless fullscreen and centered windowed mode (`FormBorderStyle.None`).
  - `move_to_next_screen()` — moves the window across connected displays.
  - `start_drag()` — triggers native Windows drag (`WM_NCLBUTTONDOWN`) from the React topbar.
  - `minimize()` / `close_window()` — minimizes or closes the window.
- **Stream Sniffer & Download Manager:**
  - `attach_webview2_stream_sniffer()` listens to `CoreWebView2.WebResourceResponseReceived` on the UI thread, capturing `.m3u8` and `.mp4` URLs along with `Referer`, `User-Agent`, `Cookie`, and `Origin`.
  - `DownloadManager` (`src/movienight/hls_downloader.py`) downloads segments using thread-local `curl_cffi.Session(impersonate="chrome")`, persists partial segments in `Downloads/MovieNight/.tmp_<job_id>/` for Pause/Resume, and merges via `ffmpeg` if available.
- **AdShield (`attach_webview2_ad_shield`):**
  - Blocks popups (`NewWindowRequested`) and known ad domains (`AD_HOST_PATTERNS`) at the WebView2 layer, even inside embedded iframes.

---

## Production Local Server & Caching

In production mode, `start_local_server()` binds `ThreadedHTTPServer` to `127.0.0.1:<port>` (persisting the port in `%APPDATA%\MovieNightDesktop\last_port.txt` so origin-bound `localStorage` and Supabase sessions remain intact across launches).

- Requests under `/assets/` receive `Cache-Control: public, max-age=31536000, immutable`.
- `index.html` and clean SPA fallback routes receive `Cache-Control: no-cache`.

---

## External SDKs

- **`@movienighthq/tmdb`:** Typed TMDB API client and `imageUrl(path, size)` helper.
- **`@movienighthq/supabase`:** Reusable SDK (`MovieNightHQ/MovieNight-supabase-SDK`) encapsulating Supabase Auth, Bookmarks, Playlists, Home Sections, Watch Servers (`stream_providers`), and NightGuide Edge Function calls.
