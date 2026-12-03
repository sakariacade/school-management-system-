@echo off
title Dugsi Academy - Setup & Start
color 0A
echo.
echo  ==============================================
echo   DUGSI ACADEMY - School Management System
echo  ==============================================
echo.

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERROR] Node.js is not installed!
    echo  Download from: https://nodejs.org
    pause
    exit /b 1
)
echo  [OK] Node.js found

:: Check MySQL
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  [WARN] MySQL command not in PATH - make sure MySQL is running
) else (
    echo  [OK] MySQL found
)

echo.
echo  Installing backend packages...
cd /d "%~dp0backend"
call npm install --silent
if %errorlevel% neq 0 (
    echo  [ERROR] Backend npm install failed
    pause
    exit /b 1
)
echo  [OK] Backend packages installed

echo.
echo  Installing frontend packages...
cd /d "%~dp0frontend"
call npm install --silent
if %errorlevel% neq 0 (
    echo  [ERROR] Frontend npm install failed
    pause
    exit /b 1
)
echo  [OK] Frontend packages installed

echo.
echo  ==============================================
echo   Starting servers...
echo  ==============================================
echo.
echo  Backend  : http://localhost:5000
echo  Frontend : http://localhost:5173
echo.
echo  Login    : admin / admin123
echo.

:: Start backend in new window
start "Dugsi Backend" cmd /k "cd /d %~dp0backend && npm run dev"

:: Wait 3 seconds for backend to start
timeout /t 3 /nobreak >nul

:: Start frontend in new window
start "Dugsi Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

:: Wait 5 seconds then open browser
timeout /t 5 /nobreak >nul
start http://localhost:5173

echo.
echo  Both servers are running in separate windows.
echo  Browser should open automatically.
echo.
pause
