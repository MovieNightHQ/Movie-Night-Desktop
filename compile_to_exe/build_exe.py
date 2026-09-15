"""
Build Movie Night Desktop as a Windows .exe and optional Inno Setup installer.

Usage (from this folder):
    python build_exe.py

Optional:
    python build_exe.py --skip-next-build   # use existing compile_to_exe/out
    python build_exe.py --onefile           # single-file exe (slower startup)
    python build_exe.py --inno              # also compile Inno Setup installer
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
DIST = HERE / "dist"
BUILD = HERE / "build"


def run(cmd: list[str], cwd: Path | None = None) -> None:
    print(f"\n> {' '.join(cmd)}")
    subprocess.check_call(cmd, cwd=str(cwd or HERE))


def ensure_deps() -> None:
    run([sys.executable, "-m", "pip", "install", "-r", str(HERE / "requirements.txt")])


def copy_next_export(skip_next_build: bool) -> None:
    src_out = ROOT / "out"
    dest_out = HERE / "out"

    if not skip_next_build:
        package_json = ROOT / "package.json"
        if package_json.exists():
            npm = shutil.which("npm.cmd") or shutil.which("npm")
            if not npm:
                raise SystemExit(
                    "npm was not found. Install Node.js or pass --skip-next-build."
                )
            run([npm, "run", "build"], cwd=ROOT)

    if src_out.is_dir() and (src_out / "index.html").is_file():
        if dest_out.resolve() != src_out.resolve():
            if dest_out.exists():
                shutil.rmtree(dest_out)
            print(f"\nCopying Next.js export: {src_out} -> {dest_out}")
            shutil.copytree(src_out, dest_out)
    elif not (dest_out / "index.html").is_file():
        raise SystemExit(
            f"No Next.js export found.\nLooked for {src_out / 'index.html'} and {dest_out / 'index.html'}.\n"
            "Run `npm run build` in the project root first."
        )


def ensure_icon() -> None:
    icon = HERE / "icon.ico"
    if icon.exists():
        return
    png_candidates = [
        HERE / "out" / "favicon.png",
        ROOT / "public" / "favicon.png",
        ROOT / "app" / "favicon.png",
    ]
    png = next((p for p in png_candidates if p.is_file()), None)
    if not png:
        print("No favicon.png found; the exe will use the default icon.")
        return
    try:
        from PIL import Image

        img = Image.open(png).convert("RGBA")
        img.save(icon, sizes=[(16, 16), (32, 32), (48, 48), (256, 256)])
        print(f"Created {icon} from {png}")
    except Exception as exc:
        print(f"Could not convert favicon to icon.ico ({exc})")


def build_exe(onefile: bool) -> Path:
    if BUILD.exists():
        shutil.rmtree(BUILD)
    if DIST.exists():
        shutil.rmtree(DIST)

    pyinstaller = [sys.executable, "-m", "PyInstaller"]
    if onefile:
        icon = HERE / "icon.ico"
        cmd = pyinstaller + [
            "--noconfirm",
            "--clean",
            "--onefile",
            "--windowed",
            "--name",
            "MovieNight",
            "--add-data",
            f"out{';' if sys.platform == 'win32' else ':'}out",
            str(HERE / "main.py"),
        ]
        if icon.exists():
            cmd.extend(
                [
                    "--icon",
                    str(icon),
                    "--add-data",
                    f"icon.ico{';' if sys.platform == 'win32' else ':'}" + ".",
                ]
            )
        run(cmd, cwd=HERE)
        exe = DIST / "MovieNight.exe"
    else:
        run(
            pyinstaller
            + ["--noconfirm", "--clean", str(HERE / "MovieNight.spec")],
            cwd=HERE,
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
    iss = HERE / "setup_installer.iss"
    if not iss.is_file():
        print(f"\nInno setup file {iss} not found.")
        return None

    iscc = find_iscc()
    if not iscc:
        print("\nInno Setup Compiler (ISCC.exe) was not found on your system.")
        print(
            "Please download Inno Setup 6 from https://jrsoftware.org/isdl.php to compile .exe setup installers."
        )
        return None

    print(f"\nCompiling Inno Setup Installer using {iscc} ...")
    run([str(iscc), str(iss)], cwd=HERE)
    installer_out = HERE / "dist" / "installer" / "MovieNight_Desktop_Setup_v0.1.0.exe"
    if installer_out.is_file():
        print(f"\nInstaller generated successfully: {installer_out}")
        return installer_out
    return None


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Convert Movie Night Desktop to a Windows .exe"
    )
    parser.add_argument(
        "--skip-next-build",
        action="store_true",
        help="Skip npm run build and use the existing out folder",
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
    args = parser.parse_args()

    ensure_deps()
    copy_next_export(skip_next_build=args.skip_next_build)
    ensure_icon()
    exe = build_exe(onefile=args.onefile)
    print("\nExecutable Build Complete.")
    print(f"Executable Path: {exe}")

    if args.inno:
        build_inno_installer()


if __name__ == "__main__":
    main()
