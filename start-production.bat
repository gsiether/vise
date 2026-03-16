@echo off
cd /d "%~dp0"

echo.
echo ========================================
echo   Vise - Production Build
echo ========================================
echo.

echo Step 1: Stopping any running Node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo Step 2: Cleaning and building...
if exist .next rmdir /s /q .next
call npm run build
if errorlevel 1 (
    echo.
    echo BUILD FAILED! Run "npm install" first.
    pause
    exit /b 1
)

echo.
echo Step 3: Starting server...
echo.
echo ========================================
echo   Open:  http://localhost:3000
echo ========================================
echo.

call npm start
