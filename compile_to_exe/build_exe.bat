@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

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

echo Building PyInstaller Executable...
python build_exe.py --skip-next-build --onefile
if errorlevel 1 (
  echo.
  echo [ERROR] PyInstaller Build failed.
  pause
  exit /b 1
)

echo.
echo ===================================================
echo   PyInstaller Build Finished Successfully!
echo   Executable: compile_to_exe\dist\MovieNight.exe
echo ===================================================
echo.

set /p MAKE_INNO="Do you want to compile the Inno Setup Installer (.exe setup)? [Y/N]: "
if /i "!MAKE_INNO!"=="Y" (
  echo.
  echo Compiling Inno Setup Installer...
  python build_exe.py --skip-next-build --onefile --inno
) else (
  echo Skipping Inno Setup Installer generation.
)

echo.
echo All Done!
pause
