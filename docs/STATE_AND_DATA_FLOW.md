# State Management & Data Flow

This document explains how data moves between the UI, Zustand stores, TanStack Query cache, external SDKs, and the Python desktop shell.

---

## 1. State Layers

### Persistent Client State (Zustand)

| Store | Purpose | Persistence |
| :--- | :--- | :--- |
| `useUserStore` | Current authenticated user (`id`, `name`, `email`, `avatar`) | Local storage |
| `usePreferencesStore` | Accent theme, image quality, sidebar collapsed state, search history | Local storage |
| `useChatStore` | NightGuide AI mode (`movienight` / `custom`), custom key, personal prompt, chat messages | Local storage |
| `useAppConfigStore` | Remote config snapshot (`maintenance`, `version`, `announcement`, `features`), `updateRequired` flag | Memory |
| `useDownloadStore` | Active/finished download jobs synced from Python `DownloadManager` | Memory (synced via poller) |

### Server & API Cache (TanStack Query)

- Configured in `frontend/src/App.tsx` with:
  - `retry: 1`
  - `refetchOnWindowFocus: false` (prevents redundant TMDB refetches when switching windows)
  - `QueryCache({ onError })` wired to `triggerConnectivityCheck()` so network drops immediately trigger the Offline Mode check.

---

## 2. Routing & ID Encoding

- All routes are lazy-loaded via `React.lazy()` + `<Suspense>` in `frontend/src/App.tsx`.
- On every route change (`pathname` / `search`), `Layout.tsx` resets scroll position to the top via `scrollMainToTop("auto")`.
- TMDB numeric IDs in URLs are obfuscated using `Hashids` (`encodeId` / `decodeId` in `frontend/src/lib/hash.ts`), with a `try/catch` guard returning `undefined` for malformed route params.

---

## 3. SDK Abstraction Layer

- **TMDB (`@movienighthq/tmdb`):**
  - Initialized in `frontend/src/lib/tmdbClient.ts` and provided via `<TMDBProvider>`.
  - Image URLs are generated via `imageUrl(path, size)` rather than hardcoded base URLs.
- **Supabase (`@movienighthq/supabase`):**
  - Initialized once in `frontend/src/lib/movienightSupabase.ts` using environment variables.
  - Domain services (`authService`, `bookmarkService`, `playlistService`, `sectionsService`, `watchServerService`, `nightGuideService`) delegate to the SDK modules (`auth`, `bookmarks`, `playlists`, `sections`, `watchServers`, `nightGuide`).

---

## 4. Download & Stream Lifecycle

```text
1. User opens Player (/movie/:id/player or /tv/:id/player/:s/:e)
2. WebView2 loads embed URL -> WebResourceResponseReceived inspects responses
3. Non-ad .m3u8 / .mp4 URLs + headers (Referer, UA, Cookie, Origin) are stored in DesktopApi
4. If features.downloads === true:
   - StreamPlayerLayout polls get_detected_streams() every 2s (reference-stable)
   - StreamDownloadModal calls get_stream_variants() -> inspect_m3u8() parses quality variants
   - User clicks Start Download -> DownloadManager spawns background ThreadPoolExecutor
   - useDownloadPoller syncs job progress every 800ms while active -> updates /downloads & sidebar badge
```

---

## 5. Security & Privacy Notes

- Never commit `.env` or real API keys (`VITE_SUPABASE_KEY`, `VITE_TMDB_API_KEY`, `VITE_GEMINI_API_KEY`) into Git.
- Stream cookies and headers captured by WebView2 remain strictly in Python memory for active download requests and are never logged to stdout or disk.
- Ad-host filtering runs both in the WebView2 UI layer (`NewWindowRequested`) and before recording external/stream URLs.
