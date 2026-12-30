# Remote Configuration (`desktop.json`)

Movie Night Desktop fetches a remote JSON configuration on startup (configured via `VITE_APP_CONFIG_URL`) and merges it with `DEFAULT_APP_CONFIG` in `frontend/src/services/configService.ts`.

---

## Schema Reference

```json
{
  "platform": "desktop",
  "updatedAt": "2026-12-30T00:00:00Z",
  "maintenance": {
    "forceStop": false,
    "message": "Movie Night Desktop is currently under maintenance. Please check back soon!"
  },
  "version": {
    "min": "0.2.0",
    "latest": "0.2.0",
    "forceUpdate": false,
    "downloadUrl": "https://github.com/MovieNightHQ/Movie-Night-Desktop/releases/latest",
    "releaseNotes": ""
  },
  "announcement": {
    "enabled": false,
    "id": "v0.2.0-launch",
    "type": "info",
    "title": "New Release Available",
    "message": "Movie Night Desktop v0.2.0 is out now.",
    "actionLabel": "Learn More",
    "actionUrl": "https://github.com/MovieNightHQ/Movie-Night-Desktop/releases"
  },
  "features": {
    "nightGuide": true,
    "watchPlayer": true,
    "auth": true,
    "playlists": true,
    "bookmarks": true,
    "downloads": false
  },
  "share": {
    "movie": "🎬 Ready for movie night?\n\n\"{title}\" is waiting for you 🍿\n\n👉 Watch now: {url}",
    "tv": "📺 Binge-watch time!\n\n\"{title}\" is waiting for you 🍿\n\n👉 Watch now: {url}",
    "actor": "⭐ Check out {name} on Movie Night!\n\n👉 Explore filmography: {url}",
    "playlist": "🎞️ Check out this playlist: \"{title}\" on Movie Night!\n\n👉 Open playlist: {url}"
  },
  "links": {
    "website": "https://your-web-app.example.com",
    "github": "https://github.com/MovieNightHQ",
    "support": "https://discord.gg/your-invite"
  }
}
```

---

## Feature Flags Behavior

| Flag | Default | Effect when `false` |
| :--- | :--- | :--- |
| `features.downloads` | `false` | Hides the `Downloads` sidebar item, hides the player `Download` button & modal, disables WebView2 stream polling, stops background download polling, and redirects `/downloads` to `/`. |
| `features.nightGuide` | `true` | Hides `NightGuide AI` from navigation. |
| `features.watchPlayer` | `true` | Hides `Watch now` buttons and disables stream playback. |
| `features.auth` | `true` | Disables account navigation and login/signup flows. |
| `features.playlists` | `true` | Hides Playlists from sidebar and media modals. |
| `features.bookmarks` | `true` | Hides Bookmark controls on detail pages. |

---

## Maintenance & Force Update Guards

- **`maintenance.forceStop: true`:** Locks the UI behind `MaintenanceScreen` with `maintenance.message` and a live retry button.
- **`version.min` / `version.forceUpdate`:** Triggers `ForceUpdateScreen` when `CURRENT_APP_VERSION` (`0.2.0`) is lower than `version.min`, or lower than `version.latest` while `forceUpdate: true`.
