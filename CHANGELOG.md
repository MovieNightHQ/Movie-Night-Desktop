# Changelog

All notable changes to **Movie Night Desktop** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-30

### Added
- **Frameless React Window Controls:** Custom `DesktopTopbar` with Minimize, Restore / Fullscreen, Window Drag, Multi-Monitor Display Switch, and Exit without native Windows titlebars.
- **Offline Mode Guard:** Real-time connectivity probe (`useOnlineStatus`) with blocking `OfflineScreen` overlay and automatic query refresh upon reconnect.
- **Remote Feature Gating:** `features.downloads` flag in Remote Config (defaults to `false`).
- **Stream Player & Optional Download Manager:** Multi-provider streaming (`stream_providers`), WebView2 AdShield popup blocker, HLS/MP4 downloader with `curl_cffi` TLS impersonation, and OpenSubtitles search (Arabic & English).
- **NightGuide AI:** Dual-mode AI recommendations (MovieNight AI Edge Function & Custom Gemini API Key) with persistent personal prompt preferences.
- **Automated Testing:** Added `pytest` suite (`tests/test_hls_downloader.py`) and `Vitest` suite (`frontend/src/lib/__tests__/utils.test.ts`).
- **Cinematic Installer & Documentation:** Added HiDPI `wizard_banner.bmp` / `wizard_small.bmp` for Inno Setup 6 and comprehensive `docs/` guides.

### Changed
- Migrated frontend from Next.js to **React 19 + Vite 8 + TypeScript + Tailwind CSS v4** with route-level code splitting and manual vendor chunking.
- Replaced direct `@supabase/supabase-js` usage with the internal `@movienighthq/supabase` SDK and `@movienighthq/tmdb` (`imageUrl`).
- Unified toast notifications via `showToast` and raised container `z-index`.
- Reduced standalone `MovieNight.exe` size from ~249 MB to **~26 MB** by excluding unused GUI/scientific backends in PyInstaller.

### Fixed
- Reliable scroll-to-top reset across route transitions.
- Hide `Watch now` button for unreleased titles or entries missing runtime metadata.
- Resolve numeric genre IDs to human-readable category titles using `GENRE_MAP`.
- Guard `decodeId` against malformed Hashids route parameters.
