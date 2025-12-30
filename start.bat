@echo off
echo.
echo ========================================
echo   ET-PMIS Node.js Server
echo   Membership Information System
echo ========================================
echo.

REM Check if Node.js is available
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Check if package.json exists
if not exist package.json (
    echo ❌ package.json not found!
    echo Please make sure you're in the correct directory.
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo 📦 Installing dependencies...
    npm install
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to install dependencies!
        pause
        exit /b 1
    )
)

REM Initialize database if it doesn't exist
if not exist data\etpmis.db (
    echo 🗄️  Initializing database...
    npm run init
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to initialize database!
        pause
        exit /b 1
    )
)

echo 🚀 Starting ET-PMIS server...
echo.
npm start

pause