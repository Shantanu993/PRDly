@echo off
REM ============================================
REM AI Product Manager - Quick Setup Script
REM ============================================

echo.
echo ========================================
echo AI Product Manager - Quick Setup
echo ========================================
echo.

REM Check if pnpm is installed
where pnpm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] pnpm is not installed!
    echo Please install pnpm first: npm install -g pnpm
    pause
    exit /b 1
)

REM Check if Node.js is installed
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

echo [STEP 1/6] Installing dependencies...
call pnpm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [STEP 2/6] Setting up environment variables...

REM Check if .env files exist, if not copy from examples
if not exist "apps\api\.env" (
    echo Creating apps/api/.env from example...
    copy "apps\api\.env.example" "apps\api\.env"
    echo [WARNING] Please edit apps/api/.env with your configuration!
) else (
    echo apps/api/.env already exists
)

if not exist "apps\web\.env.local" (
    echo Creating apps/web/.env.local from example...
    copy "apps\web\.env.example" "apps\web\.env.local"
    echo [WARNING] Please edit apps/web/.env.local with your configuration!
) else (
    echo apps/web/.env.local already exists
)

echo.
echo [STEP 3/6] Checking environment configuration...
echo.
echo IMPORTANT: Before proceeding, ensure you have:
echo   1. Database URL configured in apps/api/.env
echo      (Get free PostgreSQL from: neon.tech or supabase.com)
echo.
echo   2. AI Provider configured in apps/api/.env
echo      (RECOMMENDED: Groq - https://console.groq.com)
echo.
echo   3. JWT secrets set in apps/api/.env
echo.

set /p CONTINUE="Have you configured the .env files? (y/n): "
if /i not "%CONTINUE%"=="y" (
    echo.
    echo Please configure the .env files and run this script again.
    echo See SETUP_GUIDE.md for detailed instructions.
    pause
    exit /b 0
)

echo.
echo [STEP 4/6] Generating Prisma Client...
call pnpm --filter api prisma generate
if %errorlevel% neq 0 (
    echo [ERROR] Failed to generate Prisma client
    pause
    exit /b 1
)

echo.
echo [STEP 5/6] Running database migrations...
call pnpm --filter api prisma migrate deploy
if %errorlevel% neq 0 (
    echo [ERROR] Failed to run migrations
    echo Make sure your DATABASE_URL is configured correctly!
    pause
    exit /b 1
)

echo.
echo [STEP 6/6] Setup complete!
echo.
echo ========================================
echo Setup Complete! 🎉
echo ========================================
echo.
echo To start the application:
echo   pnpm dev
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:4000
echo.
echo For detailed instructions, see SETUP_GUIDE.md
echo.
pause
