"""Movie Night Desktop — native Windows shell for the React (Vite) frontend."""

from __future__ import annotations

import argparse
import http.server
import logging
import mimetypes
import os
import socket
import socketserver
import subprocess
import sys
import threading
import traceback
import urllib.parse
import webbrowser
from pathlib import Path
from typing import Any

import webview

from movienight.config import (
    APP_NAME,
    APP_VERSION,
    DEFAULT_DEV_PORT,
    MIN_HEIGHT,
    MIN_WIDTH,
    WINDOW_HEIGHT,
    WINDOW_WIDTH,
    app_data_dir,
    get_base_path,
    get_executable_path,
    get_frontend_dir,
    get_frontend_src_dir,
    get_icon_path,
    is_dev_mode_env,
)
from movienight.dev_server import start_vite_dev_server, stop_vite_dev_server

for _ext, _mime in (
    (".js", "application/javascript"),
    (".mjs", "application/javascript"),
    (".css", "text/css"),
    (".json", "application/json"),
    (".map", "application/json"),
    (".woff", "font/woff"),
    (".woff2", "font/woff2"),
    (".wasm", "application/wasm"),
    (".svg", "image/svg+xml"),
    (".webp", "image/webp"),
):
    mimetypes.add_type(_mime, _ext)


def setup_logging() -> None:
    log_file = app_data_dir() / "movienight_desktop.log"
    logging.basicConfig(
        filename=str(log_file),
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(message)s",
        force=True,
    )
    logging.getLogger().addHandler(logging.StreamHandler(sys.stdout))


def get_free_port() -> int:
    port_file = app_data_dir() / "last_port.txt"
    try:
        if port_file.exists():
            last_port = int(port_file.read_text().strip())
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
                sock.bind(("127.0.0.1", last_port))
                return last_port
    except Exception:
        pass

    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        new_port = sock.getsockname()[1]

    try:
        port_file.write_text(str(new_port))
    except Exception:
        pass
    return new_port


class SpaStaticHandler(http.server.SimpleHTTPRequestHandler):
    """Serve a built React/Vite SPA tree with clean URL fallbacks to index.html."""

    protocol_version = "HTTP/1.1"

    def __init__(self, *args: Any, directory: str, **kwargs: Any) -> None:
        super().__init__(*args, directory=directory, **kwargs)

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A003
        logging.debug("%s - %s", self.address_string(), format % args)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def translate_path(self, path: str) -> str:
        parsed = urllib.parse.urlparse(path)
        rel = urllib.parse.unquote(parsed.path)
        if rel.startswith("/"):
            rel = rel[1:]
        rel = rel.replace("/", os.sep)

        root = Path(self.directory)
        candidate = (root / rel).resolve()
        try:
            candidate.relative_to(root.resolve())
        except ValueError:
            return str(root / "index.html")

        if candidate.is_file():
            return str(candidate)
        if candidate.is_dir():
            index = candidate / "index.html"
            if index.is_file():
                return str(index)

        html_file = Path(str(candidate) + ".html")
        if html_file.is_file():
            return str(html_file)

        if not Path(rel).suffix:
            return str(root / "index.html")
        return str(candidate)


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def start_local_server(directory: Path, port: int) -> ThreadedHTTPServer:
    handler = lambda *args, **kwargs: SpaStaticHandler(  # noqa: E731
        *args, directory=str(directory), **kwargs
    )
    httpd = ThreadedHTTPServer(("127.0.0.1", port), handler)
    thread = threading.Thread(
        target=httpd.serve_forever, daemon=True, name="MovieNightHTTP"
    )
    thread.start()
    return httpd


