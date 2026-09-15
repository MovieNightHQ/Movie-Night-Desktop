<div align="center">

  <img src="public/favicon.png" alt="Movie Night Logo" width="100" height="100" />

  # 🎬 Movie Night Desktop

  **The Cinema Experience, Reimagined for Windows.**

  A fast, native Windows desktop application for exploring movies, TV series, actor biographies, custom playlists, and AI recommendations. Built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and packaged into a standalone `.exe` with **Python 3.10+**, **PyWebView**, and **PyInstaller**.

  [![Next.js](https://img.shields.io/badge/Next.js-16.0-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
  [![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python)](https://python.org)
  [![Windows](https://img.shields.io/badge/Platform-Windows_10%2F11-0078D6?style=for-the-badge&logo=windows)](https://microsoft.com)
  [![License](https://img.shields.io/badge/License-MIT-red?style=for-the-badge)](LICENSE)

  [Features](#-key-features) • [Ecosystem](#-movie-night-ecosystem) • [Deep Dive](#-deep-dive-into-features--modules) • [Setup](#-quick-start--setup) • [Build Guide](#-building-the-exe-executable) • [Hotkeys](#-keyboard-shortcuts)

</div>

---

<div align="center">
  <img src="public/install_page_background.png" alt="Movie Night Desktop Preview" width="900" style="border-radius: 12px; box-shadow: 0 20px 40px rgba(0,0,0,0.8);" />
</div>

---

## 🌟 Movie Night Ecosystem

Movie Night Desktop is part of the **Movie Night Ecosystem**, designed to provide a unified cinema browsing experience across platforms:

| Platform | Repository Link | Description |
| :--- | :--- | :--- |
| 🌐 **Web App** | [Movie-Night Website](https://github.com/Abdo-omran2206/Movie-Night) | Web version accessible from any web browser. |
| 📱 **Mobile App** | [Movie-Night-App Mobile](https://github.com/Abdo-omran2206/Movie-Night-App) | Cross-platform mobile app for iOS and Android. |
| 🖥️ **Desktop App** | **Movie-Night-Desktop** *(This Repo)* | Standalone native Windows app with keyboard hotkeys & single `.exe` bundle. |

---

## ✨ Key Features

### 🔍 **Quick Search Command Palette (`Ctrl + K`)**
- Search across thousands of movies, TV shows, and actors instantly from anywhere in the app.
- Features search history saved locally, poster thumbnails, and quick keyboard navigation.

### 🎨 **Dynamic Accent Themes**
- Personalize your cinema UI with 5 vibrant color accents: **Red**, **Blue**, **Emerald**, **Amber**, or **Purple**.
- Built with Tailwind CSS v4 `@theme inline` mapping for real-time CSS variable transitions.

### 🤖 **Night Guide AI Assistant**
- Powered by **Google Gemini AI**.
- Get personalized watch suggestions matching your current mood, genre choices, or custom prompts.

### ⌨️ **Global Desktop Keyboard Hotkeys**
- `Shift+H` (Home), `Shift+E` (Explore), `Shift+P` (Playlists), `Shift+A` (About), `F11` (Fullscreen), and `?` (Shortcuts Guide).

### 💀 **Page Layout Skeleton Loaders**
- Instant layout-matched skeleton UI for movie pages, actor details, search results, and category grids.

### 🔒 **Persistent Session Authentication**
- Automatically preserves the local web server port across app launches in `AppData`, preventing session invalidation in Supabase auth.

### 🛠️ **Live Maintenance Guard**
- Automatically queries Supabase `app_config` table for real-time `force_stop` maintenance locks with custom message overlays.

---

## 📖 Deep Dive into Features & Modules

### 🎬 **1. Home & Hero Showcase**
- **Trending Swiper Carousel**: Displays high-res backdrop trailers, release dates, TMDB ratings, and quick actions.
- **Categorized Sections**: Browse Now Playing, Top Rated, Airing Today, Upcoming Releases, and Popular TV Shows.

### 🔍 **2. Intelligent Discovery & Explore Page**
- **Smart Filtering**: Filter catalog items by genre, rating thresholds, release year, language, and popularity.
- **Grid Layout**: Responsive movie card grid with hover glow effects, bookmark toggles, and rating indicators.

### 🤖 **3. Night Guide AI Assistant (`/nightguide`)**
- **Interactive Chat Interface**: Chat with Night Guide AI to find recommendations based on complex prompts like *"Give me sci-fi movies similar to Interstellar with high ratings"*.
- **Structured Recommendations**: Formats output with clickable poster cards, genres, and synopsis.

### 📚 **4. Custom Playlists & Bookmarks**
- **Cloud Sync via Supabase**: Save movies and TV series to private or shareable custom playlists.
- **Shared Playlist Views**: Generate shareable links for friends to view your collection.

### 🎭 **5. Actor & Crew Filmographies**
- Explore actor biographies, birthplaces, awards, and complete filmographies with direct links to their works.

### ⚙️ **6. Native Windows Shell Architecture**
- **Port Preservation**: Saves a persistent port in `%APPDATA%\MovieNightDesktop\last_port.txt` to keep origin-based `localStorage` logged in.
- **Custom Clean URL Server**: Python `http.server` handles Next.js static exports (`output: 'export'`) with route fallback matching.

---

## 🏗️ Technical Architecture

```mermaid
graph TD
    A[Next.js 16 Web App] -->|Static Export 'out/'| B[PyWebView Shell]
    B -->|Local HTTP Host| C[Windows WebView2 Engine]
    C -->|PyInstaller --onefile| D[MovieNight.exe Standalone]
    D -->|Inno Setup 6| E[Windows Setup Installer .exe]
    
    A -->|Live Metadata| F[TMDB API]
    A -->|Auth & Playlists| G[Supabase Database]
    A -->|Night Guide AI| H[Google Gemini AI]
```

### 🛠️ Tech Stack Matrix

- **Frontend Framework**: Next.js 16 (App Router + `output: 'export'`)
- **UI Engine**: React 19 + Tailwind CSS v4
- **Desktop Host**: Python 3.10+ & PyWebView (Edge Chromium)
- **Bundler & Installer**: PyInstaller (`--onefile`) & Inno Setup 6
- **Database & Auth**: Supabase Cloud
- **AI Recommendation Engine**: Google Gemini API

---

## 🚀 Quick Start & Setup

### 1️⃣ Prerequisites
Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [Python 3.10+](https://python.org/)
- [Git](https://git-scm.com/)

### 2️⃣ Installation

Clone the repository and install Node & Python dependencies:

```bash
# Clone the repository
git clone https://github.com/Abdo-omran2206/Movie-night-Desktop.git
cd Movie-night-Desktop

# Install Next.js dependencies
npm install

# Install Python desktop shell dependencies
pip install -r compile_to_exe/requirements.txt
```

### 3️⃣ Environment Setup

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_KEY=your-supabase-anon-key
```

### 4️⃣ Running Development Server

To launch the Next.js development web server:
```bash
npm run dev
```

To run the desktop application window directly via Python:
```bash
cd compile_to_exe
python main.py
```

---

## 📦 Building the Single-File Executable (.exe)

We provide an automated, one-click build script (`build_all.bat`) that handles compiling Next.js, syncing assets, bundling PyInstaller, and optional Inno Setup installer creation.

### Automated Build Command:
Simply double-click `build_all.bat` or run:
```cmd
build_all.bat
```

> [!TIP]
> The finished single-file executable will be generated at `compile_to_exe\dist\MovieNight.exe`.

---

## ⌨️ Keyboard Shortcuts

| Hotkey | Action |
| :--- | :--- |
| <kbd>Ctrl</kbd> + <kbd>K</kbd> | Toggle Quick Search Command Palette |
| <kbd>Shift</kbd> + <kbd>H</kbd> | Go to **Home Page** |
| <kbd>Shift</kbd> + <kbd>E</kbd> | Go to **Explore Catalog** |
| <kbd>Shift</kbd> + <kbd>P</kbd> | Go to **Playlists & Bookmarks** |
| <kbd>Shift</kbd> + <kbd>A</kbd> | Go to **About Page** |
| <kbd>?</kbd> | Toggle Keyboard Hotkeys Cheat Sheet |
| <kbd>F11</kbd> | Toggle Native Desktop Fullscreen |
| <kbd>F5</kbd> / <kbd>Ctrl</kbd> + <kbd>R</kbd> | Refresh Desktop View |

---

## 👤 Author

Developed with ❤️ by **[Abdo Omran](https://github.com/Abdo-omran2206)**

- **GitHub**: [@Abdo-omran2206](https://github.com/Abdo-omran2206)
- **Web Project**: [Movie-Night](https://github.com/Abdo-omran2206/Movie-Night)
- **Mobile Project**: [Movie-Night-App](https://github.com/Abdo-omran2206/Movie-Night-App)

---

## 📄 License

This project is licensed under the [MIT License](LICENSE) — see the LICENSE file for details.
