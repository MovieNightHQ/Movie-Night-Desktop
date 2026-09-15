# 🎬 Movie Night Desktop

A cinema-inspired, native Windows desktop application for discovering movies, TV series, actor filmographies, playlists, and AI-powered recommendations.

Built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and packaged into a standalone native Windows executable using **Python 3.10+**, **PyWebView**, and **PyInstaller**.

---

## ✨ Features

- 🔍 **Quick Search Command Palette (`Ctrl + K`)**: Instant search overlay across movies, TV shows, and actors with search history.
- 🎨 **Custom Accent Themes**: Toggle between 5 accent color schemes (Red, Blue, Emerald, Amber, Purple) with persistent storage.
- 🤖 **Night Guide AI**: Intelligent AI recommendation assistant powered by Google Gemini AI.
- ⌨️ **Global Keyboard Hotkeys**: Navigate fast using `Shift+H` (Home), `Shift+E` (Explore), `Shift+P` (Playlists), `Shift+A` (About), `F11` (Fullscreen), and `?` (Shortcuts Guide).
- 💀 **Page Skeleton Loaders**: Layout-matched loading skeletons replacing modal spinners for smooth page transitions.
- 🔒 **Persistent Session Auth**: Automatic port binding preserving Supabase user authentication across app restarts.
- 🛠️ **System Maintenance Mode**: Live Supabase `app_config` maintenance check with force-stop screen and custom messaging.
- 📦 **Single-File `.exe` Packaging**: PyInstaller single-file bundle + optional Inno Setup 6 Windows Installer (`.exe` setup).

---

## 🛠️ Tech Stack

### **Frontend & Web Core**
- **Framework**: [Next.js 16](https://nextjs.org/) (Static HTML Export `output: 'export'`)
- **UI Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with `@theme inline` dynamic custom properties
- **Icons**: React Icons (`fa`, `md`)
- **State Management**: Zustand & React Hooks

### **Desktop Shell & Distribution**
- **Container Host**: Python 3.10+ with [PyWebView](https://pywebview.flowrl.com/) (Edge Chromium Engine)
- **Executable Bundler**: PyInstaller (`--onefile` standalone `.exe`)
- **Setup Compiler**: Inno Setup 6 (`setup_installer.iss`)

### **Backend & APIs**
- **Movie & TV Data**: [The Movie Database (TMDB) API](https://www.themoviedb.org/)
- **Database & Auth**: [Supabase](https://supabase.com/)
- **AI Recommendation Engine**: Google Gemini AI

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18.0.0 or higher) & `npm`
- **Python** (v3.10 or higher) with `pip`
- **Inno Setup 6** *(Optional, required only if compiling `.exe` setup installer)*

---

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/Movie-night-Desktop.git
   cd Movie-night-Desktop
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Install Python desktop requirements**:
   ```bash
   pip install -r compile_to_exe/requirements.txt
   ```

4. **Environment Setup**:
   Copy `.env.example` to `.env.local` and configure your credentials:
   ```bash
   cp .env.example .env.local
   ```

---

## 💻 Development Workflow

To run the Next.js web application locally in your browser:
```bash
npm run dev
```

To run the desktop shell with live Python webview:
```bash
cd compile_to_exe
python main.py
```

---

## 📦 Building the Windows Executable (.exe)

### Option 1: Complete Automated Build (Recommended)
Run the root batch script:
```cmd
build_all.bat
```
This script automatically performs:
1. `npm run build` (Next.js static export to `out/`)
2. Syncs `out/` to `compile_to_exe/out/`
3. Runs PyInstaller in `--onefile` mode generating `compile_to_exe/dist/MovieNight.exe`
4. Prompts to optionally compile the Inno Setup installer (`MovieNight_Desktop_Setup_v0.1.0.exe`)

---

### Option 2: Python Build Script
Or run `build_exe.py` directly inside `compile_to_exe`:
```cmd
cd compile_to_exe
python build_exe.py --onefile --inno
```

---

## ⌨️ Keyboard Hotkeys Reference

| Shortcut | Description |
| :--- | :--- |
| <kbd>Ctrl</kbd> + <kbd>K</kbd> | Open Quick Search Command Palette |
| <kbd>Shift</kbd> + <kbd>H</kbd> | Navigate to **Home** Page |
| <kbd>Shift</kbd> + <kbd>E</kbd> | Navigate to **Explore** Catalog |
| <kbd>Shift</kbd> + <kbd>P</kbd> | Navigate to **Playlists & Bookmarks** |
| <kbd>Shift</kbd> + <kbd>A</kbd> | Navigate to **About** Page |
| <kbd>?</kbd> | Toggle Keyboard Shortcuts Modal Guide |
| <kbd>F11</kbd> | Toggle Native Desktop Fullscreen Mode |
| <kbd>F5</kbd> / <kbd>Ctrl</kbd> + <kbd>R</kbd> | Refresh Desktop View |
| <kbd>Alt</kbd> + <kbd>←</kbd> / <kbd>→</kbd> | History Back / Forward |

---

## 📁 Repository Structure & Upload Guidelines

### **Files to Include in Git (`git add`)**:
- `app/`, `components/`, `lib/`, `store/`, `styles/`, `constant/`, `public/` (Source Code)
- `compile_to_exe/main.py`, `compile_to_exe/build_exe.py`, `compile_to_exe/requirements.txt`, `compile_to_exe/build_exe.bat`, `compile_to_exe/setup_installer.iss` (Desktop Build Scripts)
- `build_all.bat` (Root Pipeline Script)
- `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`
- `README.md`, `.env.example`, `.gitignore`

### **Files Excluded by `.gitignore` (DO NOT UPLOAD)**:
- `node_modules/` (Dependencies)
- `.next/`, `out/`, `compile_to_exe/out/` (Build Artifacts)
- `dist/`, `build/`, `compile_to_exe/dist/`, `compile_to_exe/build/` (Output `.exe` & installers)
- `.env*` local secret environment files
- `*.log`, `compile_to_exe/last_port.txt`

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
