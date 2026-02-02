#!/bin/bash
# ============================================
# AI Product Manager - Quick Setup Script (Unix/Mac)
# ============================================

echo ""
echo "========================================"
echo "AI Product Manager - Quick Setup"
echo "========================================"
echo ""

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "[ERROR] pnpm is not installed!"
    echo "Please install pnpm first: npm install -g pnpm"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed!"
    echo "Please install Node.js from: https://nodejs.org/"
    exit 1
fi

echo "[STEP 1/6] Installing dependencies..."
pnpm install
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to install dependencies"
    exit 1
fi

echo ""
echo "[STEP 2/6] Setting up environment variables..."

# Check if .env files exist, if not copy from examples
if [ ! -f "apps/api/.env" ]; then
    echo "Creating apps/api/.env from example..."
    cp "apps/api/.env.example" "apps/api/.env"
    echo "[WARNING] Please edit apps/api/.env with your configuration!"
else
    echo "apps/api/.env already exists"
fi

if [ ! -f "apps/web/.env.local" ]; then
    echo "Creating apps/web/.env.local from example..."
    cp "apps/web/.env.example" "apps/web/.env.local"
    echo "[WARNING] Please edit apps/web/.env.local with your configuration!"
else
    echo "apps/web/.env.local already exists"
fi

echo ""
echo "[STEP 3/6] Checking environment configuration..."
echo ""
echo "IMPORTANT: Before proceeding, ensure you have:"
echo "  1. Database URL configured in apps/api/.env"
echo "     (Get free PostgreSQL from: neon.tech or supabase.com)"
echo ""
echo "  2. AI Provider configured in apps/api/.env"
echo "     (RECOMMENDED: Groq - https://console.groq.com)"
echo ""
echo "  3. JWT secrets set in apps/api/.env"
echo ""

read -p "Have you configured the .env files? (y/n): " CONTINUE
if [ "$CONTINUE" != "y" ] && [ "$CONTINUE" != "Y" ]; then
    echo ""
    echo "Please configure the .env files and run this script again."
    echo "See SETUP_GUIDE.md for detailed instructions."
    exit 0
fi

echo ""
echo "[STEP 4/6] Generating Prisma Client..."
pnpm --filter api prisma generate
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to generate Prisma client"
    exit 1
fi

echo ""
echo "[STEP 5/6] Running database migrations..."
pnpm --filter api prisma migrate deploy
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to run migrations"
    echo "Make sure your DATABASE_URL is configured correctly!"
    exit 1
fi

echo ""
echo "[STEP 6/6] Setup complete!"
echo ""
echo "========================================"
echo "Setup Complete! 🎉"
echo "========================================"
echo ""
echo "To start the application:"
echo "  pnpm dev"
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:4000"
echo ""
echo "For detailed instructions, see SETUP_GUIDE.md"
echo ""
