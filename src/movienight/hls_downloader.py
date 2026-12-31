"""HLS (.m3u8) and direct video (.mp4) stream parser and resumable downloader."""

from __future__ import annotations

import gzip
import json
import logging
import os
import re
import shutil
import subprocess
import threading
import time
import urllib.parse
import urllib.request
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

try:
    from curl_cffi import requests as curl_requests
except ImportError:
    curl_requests = None  # type: ignore[assignment]

_thread_local = threading.local()


def _get_curl_session() -> Any:
    session = getattr(_thread_local, "curl_session", None)
    if session is None and curl_requests is not None:
        session = curl_requests.Session(impersonate="chrome")
        _thread_local.curl_session = session
    return session

DEFAULT_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/124.0.0.0 Safari/537.36"
)


def downloads_dir() -> Path:
    """Return the destination folder inside the user's Downloads directory."""
    target = Path.home() / "Downloads" / "MovieNight"
    target.mkdir(parents=True, exist_ok=True)
    return target


def sanitize_filename(name: str) -> str:
    cleaned = re.sub(r'[\\/:*?"<>|]+', "_", name or "MovieNight_Video")
    cleaned = re.sub(r"\s+", " ", cleaned).strip(" ._")
    return cleaned[:90] or "MovieNight_Video"


def _build_headers(
    referer: str = "",
    user_agent: str = "",
    cookie: str = "",
    origin: str = "",
) -> dict[str, str]:
    headers = {
        "User-Agent": user_agent or DEFAULT_UA,
        "Accept": "*/*",
        "Accept-Language": "en-US,en;q=0.9",
    }
    if referer:
        headers["Referer"] = referer
    if origin:
        headers["Origin"] = origin
    elif referer:
        parsed = urllib.parse.urlparse(referer)
        if parsed.scheme and parsed.netloc:
            headers["Origin"] = f"{parsed.scheme}://{parsed.netloc}"
    if cookie:
        headers["Cookie"] = cookie
    return headers


def _fetch_bytes(url: str, headers: dict[str, str], timeout: int = 20) -> bytes:
    session = _get_curl_session()
    if session is not None:
        resp = session.get(
            url,
            headers=headers,
            timeout=timeout,
            allow_redirects=True,
        )
        if resp.status_code >= 400:
            raise RuntimeError(f"HTTP Error {resp.status_code}")
        return bytes(resp.content)

    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def inspect_m3u8(
    url: str,
    referer: str = "",
    user_agent: str = "",
    cookie: str = "",
    origin: str = "",
) -> dict[str, Any]:
    """Inspect a stream URL; return quality variants for master playlists."""
    lower = url.lower()
    if ".mp4" in lower and ".m3u8" not in lower:
        return {"type": "direct", "variants": [{"label": "Direct MP4", "url": url}]}

    headers = _build_headers(referer, user_agent, cookie, origin)
    raw = _fetch_bytes(url, headers, timeout=25).decode("utf-8", errors="ignore")
    lines = [line.strip() for line in raw.splitlines() if line.strip()]

    if "#EXT-X-STREAM-INF:" in raw:
        variants: list[dict[str, Any]] = []
        for idx, line in enumerate(lines):
            if not line.startswith("#EXT-X-STREAM-INF:"):
                continue
            attrs = line[len("#EXT-X-STREAM-INF:") :]
            res_match = re.search(r"RESOLUTION=(\d+x\d+)", attrs)
            bw_match = re.search(r"BANDWIDTH=(\d+)", attrs)
            resolution = res_match.group(1) if res_match else ""
            bandwidth = int(bw_match.group(1)) if bw_match else 0

            next_url = ""
            for j in range(idx + 1, len(lines)):
                if not lines[j].startswith("#"):
                    next_url = urllib.parse.urljoin(url, lines[j])
                    break

            if next_url:
                height = resolution.split("x")[1] + "p" if "x" in resolution else ""
                kbps = f"{round(bandwidth / 1000)} kbps" if bandwidth else ""
                label = " • ".join(part for part in (height, kbps) if part) or "Auto"
                variants.append(
                    {
                        "label": label,
                        "resolution": resolution,
                        "bandwidth": bandwidth,
                        "url": next_url,
                    }
                )

        variants.sort(key=lambda v: v.get("bandwidth", 0), reverse=True)
        if variants:
            return {"type": "master", "variants": variants}

    return {"type": "media", "variants": [{"label": "Default Stream", "url": url}]}


