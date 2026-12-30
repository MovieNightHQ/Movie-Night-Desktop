# Features & Pages Guide

This guide walks through every user-facing page, modal, and desktop capability in **Movie Night Desktop**.

---

## 1. Navigation & Desktop Shell

- **Frameless Window (`DesktopTopbar`):**
  - Custom floating pill bar in React providing **Minimize**, **Restore / Fullscreen**, **Move to Next Display** (shown automatically when multiple monitors are connected), **Drag Handle** (in windowed mode), and **Exit**.
  - Keeps native Windows titlebars hidden (`FormBorderStyle.None`) in both fullscreen and windowed modes.
- **Collapsible Sidebar (`DesktopSidebar`):**
  - Quick Search trigger (`Ctrl + K`), primary navigation (`Home`, `Explore`, `Playlist`, `NightGuide AI`, `Downloads`, `About`), and TMDB category feeds (`Trending`, `Popular`, `Top Rated`, `Upcoming`, `Now Playing`).
  - **Bottom Tray Controls (`DesktopTrayControls`):**
    - **Accent Themes:** 5 live themes (`Cinema Red`, `Cyberpunk Blue`, `Emerald Neon`, `Gold Cinema`, `Vaporwave Purple`) synced to `--accent-color` and `--accent-glow`.
    - **Image Quality:** `High (HD)`, `Balanced`, or `Data Saver` — scales TMDB image sizes dynamically across cards and detail views.
    - **Keyboard Shortcuts Modal (`?`):** Full reference of navigation and search hotkeys.
    - **Account Avatar / Login Link:** Shows user avatar or initials and links to `/dashboard` or `/account/login`.

---

## 2. Home (`/`)

- **Hero Spotlight Carousel:** Displays trending featured titles with high-resolution backdrops, ratings, genres, release year, overview, and quick navigation.
- **Lazy Section Rows (`HomeSection`):**
  - Loads the first two sections eagerly and defers the remaining catalog rows until they approach the viewport (`IntersectionObserver` with `350px` root margin), keeping startup fast and network traffic minimal.
  - Supports horizontal drag-to-scroll and arrow pagination.

---

## 3. Discovery, Categories & Search

- **Explore (`/explore`):**
  - Filterable catalog supporting **Media Type** (`Movie` / `TV`), **Genre**, **Sort By** (`Popularity`, `Release Date`, `Vote Average`, `Vote Count`), **Release Year**, **Minimum Rating**, **Language**, and **Region**.
  - Active filter chips allow instant one-click removal.
- **Category (`/category/:cat`):**
  - Handles standard feeds (`popular`, `top_rated`, `now_playing`, `upcoming`, `trending`, `airing_today`, `on_the_air`) and numeric genre IDs (resolved to readable genre titles like `Action Movies` or `Sci-Fi & Fantasy TV Shows`).
- **Quick Search (`Ctrl + K`) & Search Page (`/search`):**
  - Instant multi-search across movies, TV shows, and actors with keyboard navigation (`Up` / `Down` / `Enter` / `Esc`) and local search history.

---

## 4. Media Details, Cast & Seasons

- **Movie Details (`/movie/:id`) & TV Show Details (`/tv/:id`):**
  - Poster lightbox preview, tagline, rating, release date, runtime / season & episode counts, clickable genre chips, trailer playback (`TrailerButtonModel` for YouTube embeds), user reviews modal, bookmark status selector, playlist assignment, and share dialog.
  - **Availability Guard:** `Watch now` is automatically hidden if a title has not been released yet (`isTitleReleased`) or lacks runtime metadata.
- **Season Details (`/tv/:id/season/:season`):**
  - Episode breakdown with stills, air dates, ratings, guest stars, and direct links to play any episode.
- **Cast & Actor Pages (`/movie/:id/cast`, `/tv/:id/cast`, `/actor/:id`):**
  - Full cast/crew listings, actor biography, birthday, birthplace, social links, photo gallery, and combined movie/TV filmography.

---

## 5. Stream Player, AdShield & Download Center

- **Player (`/movie/:id/player` & `/tv/:id/player/:season/:ep`):**
  - Server switcher dropdown with generated DiceBear Bottts avatars, loading overlay, TV season/episode dropdowns, and `Prev` / `Next` episode controls.
  - **AdShield:** Native WebView2 `NewWindowRequested` popup blocker + sandbox toggle (`AdBlock ON/OFF`) to block ad-host redirects.
- **Download Center (`StreamDownloadModal` & `/downloads`):** *(Controlled by `features.downloads` in Remote Config)*
  - Captures `.m3u8` (HLS master/media playlists) and `.mp4` streams directly from WebView2 network responses (`Referer`, `User-Agent`, `Cookie`, `Origin`).
  - Inspects HLS master playlists to list selectable quality variants (`2160p`, `1080p`, `720p`, `480p`).
  - **IDM-style Queue (`/downloads`):** Supports `Pause`, `Resume` (preserving `.tmp_<job_id>` segments), `Cancel`, `Remove`, live speed (`KB/s` / `MB/s`), size progress (`MB` / `GB`), and opening `Downloads/MovieNight/`.
  - **Subtitles Tab:** Queries OpenSubtitles metadata for Arabic (`ar`) and English (`en`) subtitles and saves `.srt` files directly to `Downloads/MovieNight/`.

---

## 6. NightGuide AI (`/nightguide`)

- **Two AI Modes:**
  - **MovieNight AI:** Calls your configured Supabase Edge Function (`nightguide`) so API keys stay server-side.
  - **Custom API Key:** Lets the user supply their own Gemini API key locally with automatic model fallback.
- **Personal Prompt:** Users can save persistent taste preferences (favorite genres, languages, eras) injected into every prompt.
- **Structured Cards:** AI recommendations are parsed into interactive movie/TV cards linked to detail pages.

---

## 7. Account, Dashboard & Playlists

- **Authentication (`/account/login`, `/account/signup`, `/account/forgot-password`):**
  - Zod + React Hook Form validation, OTP email verification, password recovery, and public avatar selection from Supabase Storage.
- **Dashboard (`/dashboard`, `/dashboard/bookmark`, `/dashboard/playlist`):**
  - Library overview with status counts (`Watch Later`, `Watching`, `Completed`, `Dropped`), recent activity cards, filterable bookmarks, and full playlist CRUD (create, edit visibility `public` / `unlisted` / `private`, delete, manage items).
- **Public & Shared Playlists (`/playlist`, `/playlist/:id`, `/playlist/share/:token`):**
  - Browse community public playlists or open any unlisted collection directly inside the app using its share token.

---

## 8. System Overlays & Reliability

- **Splash Screen:** Smooth startup splash while initial configuration loads.
- **Offline Mode (`OfflineScreen`):** Monitors browser network events, periodic connectivity heartbeats, and failed API queries to lock the UI behind an offline overlay until connectivity returns — then automatically refreshes stale queries.
- **Maintenance & Force Update (`MaintenanceScreen`, `ForceUpdateScreen`):** Remotely controlled full-screen guards driven by Remote Config.
