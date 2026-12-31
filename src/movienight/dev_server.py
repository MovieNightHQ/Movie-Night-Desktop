"""Manage the Vite development server subprocess for Movie Night Desktop."""

from __future__ import annotations

import logging
import os
import shutil
import socket
import subprocess
import time
from pathlib import Path

from movienight.config import DEFAULT_DEV_PORT


def _find_npm() -> str:
    npm = shutil.which("npm.cmd") or shutil.which("npm")
    if not npm:
        raise RuntimeError(
            "npm was not found in PATH. Install Node.js to run in --dev mode."
        )
    return npm


def _is_port_open(port: int) -> bool:
    for host in ("localhost", "127.0.0.1", "::1"):
        try:
            with socket.create_connection((host, port), timeout=0.25):
                return True
        except OSError:
            continue
    return False


def start_vite_dev_server(
    frontend_dir: Path,
    port: int = DEFAULT_DEV_PORT,
    timeout: float = 30.0,
) -> tuple[subprocess.Popen[bytes], str]:
    """Start `npm run dev` in `frontend_dir` and wait until localhost:<port> is ready."""
    if not (frontend_dir / "package.json").is_file():
        raise RuntimeError(f"Frontend package.json not found at {frontend_dir}")

    npm = _find_npm()
    cmd = [npm, "run", "dev", "--", "--port", str(port), "--strictPort"]
    logging.info("Starting Vite dev server: %s (cwd=%s)", " ".join(cmd), frontend_dir)

    creationflags = subprocess.CREATE_NEW_PROCESS_GROUP if os.name == "nt" else 0
    process = subprocess.Popen(
        cmd,
        cwd=str(frontend_dir),
        creationflags=creationflags,
    )

    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if process.poll() is not None:
            raise RuntimeError(
                f"Vite dev server exited early with code {process.returncode}."
            )
        if _is_port_open(port):
            url = f"http://localhost:{port}"
            logging.info("Vite dev server ready at %s", url)
            return process, url
        time.sleep(0.25)

    stop_vite_dev_server(process)
    raise TimeoutError(
        f"Timed out after {timeout:.0f}s waiting for Vite dev server on port {port}."
    )


def stop_vite_dev_server(process: subprocess.Popen[bytes] | None) -> None:
    """Terminate the Vite dev server and its child processes."""
    if process is None or process.poll() is not None:
        return

    logging.info("Stopping Vite dev server (pid=%s)", process.pid)
    try:
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(process.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=False,
                creationflags=subprocess.CREATE_NO_WINDOW,
            )
        else:
            process.terminate()
            process.wait(timeout=5)
    except Exception:
        try:
            process.kill()
        except Exception:
            pass
