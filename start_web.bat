@echo off
setlocal
pushd "%~dp0"
if errorlevel 1 exit /b 1

if not defined GAMIGO_API_URL set "GAMIGO_API_URL=https://gamigodasboard.onrender.com"
if not defined HOST set "HOST=127.0.0.1"
if not defined PORT set "PORT=3002"
if not defined ORIGIN set "ORIGIN=http://127.0.0.1:%PORT%"

call npm.cmd ls --depth=0 >nul 2>&1
if not errorlevel 1 goto :build
echo Installing web dependencies...
call npm.cmd ci --cache "%~dp0.npm-cache" --no-audit --no-fund
if not "%errorlevel%"=="0" goto :install_failed

call npm.cmd ls --depth=0 >nul 2>&1
if not "%errorlevel%"=="0" goto :install_failed

:build
rem Keep generated files separate for each Windows account.
set "GAMIGO_LAUNCH_DIR="
for /f "tokens=2 delims=," %%I in ('whoami /user /fo csv /nh') do set "GAMIGO_LAUNCH_DIR=.gamigo-launch-%%~I"
if not defined GAMIGO_LAUNCH_DIR (
  echo [ERROR] Could not identify the Windows account for the build.
  goto :failed
)
call npm.cmd run build
if not "%errorlevel%"=="0" goto :failed
if /i "%~1"=="--build-only" (
  echo [OK] Build completed. Output: "%GAMIGO_LAUNCH_DIR%\build-web"
  popd
  exit /b 0
)
echo GamiGo API: %GAMIGO_API_URL%
echo Open http://127.0.0.1:%PORT% in your browser.
echo Keep this window open. Press Ctrl+C to stop.
node "%GAMIGO_LAUNCH_DIR%\build-web\index.js"
if not "%errorlevel%"=="0" goto :failed
popd
exit /b 0

:install_failed
echo [ERROR] Dependency installation failed. Build was not started.
echo Close other GamiGoWeb install/dev windows and retry.
goto :failed

:failed
echo [ERROR] Failed to start GamiGoWeb.
popd
if /i not "%~1"=="--build-only" pause
exit /b 1