def _parse_media_segments(url: str, headers: dict[str, str]) -> tuple[list[str], bool]:
    """Return (segment_urls, is_encrypted)."""
    raw = _fetch_bytes(url, headers, timeout=20).decode("utf-8", errors="ignore")
    encrypted = False
    segments: list[str] = []

    for line in raw.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        if stripped.startswith("#EXT-X-KEY:") and "METHOD=NONE" not in stripped.upper():
            encrypted = True
        if stripped.startswith("#EXT-X-MAP:"):
            uri_match = re.search(r'URI="([^"]+)"', stripped)
            if uri_match:
                segments.append(urllib.parse.urljoin(url, uri_match.group(1)))
            continue
        if stripped.startswith("#"):
            continue
        segments.append(urllib.parse.urljoin(url, stripped))

    return segments, encrypted


class DownloadManager:
    """Thread-safe resumable background downloader for HLS (.m3u8) and MP4 streams."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._jobs: dict[str, dict[str, Any]] = {}
        self._params: dict[str, dict[str, str]] = {}
        self._cancel_flags: dict[str, threading.Event] = {}
        self._pause_flags: dict[str, threading.Event] = {}

    def start(
        self,
        url: str,
        title: str,
        referer: str = "",
        user_agent: str = "",
        cookie: str = "",
        origin: str = "",
    ) -> dict[str, Any]:
        job_id = uuid.uuid4().hex[:10]
        cancel_event = threading.Event()
        pause_event = threading.Event()
        job = {
            "job_id": job_id,
            "title": title,
            "status": "starting",
            "progress": 0,
            "downloaded": 0,
            "total": 0,
            "bytes_downloaded": 0,
            "bytes_total": 0,
            "speed_bps": 0,
            "created_at": time.time(),
            "file_path": "",
            "error": "",
        }
        with self._lock:
            self._jobs[job_id] = job
            self._params[job_id] = {
                "url": url,
                "title": title,
                "referer": referer,
                "user_agent": user_agent,
                "cookie": cookie,
                "origin": origin,
            }
            self._cancel_flags[job_id] = cancel_event
            self._pause_flags[job_id] = pause_event

        self._spawn_worker(job_id)
        return {"job_id": job_id}

    def _spawn_worker(self, job_id: str) -> None:
        with self._lock:
            p = self._params.get(job_id)
            cancel_event = self._cancel_flags.get(job_id)
            pause_event = self._pause_flags.get(job_id)
        if not p or not cancel_event or not pause_event:
            return
        thread = threading.Thread(
            target=self._run_job,
            args=(
                job_id,
                p["url"],
                p["title"],
                p["referer"],
                p["user_agent"],
                p.get("cookie", ""),
                p.get("origin", ""),
                cancel_event,
                pause_event,
            ),
            daemon=True,
            name=f"MovieNightDL-{job_id}",
        )
        thread.start()

    def status(self, job_id: str) -> dict[str, Any]:
        with self._lock:
            job = self._jobs.get(job_id)
            if not job:
                return {"error": "Download job not found"}
            return dict(job)

    def list_jobs(self) -> list[dict[str, Any]]:
        with self._lock:
            jobs = [dict(j) for j in self._jobs.values()]
        jobs.sort(key=lambda j: j.get("created_at", 0), reverse=True)
        return jobs

    def pause(self, job_id: str) -> dict[str, Any]:
        with self._lock:
            flag = self._pause_flags.get(job_id)
            if flag:
                flag.set()
            job = self._jobs.get(job_id)
            if job and job["status"] in {"starting", "downloading"}:
                job["status"] = "paused"
                job["speed_bps"] = 0
        return {"ok": True}

    def resume(self, job_id: str) -> dict[str, Any]:
        with self._lock:
            job = self._jobs.get(job_id)
            if not job:
                return {"error": "Download job not found"}
            if job["status"] not in {"paused", "error"}:
                return {"ok": True}
            cancel_event = threading.Event()
            pause_event = threading.Event()
            self._cancel_flags[job_id] = cancel_event
            self._pause_flags[job_id] = pause_event
            job["status"] = "downloading"
            job["error"] = ""
        self._spawn_worker(job_id)
        return {"ok": True}

    def cancel(self, job_id: str) -> dict[str, Any]:
        with self._lock:
            flag = self._cancel_flags.get(job_id)
            if flag:
                flag.set()
            job = self._jobs.get(job_id)
            if job and job["status"] in {"starting", "downloading", "paused", "merging"}:
                job["status"] = "cancelled"
                job["speed_bps"] = 0
        self._cleanup_temp(job_id)
        return {"ok": True}

    def remove_job(self, job_id: str) -> dict[str, Any]:
        with self._lock:
            flag = self._cancel_flags.pop(job_id, None)
            if flag:
                flag.set()
            self._pause_flags.pop(job_id, None)
            self._params.pop(job_id, None)
            self._jobs.pop(job_id, None)
        self._cleanup_temp(job_id)
        return {"ok": True}

    def _cleanup_temp(self, job_id: str) -> None:
        tmp_dir = downloads_dir() / f".tmp_{job_id}"
        if tmp_dir.exists():
            shutil.rmtree(tmp_dir, ignore_errors=True)

    def _update(self, job_id: str, **fields: Any) -> None:
        with self._lock:
            if job_id in self._jobs:
                self._jobs[job_id].update(fields)

    def _run_job(
        self,
        job_id: str,
        url: str,
        title: str,
        referer: str,
        user_agent: str,
        cookie: str,
        origin: str,
        cancel_event: threading.Event,
        pause_event: threading.Event,
    ) -> None:
        headers = _build_headers(referer, user_agent, cookie, origin)
        safe_title = sanitize_filename(title)
        out_folder = downloads_dir()

        try:
            if ".mp4" in url.lower() and ".m3u8" not in url.lower():
                self._download_mp4(
                    job_id, url, headers, out_folder, safe_title, cancel_event, pause_event
                )
                return

            info = inspect_m3u8(url, referer, user_agent, cookie, origin)
            target_url = (
                info["variants"][0]["url"]
                if info.get("type") == "master" and info.get("variants")
                else url
            )

            segments, encrypted = _parse_media_segments(target_url, headers)
            if encrypted:
                self._update(
                    job_id,
                    status="error",
                    speed_bps=0,
                    error="This stream uses encrypted HLS segments (EXT-X-KEY) and cannot be downloaded directly.",
                )
                return
            if not segments:
                self._update(
                    job_id,
                    status="error",
                    speed_bps=0,
                    error="No downloadable media segments were found in this stream.",
                )
                return

            total = len(segments)
            tmp_path = out_folder / f".tmp_{job_id}"
            tmp_path.mkdir(parents=True, exist_ok=True)

            seg_files: list[Path] = [tmp_path / f"seg_{idx:06d}.ts" for idx in range(total)]
            already_done = 0
            already_bytes = 0
            pending: list[tuple[int, str]] = []

            for idx, seg_url in enumerate(segments):
                seg_file = seg_files[idx]
                if seg_file.exists() and seg_file.stat().st_size > 0:
                    already_done += 1
                    already_bytes += seg_file.stat().st_size
                else:
                    pending.append((idx, seg_url))

            est_total = int((already_bytes / already_done) * total) if already_done else 0
            self._update(
                job_id,
                status="downloading",
                total=total,
                downloaded=already_done,
                bytes_downloaded=already_bytes,
                bytes_total=est_total,
                progress=min(95, int((already_done / total) * 95)),
            )

            completed = already_done
            bytes_done = already_bytes
            session_bytes = 0
            started_at = time.monotonic()
            lock = threading.Lock()

            def _fetch_seg(index: int, seg_url: str) -> None:
                nonlocal completed, bytes_done, session_bytes
                if cancel_event.is_set() or pause_event.is_set():
                    return
                data = _fetch_bytes(seg_url, headers, timeout=25)
                if cancel_event.is_set() or pause_event.is_set():
                    return
                seg_files[index].write_bytes(data)
                with lock:
                    completed += 1
                    bytes_done += len(data)
                    session_bytes += len(data)
                    elapsed = max(0.2, time.monotonic() - started_at)
                    speed = int(session_bytes / elapsed)
                    est = int((bytes_done / completed) * total) if completed else 0
                    pct = min(95, int((completed / total) * 95))
                    self._update(
                        job_id,
                        downloaded=completed,
                        bytes_downloaded=bytes_done,
                        bytes_total=est,
                        speed_bps=speed,
                        progress=pct,
                    )

            with ThreadPoolExecutor(max_workers=6) as pool:
                futures = [
                    pool.submit(_fetch_seg, idx, seg_url)
                    for idx, seg_url in pending
                ]
                for fut in as_completed(futures):
                    if cancel_event.is_set() or pause_event.is_set():
                        break
                    fut.result()

            if cancel_event.is_set():
                self._cleanup_temp(job_id)
                return

            if pause_event.is_set():
                self._update(job_id, status="paused", speed_bps=0)
                return

            self._update(job_id, status="merging", progress=97, speed_bps=0)
            ts_output = out_folder / f"{safe_title}.ts"
            with open(ts_output, "wb") as out_fp:
                for seg_file in seg_files:
                    if seg_file.exists():
                        out_fp.write(seg_file.read_bytes())

            final_path = ts_output
            ffmpeg_bin = shutil.which("ffmpeg")
            if ffmpeg_bin:
                mp4_output = out_folder / f"{safe_title}.mp4"
                proc = subprocess.run(
                    [
                        ffmpeg_bin,
                        "-y",
                        "-i",
                        str(ts_output),
                        "-c",
                        "copy",
                        "-bsf:a",
                        "aac_adtstoasc",
                        str(mp4_output),
                    ],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    check=False,
                )
                if proc.returncode == 0 and mp4_output.exists():
                    try:
                        os.remove(ts_output)
                    except OSError:
                        pass
                    final_path = mp4_output

            self._cleanup_temp(job_id)
            self._update(
                job_id,
                status="completed",
                progress=100,
                speed_bps=0,
                file_path=str(final_path),
            )
        except Exception as exc:
            logging.exception("Stream download failed")
            if not cancel_event.is_set() and not pause_event.is_set():
                self._update(
                    job_id,
                    status="error",
                    speed_bps=0,
                    error=str(exc) or "Download failed. Partial files kept — click Resume to retry.",
                )

    def _download_mp4(
        self,
        job_id: str,
        url: str,
        headers: dict[str, str],
        out_folder: Path,
        safe_title: str,
        cancel_event: threading.Event,
        pause_event: threading.Event,
    ) -> None:
        mp4_output = out_folder / f"{safe_title}.mp4"
        part_output = out_folder / f"{safe_title}.mp4.part"
        existing = part_output.stat().st_size if part_output.exists() else 0

        req_headers = dict(headers)
        if existing > 0:
            req_headers["Range"] = f"bytes={existing}-"

        if curl_requests is not None:
            resp = curl_requests.get(
                url,
                headers=req_headers,
                impersonate="chrome",
                timeout=30,
                stream=True,
                allow_redirects=True,
            )
            try:
                status_code = resp.status_code
                if status_code >= 400:
                    raise RuntimeError(f"HTTP Error {status_code}")
                if status_code == 200 and existing > 0:
                    existing = 0
                    mode = "wb"
                elif existing > 0:
                    mode = "ab"
                else:
                    mode = "wb"

                rem_size = int(resp.headers.get("content-length") or 0)
                total_size = (existing + rem_size) if rem_size > 0 else 0
                downloaded = existing
                started_at = time.monotonic()
                session_bytes = 0

                self._update(
                    job_id,
                    status="downloading",
                    bytes_downloaded=downloaded,
                    bytes_total=total_size,
                )

                with open(part_output, mode) as fp:
                    for chunk in resp.iter_content(chunk_size=256 * 1024):
                        if cancel_event.is_set() or pause_event.is_set():
                            break
                        if not chunk:
                            continue
                        fp.write(chunk)
                        downloaded += len(chunk)
                        session_bytes += len(chunk)
                        elapsed = max(0.2, time.monotonic() - started_at)
                        speed = int(session_bytes / elapsed)
                        pct = (
                            min(99, int((downloaded / total_size) * 100))
                            if total_size > 0
                            else 0
                        )
                        self._update(
                            job_id,
                            downloaded=downloaded,
                            total=total_size,
                            bytes_downloaded=downloaded,
                            bytes_total=total_size,
                            speed_bps=speed,
                            progress=pct,
                        )
            finally:
                resp.close()
        else:
            req = urllib.request.Request(url, headers=req_headers)
            with urllib.request.urlopen(req, timeout=30) as resp:
                status_code = getattr(resp, "status", 200)
                if status_code == 200 and existing > 0:
                    existing = 0
                    mode = "wb"
                elif existing > 0:
                    mode = "ab"
                else:
                    mode = "wb"

                rem_size = int(resp.headers.get("Content-Length") or 0)
                total_size = (existing + rem_size) if rem_size > 0 else 0
                downloaded = existing
                started_at = time.monotonic()
                session_bytes = 0

                self._update(
                    job_id,
                    status="downloading",
                    bytes_downloaded=downloaded,
                    bytes_total=total_size,
                )

                with open(part_output, mode) as fp:
                    while not cancel_event.is_set() and not pause_event.is_set():
                        chunk = resp.read(256 * 1024)
                        if not chunk:
                            break
                        fp.write(chunk)
                        downloaded += len(chunk)
                        session_bytes += len(chunk)
                        elapsed = max(0.2, time.monotonic() - started_at)
                        speed = int(session_bytes / elapsed)
                        pct = (
                            min(99, int((downloaded / total_size) * 100))
                            if total_size > 0
                            else 0
                        )
                        self._update(
                            job_id,
                            downloaded=downloaded,
                            total=total_size,
                            bytes_downloaded=downloaded,
                            bytes_total=total_size,
                            speed_bps=speed,
                            progress=pct,
                        )

        if cancel_event.is_set():
            part_output.unlink(missing_ok=True)
            return

        if pause_event.is_set():
            self._update(job_id, status="paused", speed_bps=0)
            return

        if mp4_output.exists():
            mp4_output.unlink()
        part_output.rename(mp4_output)

        self._update(
            job_id,
            status="completed",
            progress=100,
            speed_bps=0,
            file_path=str(mp4_output),
        )


def search_opensubtitles(
    imdb_id: str,
    media_type: str = "movie",
    season: int | None = None,
    episode: int | None = None,
) -> dict[str, Any]:
    """Query OpenSubtitles v3 addon for Arabic & English subtitles by IMDb ID."""
    clean_imdb = (imdb_id or "").strip()
    if not clean_imdb:
        return {"subtitles": [], "error": "IMDb ID is required for OpenSubtitles."}
    if not clean_imdb.startswith("tt"):
        clean_imdb = f"tt{clean_imdb}"

    if media_type == "tv":
        s = season or 1
        e = episode or 1
        url = f"https://opensubtitles-v3.strem.io/subtitles/series/{clean_imdb}:{s}:{e}.json"
    else:
        url = f"https://opensubtitles-v3.strem.io/subtitles/movie/{clean_imdb}.json"

    req = urllib.request.Request(url, headers={"User-Agent": DEFAULT_UA})
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8", errors="ignore"))

    raw_subs = data.get("subtitles") or []
    filtered: list[dict[str, str]] = []
    seen_urls: set[str] = set()

    for sub in raw_subs:
        lang = str(sub.get("lang") or "").lower()
        if lang not in {"ara", "ar", "eng", "en"}:
            continue
        dl_url = str(sub.get("url") or "")
        if not dl_url or dl_url in seen_urls:
            continue
        seen_urls.add(dl_url)

        is_ar = lang in {"ara", "ar"}
        release = (
            sub.get("subtitleFileName")
            or sub.get("movieReleaseName")
            or f"Subtitle ({'AR' if is_ar else 'EN'})"
        )
        filtered.append(
            {
                "id": str(sub.get("id") or dl_url),
                "lang": "ar" if is_ar else "en",
                "lang_label": "Arabic (AR)" if is_ar else "English (EN)",
                "name": str(release),
                "url": dl_url,
            }
        )

    ar_subs = [s for s in filtered if s["lang"] == "ar"][:25]
    en_subs = [s for s in filtered if s["lang"] == "en"][:25]
    return {"subtitles": ar_subs + en_subs}


def download_subtitle_file(
    url: str,
    title: str,
    lang: str = "en",
) -> dict[str, Any]:
    """Download an OpenSubtitles subtitle (.srt) into Downloads/MovieNight."""
    out_folder = downloads_dir()
    safe_title = sanitize_filename(title)
    lang_tag = "ar" if lang == "ar" else "en"
    out_path = out_folder / f"{safe_title}.{lang_tag}.srt"

    req = urllib.request.Request(url, headers={"User-Agent": DEFAULT_UA})
    with urllib.request.urlopen(req, timeout=20) as resp:
        raw = resp.read()

    if raw[:2] == b"\x1f\x8b":
        raw = gzip.decompress(raw)

    out_path.write_bytes(raw)
    return {"success": True, "file_path": str(out_path)}
