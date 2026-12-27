@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0.."

echo ===================================================
echo     MOVIE NIGHT DESKTOP - EXECUTABLE BUILDER
echo ===================================================
echo.

where python >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Python was not found in PATH. Install Python 3.10+ and try again.
  pause
  exit /b 1
)

echo Select Build Option:
echo   [1] Build Standalone Executable (.exe) only
echo   [2] Build Executable (.exe) AND Inno Setup Installer (.exe setup)
echo   [3] Exit
echo.
set /p CHOICE="Enter choice (1, 2, or 3) [Default: 2]: "
if "!CHOICE!"=="" set CHOICE=2

if "!CHOICE!"=="1" (
  echo.
  echo Building PyInstaller Executable...
  python scripts\build_exe.py --skip-frontend-build --onefile
  if errorlevel 1 (
    echo.
    echo [ERROR] PyInstaller Build failed.
    pause
    exit /b 1
  )
  echo.
  echo ===================================================
  echo   PyInstaller Build Finished Successfully!
  echo   Executable: dist\MovieNight.exe
  echo ===================================================
) else if "!CHOICE!"=="2" (
  echo.
  echo Building PyInstaller Executable + Inno Setup Installer...
  python scripts\build_exe.py --skip-frontend-build --onefile --inno
  if errorlevel 1 (
    echo.
    echo [WARNING] Build finished with warnings or missing ISCC.exe.
  )
  echo.
  echo ===================================================
  echo   Build Process Finished Successfully!
  echo   Executable: dist\MovieNight.exe
  echo   Installer:  dist\installer\MovieNight_Desktop_Setup_v0.1.0.exe
  echo ===================================================
) else (
  echo Skipping build process.
)

echo.
echo All Done!
pause
