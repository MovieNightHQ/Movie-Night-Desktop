@echo off
cd /d "%~dp0.."

echo Starting Movie Night Desktop in DEV mode (Vite + PyWebView)...
python -m movienight --dev %*
