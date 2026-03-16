@echo off
cd /d "%~dp0"

echo.
echo ========================================
echo   Vise - Financial App
echo ========================================
echo.

echo Step 1: Stopping any running Node processes...
taskkill /F /IM node.exe 2>nul
if errorlevel 1 (
  echo    (No Node processes were running)
) else (
  echo    Stopped. Waiting 2 seconds...
  timeout /t 2 /nobreak >nul
)

echo.
echo Step 2: Cleaning build cache...
if exist .next rmdir /s /q .next
if exist node_modules\.cache rmdir /s /q node_modules\.cache
timeout /t 1 /nobreak >nul

echo.
echo Step 3: Starting dev server...
echo.
echo ========================================
echo   Open:  http://localhost:3000
echo   Demo:  http://localhost:3000/demo
echo   Record: http://localhost:3000/demo/record
echo ========================================
echo.
echo Press Ctrl+C to stop.
echo.

call npm run dev
