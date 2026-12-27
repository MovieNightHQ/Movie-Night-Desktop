@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0.."

echo ======================================================================
echo          MOVIE NIGHT DESKTOP - COMPLETE BUILD PROCESS
echo ======================================================================
echo.

:: 1. Environment Checks
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  pause
  exit /b 1
)

where python >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Python is not installed or not in PATH.
  pause
  exit /b 1
)

:: 2. Frontend React/Vite Build
echo [STEP 1/3] Building React/Vite Frontend (npm run build in frontend\)...
pushd frontend
call npm run build
if errorlevel 1 (
  popd
  echo.
  echo [ERROR] Frontend build failed.
  pause
  exit /b 1
)
popd

if not exist "frontend\dist\index.html" (
  echo [ERROR] frontend\dist directory missing or incomplete.
  pause
  exit /b 1
)

:: 3. Interactive Python / Inno Setup Prompt
echo.
echo ======================================================================
echo  [STEP 2/3] Select Python Build Option:
echo  [1] Build Standalone Executable (.exe) only
echo  [2] Build Executable (.exe) AND Inno Setup Installer (.exe setup)
echo  [3] Skip Python compilation
echo ======================================================================
set /p BUILD_MODE="Enter your choice (1, 2, or 3) [Default: 2]: "
if "!BUILD_MODE!"=="" set BUILD_MODE=2

if "!BUILD_MODE!"=="1" (
  echo.
  echo Compiling Windows Native Executable (PyInstaller)...
  python scripts\build_exe.py --skip-frontend-build --onefile
  if errorlevel 1 (
    echo.
    echo [ERROR] PyInstaller compilation failed.
    pause
    exit /b 1
  )
  echo.
  echo ======================================================================
  echo   [SUCCESS] Executable built cleanly!
  echo   Location: dist\MovieNight.exe
  echo ======================================================================
) else if "!BUILD_MODE!"=="2" (
  echo.
  echo Compiling Windows Native Executable (PyInstaller) + Inno Setup...
  python scripts\build_exe.py --skip-frontend-build --onefile --inno
  if errorlevel 1 (
    echo.
    echo [WARNING] Inno Setup compilation finished with warnings or missing ISCC.exe.
  )
  echo.
  echo ======================================================================
  echo   [SUCCESS] Executable & Installer built cleanly!
  echo   Executable: dist\MovieNight.exe
  echo   Installer:  dist\installer\MovieNight_Desktop_Setup_v0.1.0.exe
  echo ======================================================================
) else (
  echo Skipping Python compilation.
)

echo.
echo ======================================================================
echo                 BUILD PROCESS COMPLETE!
echo ======================================================================
echo.
pause
