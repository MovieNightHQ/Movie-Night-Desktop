"""Application configuration and path resolution for Movie Night Desktop."""

from __future__ import annotations

import os
import sys
from pathlib import Path

APP_NAME = "Movie Night Desktop"
APP_VERSION = "0.1.0"
APP_DATA_FOLDER = "MovieNightDesktop"
DEFAULT_DEV_PORT = 5173

WINDOW_WIDTH = 1440
WINDOW_HEIGHT = 900
MIN_WIDTH = 1100
MIN_HEIGHT = 680


def app_data_dir() -> Path:
    """Return the per-user writable application data directory."""
    root = os.environ.get("APPDATA") or os.path.expanduser("~")
    path = Path(root) / APP_DATA_FOLDER
    path.mkdir(parents=True, exist_ok=True)
    return path


def get_base_path() -> Path:
    """Return the bundle root when frozen, or the repository root in development."""
    if getattr(sys, "frozen", False):
        return Path(sys._MEIPASS)  # type: ignore[attr-defined]
    return Path(__file__).resolve().parents[2]


def get_executable_path() -> Path:
    """Return the running executable path (or main script path in development)."""
    if getattr(sys, "frozen", False):
        return Path(sys.executable)
    return Path(__file__).resolve().parent / "main.py"


def get_frontend_dir(base: Path | None = None) -> Path:
    """Locate the built frontend static directory (Vite `dist` or legacy `out`)."""
    root = base or get_base_path()
    candidates = [
        root / "dist",
        root / "frontend" / "dist",
        root / "out",
    ]
    for candidate in candidates:
        if (candidate / "index.html").is_file():
            return candidate
    return candidates[0]


def get_frontend_src_dir(base: Path | None = None) -> Path:
    """Return the frontend source directory containing package.json."""
    root = base or get_base_path()
    return root / "frontend"


def is_dev_mode_env() -> bool:
    """Return True if MOVIENIGHT_DEV env var requests development mode."""
    return os.environ.get("MOVIENIGHT_DEV", "").strip().lower() in {
        "1",
        "true",
        "yes",
        "on",
    }


def get_icon_path(base: Path | None = None, frontend_dir: Path | None = None) -> Path:
    """Locate the best available application icon."""
    root = base or get_base_path()
    fe = frontend_dir or get_frontend_dir(root)
    candidates = [
        root / "icon.ico",
        root / "packaging" / "assets" / "icon.ico",
        fe / "favicon.png",
        root / "frontend" / "public" / "favicon.png",
        root / "favicon.png",
    ]
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    return candidates[0]
