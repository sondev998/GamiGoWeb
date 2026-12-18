@echo off
setlocal
pushd "%~dp0"
if errorlevel 1 exit /b 1

if not defined GAMIGO_API_URL set "GAMIGO_API_URL=https://moral-darkslateblue-bear-43.hostingersite.com"
if not defined HOST set "HOST=127.0.0.1"
if not defined PORT set "PORT=3002"
if not defined ORIGIN set "ORIGIN=http://127.0.0.1:%PORT%"

call npm.cmd ls --depth=0 >nul 2>&1
if not errorlevel 1 goto :build
echo Installing web dependencies...
call npm.cmd ci --cache "%~dp0.npm-cache" --no-audit --no-fund
if errorlevel 1 goto :failed

:build
call npm.cmd run build
if errorlevel 1 goto :failed
if /i "%~1"=="--build-only" (
  echo [OK] Build completed. Output: build-web
  popd
  exit /b 0
)
echo GamiGo API: %GAMIGO_API_URL%
echo Open http://127.0.0.1:%PORT% in your browser.
echo Keep this window open. Press Ctrl+C to stop.
call npm.cmd start
if errorlevel 1 goto :failed
popd
exit /b 0

:failed
echo [ERROR] Failed to start GamiGoWeb.
popd
if /i not "%~1"=="--build-only" pause
exit /b 1
