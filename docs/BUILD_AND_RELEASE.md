# Building & Releasing Movie Night Desktop

## 1. Pre-Release Checks

Run both Python and Frontend test suites plus the TypeScript/Vite production build:

```bash
python -m pytest -v
npm --prefix frontend run test
npm --prefix frontend run build
```

---

## 2. Building the Standalone Executable (`MovieNight.exe`)

Using `scripts/build_exe.py`:

```bash
# Full pipeline: install build deps, run tests, build frontend, bundle one-file .exe
python scripts/build_exe.py --with-tests --onefile
```

### Build Flags

| Flag | Description |
| :--- | :--- |
| `--onefile` | Produces a single standalone `dist/MovieNight.exe` (~26 MB) |
| `--skip-frontend-build` | Reuses an existing `frontend/dist/` folder |
| `--with-tests` | Runs `pytest` and `vitest run` before bundling |
| `--inno` | Compiles the Inno Setup installer after building `MovieNight.exe` |

### Why the `.exe` stays compact (~26 MB)

`packaging/pyinstaller/MovieNight.spec` and `scripts/build_exe.py` explicitly collect `curl_cffi` and `certifi` while excluding unused GUI/scientific backends (`PySide6`, `shiboken6`, `PyQt5`, `PyQt6`, `qtpy`, `tkinter`, `numpy`, `scipy`, `matplotlib`, `PIL`, `cefpython3`), keeping only `pythonnet` + Edge WebView2.

---

## 3. Building the Windows Installer (Inno Setup 6)

1. Install [Inno Setup 6](https://jrsoftware.org/isdl.php).
2. Run:

```bash
python scripts/build_exe.py --with-tests --onefile --inno
```

Or use the interactive batch script:

```cmd
scripts\build_all.bat
```

The installer will be generated at:
`dist/installer/MovieNight_Desktop_Setup_v0.2.0.exe`

Installer visual assets (`wizard_banner.bmp`, `wizard_small.bmp`, `icon.ico`) live in `packaging/assets/` and are wired in `packaging/inno/setup_installer.iss`.

---

## 4. Version Bump Checklist

When preparing a new release version (e.g. `0.2.0` → `0.3.0`), update:
1. `pyproject.toml` (`version`)
2. `src/movienight/config.py` (`APP_VERSION`)
3. `frontend/package.json` (`version`)
4. `frontend/src/services/configService.ts` (`CURRENT_APP_VERSION`)
5. `packaging/inno/setup_installer.iss` (`#define MyAppVersion`)
6. `scripts/build_all.bat` (installer output banner path)
