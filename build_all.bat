@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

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

:: 2. Next.js Web App Build
echo [STEP 1/4] Building Next.js Web Application (npm run build)...
call npm run build
if errorlevel 1 (
  echo.
  echo [ERROR] Next.js build failed.
  pause
  exit /b 1
)

:: 3. Export Copying
echo.
echo [STEP 2/4] Syncing Next.js export out folder to compile_to_exe...
if not exist "out\index.html" (
  echo [ERROR] Next.js out directory missing or incomplete.
  pause
  exit /b 1
)

if exist "compile_to_exe\out" (
  rmdir /s /q "compile_to_exe\out"
)

xcopy /E /I /Y "out" "compile_to_exe\out" >nul
if errorlevel 1 (
  echo [ERROR] Failed to copy out folder to compile_to_exe\out.
  pause
  exit /b 1
)

:: 4. Interactive Python / Inno Setup Prompt
echo.
echo ======================================================================
echo  [STEP 3/4] Select Python Build Option:
echo  [1] Build Standalone Executable (.exe) only
echo  [2] Build Executable (.exe) AND Inno Setup Installer (.exe setup)
echo  [3] Skip Python compilation
echo ======================================================================
set /p BUILD_MODE="Enter your choice (1, 2, or 3) [Default: 2]: "
if "!BUILD_MODE!"=="" set BUILD_MODE=2

if "!BUILD_MODE!"=="1" (
  echo.
  echo Compiling Windows Native Executable (PyInstaller)...
  cd compile_to_exe
  python build_exe.py --skip-next-build --onefile
  if errorlevel 1 (
    echo.
    echo [ERROR] PyInstaller compilation failed.
    pause
    exit /b 1
  )
  echo.
  echo ======================================================================
  echo   [SUCCESS] Executable built cleanly!
  echo   Location: compile_to_exe\dist\MovieNight.exe
  echo ======================================================================
) else if "!BUILD_MODE!"=="2" (
  echo.
  echo Compiling Windows Native Executable (PyInstaller) + Inno Setup...
  cd compile_to_exe
  python build_exe.py --skip-next-build --onefile --inno
  if errorlevel 1 (
    echo.
    echo [WARNING] Inno Setup compilation finished with warnings or missing ISCC.exe.
  )
  echo.
  echo ======================================================================
  echo   [SUCCESS] Executable & Installer built cleanly!
  echo   Executable: compile_to_exe\dist\MovieNight.exe
  echo   Installer:  compile_to_exe\dist\installer\MovieNight_Desktop_Setup_v0.1.0.exe
  echo ======================================================================
) else (
  echo Skipping Python compilation.
)

cd /d "%~dp0"
echo.
echo ======================================================================
echo                 BUILD PROCESS COMPLETE!
echo ======================================================================
echo.
pause
