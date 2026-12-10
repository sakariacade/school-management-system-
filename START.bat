@echo off
title Dugsi Academy - School Management System
color 0A
echo.
echo  ==============================================
echo   DUGSI ACADEMY - School Management System
echo  ==============================================
echo.

:: Check if already running on port 5000
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }" >nul 2>&1
if %errorlevel% equ 0 (
    echo  [OK] Website-ku wuu shaqaynayaa - Browser-ka ayaa furmaya...
    start http://localhost:5000
    timeout /t 2 /nobreak >nul
    exit /b 0
)

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERROR] Node.js is not installed! Download from: https://nodejs.org
    pause
    exit /b 1
)

:: Install backend packages only if missing
if not exist "%~dp0backend\node_modules" (
    echo  Installing backend packages...
    cd /d "%~dp0backend"
    call npm install --silent
)

:: Build frontend if dist missing
if not exist "%~dp0frontend\dist\index.html" (
    if not exist "%~dp0frontend\node_modules" (
        echo  Installing frontend packages...
        cd /d "%~dp0frontend"
        call npm install --silent
    )
    echo  Building website...
    cd /d "%~dp0frontend"
    call npm run build
)

echo.
echo  Website-ka ayaa furmaya: http://localhost:5000
echo  Security: Bcrypt Auth + Dynamic Permissions
echo.

start "Dugsi Academy Server" /min cmd /k "cd /d %~dp0backend && node server.js"
timeout /t 2 /nobreak >nul
start http://localhost:5000
exit /b 0
