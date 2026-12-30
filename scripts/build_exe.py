"""
Build Movie Night Desktop as a Windows .exe and optional Inno Setup installer.

Usage (from project root):
    python scripts/build_exe.py

Optional:
    python scripts/build_exe.py --skip-frontend-build   # use existing frontend/dist
    python scripts/build_exe.py --onefile               # single-file exe
    python scripts/build_exe.py --inno                  # also compile Inno Setup installer
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FRONTEND_DIR = ROOT / "frontend"
FRONTEND_DIST = FRONTEND_DIR / "dist"
DIST = ROOT / "dist"
BUILD = ROOT / "build"
SPEC_FILE = ROOT / "packaging" / "pyinstaller" / "MovieNight.spec"
INNO_FILE = ROOT / "packaging" / "inno" / "setup_installer.iss"
ICON_FILE = ROOT / "packaging" / "assets" / "icon.ico"
ENTRY_FILE = ROOT / "src" / "movienight" / "main.py"


def run(cmd: list[str], cwd: Path | None = None) -> None:
    print(f"\n> {' '.join(cmd)}")
    subprocess.check_call(cmd, cwd=str(cwd or ROOT))


def ensure_deps() -> None:
    run([sys.executable, "-m", "pip", "install", "-e", ".[build]"], cwd=ROOT)


def build_frontend(skip_frontend_build: bool) -> None:
    if not skip_frontend_build:
        package_json = FRONTEND_DIR / "package.json"
        if package_json.exists():
            npm = shutil.which("npm.cmd") or shutil.which("npm")
            if not npm:
                raise SystemExit(
                    "npm was not found. Install Node.js or pass --skip-frontend-build."
                )
            run([npm, "run", "build"], cwd=FRONTEND_DIR)

    if not (FRONTEND_DIST / "index.html").is_file():
        raise SystemExit(
            f"No Vite build found at {FRONTEND_DIST / 'index.html'}.\n"
            "Run `npm run build` inside `frontend/` first."
        )


def ensure_icon() -> None:
    if ICON_FILE.exists():
        return
    ICON_FILE.parent.mkdir(parents=True, exist_ok=True)
    png_candidates = [
        FRONTEND_DIST / "favicon.png",
        FRONTEND_DIR / "public" / "favicon.png",
    ]
    png = next((p for p in png_candidates if p.is_file()), None)
    if not png:
        print("No favicon.png found; the exe will use the default icon.")
        return
    try:
        from PIL import Image

        img = Image.open(png).convert("RGBA")
        img.save(ICON_FILE, sizes=[(16, 16), (32, 32), (48, 48), (256, 256)])
        print(f"Created {ICON_FILE} from {png}")
    except Exception as exc:
        print(f"Could not convert favicon to icon.ico ({exc})")


def build_exe(onefile: bool) -> Path:
    if BUILD.exists():
        shutil.rmtree(BUILD)
    if DIST.exists():
        shutil.rmtree(DIST)

    pyinstaller = [sys.executable, "-m", "PyInstaller"]
    sep = ";" if sys.platform == "win32" else ":"

    if onefile:
        cmd = pyinstaller + [
            "--noconfirm",
            "--clean",
            "--onefile",
            "--windowed",
            "--name",
            "MovieNight",
            "--distpath",
            str(DIST),
            "--workpath",
            str(BUILD),
            "--paths",
            str(ROOT / "src"),
            "--collect-all",
            "curl_cffi",
            "--collect-data",
            "certifi",
            "--hidden-import",
            "movienight.config",
            "--hidden-import",
            "movienight.dev_server",
            "--hidden-import",
            "movienight.hls_downloader",
            "--exclude-module",
            "PySide6",
            "--exclude-module",
            "shiboken6",
            "--exclude-module",
            "PyQt5",
            "--exclude-module",
            "PyQt6",
            "--exclude-module",
            "qtpy",
            "--exclude-module",
            "tkinter",
            "--exclude-module",
            "numpy",
            "--exclude-module",
            "scipy",
            "--exclude-module",
            "matplotlib",
            "--exclude-module",
            "PIL",
            "--exclude-module",
            "cefpython3",
            "--add-data",
            f"{FRONTEND_DIST}{sep}dist",
            str(ENTRY_FILE),
        ]
        if ICON_FILE.exists():
            cmd.extend(
                [
                    "--icon",
                    str(ICON_FILE),
                    "--add-data",
                    f"{ICON_FILE}{sep}.",
                ]
            )
        run(cmd, cwd=ROOT)
        exe = DIST / "MovieNight.exe"
    else:
        run(
            pyinstaller
            + [
                "--noconfirm",
                "--clean",
                "--distpath",
                str(DIST),
                "--workpath",
                str(BUILD),
                str(SPEC_FILE),
            ],
            cwd=ROOT,
        )
        exe = DIST / "MovieNight" / "MovieNight.exe"

    if not exe.is_file():
        raise SystemExit(f"Build finished but exe was not found at {exe}")
    return exe


def find_iscc() -> Path | None:
    iscc_path = shutil.which("ISCC.exe") or shutil.which("iscc")
    if iscc_path:
        return Path(iscc_path)

    standard_paths = [
        Path(os.environ.get("ProgramFiles(x86)", "C:\\Program Files (x86)"))
        / "Inno Setup 6"
        / "ISCC.exe",
        Path(os.environ.get("ProgramFiles", "C:\\Program Files"))
        / "Inno Setup 6"
        / "ISCC.exe",
        Path("C:\\Program Files (x86)\\Inno Setup 6\\ISCC.exe"),
        Path("C:\\Program Files\\Inno Setup 6\\ISCC.exe"),
    ]
    for p in standard_paths:
        if p.is_file():
            return p
    return None


def build_inno_installer() -> Path | None:
    if not INNO_FILE.is_file():
        print(f"\nInno setup file {INNO_FILE} not found.")
        return None

    iscc = find_iscc()
    if not iscc:
        print("\nInno Setup Compiler (ISCC.exe) was not found on your system.")
        print(
            "Please download Inno Setup 6 from https://jrsoftware.org/isdl.php to compile .exe setup installers."
        )
        return None

    print(f"\nCompiling Inno Setup Installer using {iscc} ...")
    run([str(iscc), str(INNO_FILE)], cwd=ROOT)
    installer_out = next(
        (DIST / "installer").glob("MovieNight_Desktop_Setup_v*.exe"), None
    )
    if installer_out and installer_out.is_file():
        print(f"\nInstaller generated successfully: {installer_out}")
        return installer_out
    return None


def run_tests() -> None:
    print("\nRunning Python & Frontend test suites...")
    run([sys.executable, "-m", "pytest", "-v"], cwd=ROOT)
    npm = shutil.which("npm.cmd") or shutil.which("npm")
    if npm and (FRONTEND_DIR / "package.json").exists():
        run([npm, "run", "test"], cwd=FRONTEND_DIR)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Convert Movie Night Desktop to a Windows .exe"
    )
    parser.add_argument(
        "--skip-frontend-build",
        "--skip-next-build",
        action="store_true",
        help="Skip npm run build and use the existing frontend/dist folder",
    )
    parser.add_argument(
        "--onefile",
        action="store_true",
        help="Produce a single .exe (slower launch). Default is a folder with MovieNight.exe",
    )
    parser.add_argument(
        "--inno",
        action="store_true",
        help="Compile Inno Setup installer (.exe setup) after building the app",
    )
    parser.add_argument(
        "--with-tests",
        action="store_true",
        help="Run pytest and Vitest before building the executable",
    )
    args = parser.parse_args()

    ensure_deps()
    if args.with_tests:
        run_tests()
    build_frontend(skip_frontend_build=args.skip_frontend_build)
    ensure_icon()
    exe = build_exe(onefile=args.onefile)
    print("\nExecutable Build Complete.")
    print(f"Executable Path: {exe}")

    if args.inno:
        build_inno_installer()


if __name__ == "__main__":
    main()
