<div align="center">

  <img src="frontend/public/favicon.png" alt="Movie Night Logo" width="100" height="100" />

  <h1>🎬 Movie Night Desktop</h1>

  <p><strong>The Cinema Experience, Reimagined for Windows.</strong></p>

  <p>A fast, native Windows desktop application for exploring movies, TV series, actor biographies, custom playlists, and AI recommendations. Built with <strong>React 19</strong>, <strong>Vite 8</strong>, <strong>TypeScript</strong>, <strong>Tailwind CSS v4</strong>, and packaged into a compact standalone <code>.exe</code> (~26 MB) with <strong>Python 3.10+</strong>, <strong>PyWebView (Edge WebView2)</strong>, and <strong>PyInstaller</strong>.</p>

  [![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
  [![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite)](https://vite.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
  [![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python)](https://python.org)
  [![Windows](https://img.shields.io/badge/Platform-Windows_10%2F11-0078D6?style=for-the-badge&logo=windows)](https://microsoft.com)
  [![Version](https://img.shields.io/badge/Version-0.2.0-dc2626?style=for-the-badge)](CHANGELOG.md)
  [![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)
  [![Discord](https://img.shields.io/badge/Discord-MovieNight_Community-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/rx79nZDU9)

  [Screenshots](#-screenshots) • [Ecosystem](#-movienighthq-ecosystem) • [Features](#-key-features) • [Architecture](#-technical-architecture) • [Quick Start](#-quick-start--setup) • [Build Guide](#-building-the-executable--installer) • [License](#-license)

</div>

---

## 📸 Screenshots

<div align="center">
  <img src="docs/screenshots/home.jpg" alt="Movie Night Desktop — Home" width="900" />
</div>

<br />

| Explore Catalog | Trending Category |
| :---: | :---: |
| <img src="docs/screenshots/explore.jpg" alt="Explore Catalog" width="430" /> | <img src="docs/screenshots/trending.jpg" alt="Trending Category" width="430" /> |

| Movie Details | TV Show Details |
| :---: | :---: |
| <img src="docs/screenshots/movie-details.jpg" alt="Movie Details" width="430" /> | <img src="docs/screenshots/tv-details.jpg" alt="TV Show Details" width="430" /> |

| Season & Episodes | Actor Filmography |
| :---: | :---: |
| <img src="docs/screenshots/season-details.jpg" alt="Season Details" width="430" /> | <img src="docs/screenshots/actor-details.jpg" alt="Actor Details" width="430" /> |

---

## 🌟 MovieNightHQ Ecosystem

**Movie Night Desktop** is part of the **[MovieNightHQ](https://github.com/MovieNightHQ)** ecosystem:

| Project | Link | Description |
| :--- | :--- | :--- |
| 🌐 **Web App** | [Movie-Night](https://github.com/MovieNightHQ/Movie-Night) • [Live Demo](https://mymovienight.vercel.app/) | Browser-based cinema & discovery web application. |
| 📱 **Mobile App** | [Movie-Night-App](https://github.com/MovieNightHQ/Movie-Night-App) | Mobile application for iOS and Android. |
| 🖥️ **Desktop App** | [Movie-Night-Desktop](https://github.com/MovieNightHQ/Movie-Night-Desktop) *(This Repo)* | Native Windows desktop shell (`v0.2.0`) with AdShield & hotkeys. |
| 🎞️ **TMDB SDK** | [MovieNight-TMDB-SDK](https://github.com/MovieNightHQ/MovieNight-TMDB-SDK) • [npm](https://www.npmjs.com/package/@movienighthq/tmdb) | Typed TMDB API & image URL SDK (`@movienighthq/tmdb`). |

---

## ✨ Key Features

- **Native Frameless Desktop Shell:** Custom React window controls (`Minimize`, `Restore / Fullscreen`, `Drag`, `Multi-Monitor Display Switch`, and `Exit`) running on Edge WebView2 with persistent `AppData` storage.
- **Home & Discovery:** Hero spotlight carousel, lazy-loaded catalog sections (`IntersectionObserver`), category browsing, and multi-filter Explore page (genre, rating, year, language, region, sort order).
- **Quick Search (`Ctrl + K`):** Instant modal search across movies, TV series, and actors with local history and keyboard navigation.
- **Stream Player & AdShield:** Multi-provider streaming (`stream_providers`), server avatars, and native WebView2 popup/ad-host blocking (`attach_webview2_ad_shield`).
- **Optional Download Manager:** IDM-style download queue (`features.downloads` via Remote Config) with pause/resume/cancel, `curl_cffi` Chrome TLS impersonation, and OpenSubtitles search (Arabic & English).
- **NightGuide AI (`/nightguide`):** Supports both **MovieNight AI** (Supabase Edge Function) and **Custom Gemini API Key** mode (configured in-app) with persistent personal preferences.
- **Cloud Sync via `@movienighthq/supabase`:** Accounts, OTP verification, public avatar picker, bookmarks (`Watch Later`, `Watching`, `Completed`, `Dropped`), and public/unlisted/private playlists with share tokens.
- **System Guards & Personalization:** Live Remote Config (`Maintenance`, `Force Update`, `Announcements`, feature flags), real-time **Offline Mode** blocking overlay, 5 accent themes, and TMDB image quality preferences.

---

## 🏗️ Technical Architecture

```mermaid
graph TD
    A[React 19 + Vite 8 SPA] -->|Built to frontend/dist| B[Python PyWebView Shell]
    B -->|Local Loopback Server + Asset Cache| C[Edge WebView2 Engine]
    C -->|PyInstaller --onefile| D[dist/MovieNight.exe]
    D -->|Inno Setup 6| E[MovieNight_Desktop_Setup_v0.2.0.exe]

    A -->|@movienighthq/tmdb| F[TMDB API]
    A -->|@movienighthq/supabase| G[Supabase Auth, DB & Edge Functions]
    B -->|WebResourceResponseReceived| H[AdShield & Stream Sniffer]
```

### Documentation Guides
- [docs/FEATURES_AND_PAGES.md](docs/FEATURES_AND_PAGES.md) — Detailed walkthrough of all pages, modals, player, NightGuide AI, and desktop controls.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Shell architecture, `DesktopApi` bridge, caching, and WebView2 hooks.
- [docs/STATE_AND_DATA_FLOW.md](docs/STATE_AND_DATA_FLOW.md) — Zustand stores, TanStack Query cache, SDK layers, and stream/download lifecycle.
- [docs/REMOTE_CONFIG.md](docs/REMOTE_CONFIG.md) — Remote `desktop.json` schema and feature flags (`downloads`, `maintenance`, `version`, `announcement`).
- [docs/BUILD_AND_RELEASE.md](docs/BUILD_AND_RELEASE.md) — Packaging `.exe` & Inno Setup installer and running tests.

---

## 🚀 Quick Start & Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [Python](https://python.org/) 3.10+
- [Git](https://git-scm.com/)
- *(Optional)* [Inno Setup 6](https://jrsoftware.org/isdl.php) for compiling the Windows installer.

### 2. Install Dependencies

```bash
# Clone the repository
git clone https://github.com/MovieNightHQ/Movie-Night-Desktop.git
cd Movie-Night-Desktop

# Install Python desktop package + dev/build tools
pip install -e ".[build,dev]"

# Install Frontend dependencies
npm --prefix frontend install
```

### 3. Environment Setup

Copy `.env.example` to `.env` in the project root and fill in your credentials:

```bash
cp .env.example .env
```

Required variables in `.env` (see [.env.example](.env.example)):
- `VITE_SUPABASE_URL` & `VITE_SUPABASE_KEY` — Supabase project credentials for `@movienighthq/supabase`.
- `VITE_TMDB_API_KEY` — TMDB API key for `@movienighthq/tmdb`.
- `VITE_APP_CONFIG_URL` — Remote `desktop.json` configuration endpoint.
- `VITE_HASH_SALT` — Salt used by Hashids for URL ID encoding.

### 4. Run in Development Mode

```bash
# Starts Vite dev server + PyWebView desktop window
python -m movienight --dev
```

Or on Windows:

```cmd
scripts\dev.bat
```

---

## 🧪 Running Tests

```bash
# Python unit tests (pytest)
python -m pytest -v

# Frontend unit tests (Vitest)
npm --prefix frontend run test

# Frontend TypeScript & Vite production build
npm --prefix frontend run build
```

---

## 📦 Building the Executable & Installer

Run the interactive build script on Windows:

```cmd
scripts\build_all.bat
```

Or run the Python build pipeline directly:

```bash
# Standalone single-file .exe (~26 MB)
python scripts/build_exe.py --onefile

# Run tests first, then build .exe + Inno Setup installer
python scripts/build_exe.py --with-tests --onefile --inno
```

Outputs:
- Standalone executable: `dist/MovieNight.exe`
- Windows Installer: `dist/installer/MovieNight_Desktop_Setup_v0.2.0.exe`

---

## ⌨️ Keyboard Shortcuts

| Hotkey | Action |
| :--- | :--- |
| <kbd>Ctrl</kbd> + <kbd>K</kbd> | Open Quick Search palette |
| <kbd>Shift</kbd> + <kbd>H</kbd> | Go to **Home** |
| <kbd>Shift</kbd> + <kbd>E</kbd> | Go to **Explore** |
| <kbd>Shift</kbd> + <kbd>P</kbd> | Go to **Playlists** |
| <kbd>Shift</kbd> + <kbd>N</kbd> | Go to **NightGuide AI** |
| <kbd>Shift</kbd> + <kbd>A</kbd> | Go to **Dashboard / Account** |
| <kbd>Shift</kbd> + <kbd>I</kbd> | Go to **About** |
| <kbd>?</kbd> | Open Keyboard Shortcuts modal |

---

## 🤝 Contributing & Community

Developed with ❤️ by **[Abdo Omran](https://github.com/Abdo-omran2206)** & **[MovieNightHQ](https://github.com/MovieNightHQ)**.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before submitting a pull request.
- Join the **[MovieNight Community Discord](https://discord.gg/rx79nZDU9)** for support, movie discussions, and release updates.
- Review release notes in [CHANGELOG.md](CHANGELOG.md).
- Report security concerns privately via [SECURITY.md](SECURITY.md).

---

## 📄 License

Movie Night Desktop is open source under the [MIT License](LICENSE). You may use, copy, modify, distribute, sublicense, and sell the software, provided the copyright and permission notice are included with copies or substantial portions. The software is provided **“as is,” without warranty**, and the authors are not liable for claims or damages. See the [full license text](LICENSE).

This license applies to this repository; third-party libraries, APIs, movie data, artwork, and trademarks remain subject to their owners' terms. This product uses the TMDB API but is not endorsed or certified by TMDB.