ERROR_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Movie Night Desktop</title>
  <style>
    html, body { margin: 0; height: 100%; background: #000; color: #fff;
      font-family: Segoe UI, system-ui, sans-serif; }
    .wrap { min-height: 100%; display: flex; align-items: center; justify-content: center;
      flex-direction: column; text-align: center; padding: 32px; }
    h1 { font-size: 42px; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 12px; }
    p { color: #a3a3a3; max-width: 420px; line-height: 1.5; }
    code { color: #f87171; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Movie Night</h1>
    <p>The frontend build is missing. Run <code>npm run build</code> inside <code>frontend/</code> or rebuild with <code>scripts/build_exe.py</code>.</p>
  </div>
</body>
</html>
"""

DESKTOP_JS = r"""
(function () {
  if (window.__movieNightDesktop) return;
  window.__movieNightDesktop = true;

  var AD_HOST_PATTERNS = [
    "doubleclick.net",
    "googlesyndication.com",
    "googleadservices.com",
    "adservice.google",
    "popads.net",
    "popcash.net",
    "propellerads.com",
    "adsterra.com",
    "exoclick.com",
    "juicyads.com",
    "trafficjunky.net",
    "onclickalgo.com",
    "acscdn.com",
    "histats.com",
    "outbrain.com",
    "taboola.com"
  ];

  function isBlockedAdUrl(href) {
    try {
      var host = new URL(href, window.location.href).hostname.toLowerCase();
      return AD_HOST_PATTERNS.some(function (pat) {
        return host === pat || host.endsWith("." + pat);
      });
    } catch (e) {
      return false;
    }
  }

  // Block popup windows opened by embedded players or scripts
  window.open = function (url) {
    if (url && isBlockedAdUrl(url)) {
      return null;
    }
    return null;
  };

  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!link) return;
    var href = link.getAttribute("href") || "";
    if (!href || href.startsWith("#") || href.startsWith("/") || href.startsWith(".")) return;
    try {
      var url = new URL(href, window.location.href);
      if (isBlockedAdUrl(url.href)) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (url.origin !== window.location.origin && window.pywebview && window.pywebview.api) {
        event.preventDefault();
        window.pywebview.api.open_external(url.href);
      }
    } catch (err) {}
  }, true);

  document.addEventListener("keydown", function (event) {
    var key = event.key;
    var ctrl = event.ctrlKey || event.metaKey;
    var api = window.pywebview && window.pywebview.api;

    if (key === "F11") {
      event.preventDefault();
      if (api) api.toggle_fullscreen();
    }
    if (key === "F5" || (ctrl && key.toLowerCase() === "r")) {
      event.preventDefault();
      window.location.reload();
    }
    if (event.altKey && key === "ArrowLeft") {
      event.preventDefault();
      history.back();
    }
    if (event.altKey && key === "ArrowRight") {
      event.preventDefault();
      history.forward();
    }
    if (ctrl && key.toLowerCase() === "w") {
      event.preventDefault();
      if (api) api.close_window();
    }
  });
})();
"""


AD_HOST_PATTERNS = (
    "doubleclick.net",
    "googlesyndication.com",
    "googleadservices.com",
    "adservice.google",
    "popads.net",
    "popcash.net",
    "propellerads.com",
    "adsterra.com",
    "exoclick.com",
    "juicyads.com",
    "trafficjunky.net",
    "onclickalgo.com",
    "acscdn.com",
    "histats.com",
    "outbrain.com",
    "taboola.com",
)


def is_ad_url(url: str) -> bool:
    try:
        host = (urllib.parse.urlparse(url).hostname or "").lower()
        return any(host == pat or host.endswith(f".{pat}") for pat in AD_HOST_PATTERNS)
    except Exception:
        return False


class DesktopApi:
    def __init__(self, dev_mode: bool = False) -> None:
        self._window: Any = None
        self._fullscreen = False
        self._dev_mode = dev_mode

    def attach(self, window: Any) -> None:
        self._window = window

    def open_external(self, url: str) -> None:
        if not isinstance(url, str):
            return
        if not url.startswith(("http://", "https://")):
            return
        if is_ad_url(url):
            logging.info("Blocked external ad URL: %s", url)
            return
        logging.info("Opening external URL: %s", url)
        webbrowser.open(url)

    def create_desktop_shortcut(self) -> dict[str, Any]:
        """Create a Windows desktop shortcut for Movie Night Desktop."""
        try:
            exe_path = get_executable_path()
            desktop_dir = Path(os.path.expanduser("~/Desktop"))
            shortcut_path = desktop_dir / "Movie Night Desktop.lnk"

            ps_script = f"""
            $WshShell = New-Object -ComObject WScript.Shell
            $Shortcut = $WshShell.CreateShortcut('{shortcut_path}')
            $Shortcut.TargetPath = '{exe_path}'
            $Shortcut.WorkingDirectory = '{exe_path.parent}'
            $Shortcut.Description = 'Movie Night Desktop Cinema'
            $Shortcut.Save()
            """
            subprocess.run(
                ["powershell", "-NoProfile", "-Command", ps_script],
                check=True,
                creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
            )
            logging.info("Created desktop shortcut at %s", shortcut_path)
            return {"success": True, "path": str(shortcut_path)}
        except Exception as exc:
            logging.exception("Failed to create desktop shortcut")
            return {"success": False, "error": str(exc)}

    def toggle_fullscreen(self) -> None:
        if not self._window:
            return
        self._fullscreen = not self._fullscreen
        self._window.toggle_fullscreen()

    def minimize(self) -> None:
        if self._window:
            self._window.minimize()

    def close_window(self) -> None:
        if self._window:
            self._window.destroy()

    def app_info(self) -> dict[str, str]:
        return {
            "name": APP_NAME,
            "version": APP_VERSION,
            "mode": "dev" if self._dev_mode else "production",
        }


def attach_webview2_ad_shield(window: Any) -> None:
    """Block popups/new windows at the Edge WebView2 layer, even inside iframes."""
    if getattr(window, "_ad_shield_attached", False):
        return
    try:
        native = getattr(window, "native", None)
        webview_ctrl = getattr(native, "webview", None) if native else None
        core = getattr(webview_ctrl, "CoreWebView2", None) if webview_ctrl else None
        if core is None:
            return

        def _on_new_window_requested(sender: Any, args: Any) -> None:  # noqa: ARG001
            uri = str(getattr(args, "Uri", "") or "")
            logging.info("Blocked popup window: %s", uri)
            args.Handled = True

        core.NewWindowRequested += _on_new_window_requested
        window._ad_shield_attached = True
        logging.info("WebView2 NewWindowRequested popup blocker attached")
    except Exception:
        logging.debug("WebView2 native popup blocker unavailable", exc_info=True)


def inject_desktop_js(window: Any) -> None:
    try:
        window.evaluate_js(DESKTOP_JS)
    except Exception:
        logging.exception("Failed to inject desktop shortcuts")


def on_loaded(window: Any) -> None:
    logging.info("Window loaded: %s", window.get_current_url())
    attach_webview2_ad_shield(window)
    inject_desktop_js(window)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        prog="movienight",
        description="Movie Night Desktop — native Windows shell for Movie Night",
    )
    parser.add_argument(
        "--dev",
        action="store_true",
        default=is_dev_mode_env(),
        help="Run in development mode (`npm run dev` + localhost in PyWebView)",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=DEFAULT_DEV_PORT,
        help=f"Port for the Vite dev server in --dev mode (default: {DEFAULT_DEV_PORT})",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> None:
    args = parse_args(argv)
    dev_mode = bool(args.dev) and not getattr(sys, "frozen", False)

    setup_logging()
    base = get_base_path()
    frontend_dir = get_frontend_dir(base)
    icon_path = get_icon_path(base, frontend_dir)

    logging.info(
        "%s v%s starting (mode=%s, base=%s)",
        APP_NAME,
        APP_VERSION,
        "dev" if dev_mode else "production",
        base,
    )

    httpd: ThreadedHTTPServer | None = None
    dev_process: subprocess.Popen[bytes] | None = None

    if dev_mode:
        frontend_src = get_frontend_src_dir(base)
        dev_process, url = start_vite_dev_server(frontend_src, port=args.port)
        window_title = f"{APP_NAME} (Dev)"
    else:
        if not (frontend_dir / "index.html").is_file():
            logging.error("Missing build output at %s", frontend_dir)
            webview.create_window(APP_NAME, html=ERROR_HTML, width=640, height=420)
            webview.start()
            return

        port = get_free_port()
        httpd = start_local_server(frontend_dir, port)
        url = f"http://127.0.0.1:{port}/"
        logging.info("Serving %s at %s", frontend_dir, url)
        window_title = APP_NAME

    api = DesktopApi(dev_mode=dev_mode)
    storage = str(app_data_dir() / "webview")
    Path(storage).mkdir(parents=True, exist_ok=True)

    window = webview.create_window(
        title=window_title,
        url=url,
        js_api=api,
        width=WINDOW_WIDTH,
        height=WINDOW_HEIGHT,
        min_size=(MIN_WIDTH, MIN_HEIGHT),
        resizable=True,
        confirm_close=False,
        background_color="#000000",
        text_select=True,
        zoomable=True,
    )
    api.attach(window)
    window.events.loaded += lambda: on_loaded(window)

    def on_ready() -> None:
        try:
            window.maximize()
        except Exception:
            logging.exception("Maximize failed")

    start_kwargs: dict[str, Any] = {
        "func": on_ready,
        "debug": dev_mode,
        "private_mode": False,
        "storage_path": storage,
    }
    if icon_path.exists():
        start_kwargs["icon"] = str(icon_path)

    try:
        try:
            webview.start(gui="edgechromium", **start_kwargs)
        except Exception:
            logging.warning("Edge WebView2 unavailable, using default GUI")
            webview.start(**start_kwargs)
    except Exception:
        logging.error("WebView failed:\n%s", traceback.format_exc())
        raise
    finally:
        if httpd is not None:
            try:
                httpd.shutdown()
            except Exception:
                pass
        stop_vite_dev_server(dev_process)
        logging.info("Movie Night Desktop closed")


if __name__ == "__main__":
    main()
