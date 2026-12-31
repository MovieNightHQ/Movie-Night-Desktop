# -*- mode: python ; coding: utf-8 -*-
import os
from PyInstaller.utils.hooks import collect_all, collect_data_files

ROOT = os.path.abspath(os.path.join(SPECPATH, "..", ".."))
ENTRY = os.path.join(ROOT, "src", "movienight", "main.py")
FRONTEND_DIST = os.path.join(ROOT, "frontend", "dist")
ICON_FILE = os.path.join(ROOT, "packaging", "assets", "icon.ico")

datas = [(FRONTEND_DIST, "dist")]
if os.path.isfile(ICON_FILE):
    datas.append((ICON_FILE, "."))

binaries = []
hiddenimports = [
    "movienight.config",
    "movienight.dev_server",
    "movienight.hls_downloader",
]

curl_datas, curl_bins, curl_hidden = collect_all("curl_cffi")
datas += curl_datas + collect_data_files("certifi")
binaries += curl_bins
hiddenimports += curl_hidden

excludes = [
    "PySide6",
    "shiboken6",
    "PyQt5",
    "PyQt6",
    "qtpy",
    "tkinter",
    "numpy",
    "scipy",
    "matplotlib",
    "PIL",
    "cefpython3",
]

a = Analysis(
    [ENTRY],
    pathex=[os.path.join(ROOT, "src")],
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=excludes,
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name="MovieNight",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=[ICON_FILE] if os.path.isfile(ICON_FILE) else None,
)
