# Complete Setup Guide - AI Product Manager

This guide will help you set up and run the project locally using **FREE** services only.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Step 1: Install Dependencies](#step-1-install-dependencies)
- [Step 2: Setup Free Database (Online)](#step-2-setup-free-database-online)
- [Step 3: Setup Free AI Service (OpenAI Alternative)](#step-3-setup-free-ai-service-openai-alternative)
- [Step 4: Configure Environment Variables](#step-4-configure-environment-variables)
- [Step 5: Initialize Database](#step-5-initialize-database)
- [Step 6: Run the Application](#step-6-run-the-application)
- [Optional: Stripe Setup](#optional-stripe-setup)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before starting, ensure you have:

- **Node.js 20+** - Download from [nodejs.org](https://nodejs.org/)
- **pnpm 8.15.0+** - Install with: `npm install -g pnpm`
- **Git** - Download from [git-scm.com](https://git-scm.com/)

To verify installations:

```bash
node --version  # Should be v20.0.0 or higher
pnpm --version  # Should be 8.15.0 or higher
```

---

## Step 1: Install Dependencies

```bash
# Navigate to project root
cd "e:\Software Development\Personal Projects\Hackathons\0. UI Strikes"

# Install all dependencies
pnpm install
```

This will install dependencies for:

- Root workspace
- Frontend (`apps/web`)
- Backend (`apps/api`)
- Shared packages (`packages/shared`)

---

## Step 2: Setup Free Database (Online)

You have several **FREE** options for PostgreSQL hosting:

### Option A: Neon (Recommended - Easiest)

1. Go to [neon.tech](https://neon.tech/)
2. Sign up with GitHub (free)
3. Create a new project
4. Copy the connection string (looks like: `postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb`)
5. Save this - you'll need it for environment variables

**Free Tier:** 500MB storage, 1 project

### Option B: Supabase

1. Go to [supabase.com](https://supabase.com/)
2. Sign up with GitHub (free)
3. Create a new project
4. Go to Project Settings → Database
5. Copy the "Connection string" (URI mode)
6. Replace `[YOUR-PASSWORD]` with your database password

**Free Tier:** 500MB database, 2 projects

### Option C: Railway

1. Go to [railway.app](https://railway.app/)
2. Sign up with GitHub (free)
3. Click "New Project" → "Provision PostgreSQL"
4. Go to PostgreSQL service → Variables tab
5. Copy the `DATABASE_URL` value

**Free Tier:** $5 credit/month (500 hours)

### Option D: ElephantSQL (Being deprecated but still works)

1. Go to [elephantsql.com](https://www.elephantsql.com/)
2. Sign up (free)
3. Create new instance → Choose "Tiny Turtle" (free)
4. Copy the URL from instance details

**Free Tier:** 20MB storage (limited but good for testing)

---

## Step 3: Setup Free AI Service (OpenAI Alternative)

Since you can't use OpenAI, here are **FREE** alternatives:

### Option A: Groq (Recommended - Fast & Free)

1. Go to [console.groq.com](https://console.groq.com/)
2. Sign up with Google/GitHub (free)
3. Go to API Keys → Create API Key
4. Copy your API key (starts with `gsk_...`)

**Free Tier:** 14,400 requests/day with fast inference

**Supported Models:**

- `llama-3.3-70b-versatile` (recommended)
- `mixtral-8x7b-32768`
- `gemma2-9b-it`

### Option B: Hugging Face Inference API

1. Go to [huggingface.co](https://huggingface.co/)
2. Sign up (free)
3. Go to Settings → Access Tokens
4. Create new token with "read" permission
5. Copy your token (starts with `hf_...`)

**Free Tier:** Rate-limited but functional

### Option C: Ollama (Run Models Locally - No API Key Needed!)

**Best for:** No internet dependency, complete privacy

1. Install Ollama from [ollama.ai](https://ollama.ai/)
2. Run in terminal:

```bash
ollama pull llama3.1:8b
ollama serve
```

3. Your local API is at `http://localhost:11434`
4. No API key needed!

**Pros:** Free forever, no rate limits, works offline
**Cons:** Requires decent hardware (8GB+ RAM recommended)

### Option D: Together AI

1. Go to [together.ai](https://www.together.ai/)
2. Sign up (free)
3. Go to API Keys → Create key
4. Copy your API key

**Free Tier:** $25 free credits

---

## Step 4: Configure Environment Variables

### Backend Environment (`apps/api/.env`)

Create the file and configure:

```bash
# Copy example file
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env`:

```env
# Server Configuration
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:3000

# Database (Use connection string from Step 2)
DATABASE_URL=postgresql://user:password@host:5432/database

# JWT Secrets (Generate random strings)
# Windows: Use any online JWT secret generator or paste random strings
JWT_SECRET=your-super-secret-jwt-key-change-this-123456789
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-987654321
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# AI Service - Choose ONE based on Step 3:

# If using Groq:
GROQ_API_KEY=gsk_your_groq_api_key_here
AI_PROVIDER=groq
AI_MODEL=llama-3.3-70b-versatile

# OR if using Hugging Face:
# HUGGINGFACE_API_KEY=hf_your_huggingface_token_here
# AI_PROVIDER=huggingface
# AI_MODEL=meta-llama/Meta-Llama-3-8B-Instruct

# OR if using Ollama (local):
# AI_PROVIDER=ollama
# AI_MODEL=llama3.1:8b
# OLLAMA_BASE_URL=http://localhost:11434

# OR if using Together AI:
# TOGETHER_API_KEY=your_together_api_key_here
# AI_PROVIDER=together
# AI_MODEL=meta-llama/Llama-3-70b-chat-hf

# Stripe - OPTIONAL (leave empty to disable subscriptions)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_STARTER_MONTHLY=
STRIPE_PRICE_PROFESSIONAL_MONTHLY=
STRIPE_STARTER_PRODUCT_ID=
STRIPE_PROFESSIONAL_PRODUCT_ID=

# Tambo AI - OPTIONAL (if you want to use Tambo specifically)
# Get free API key from https://tambo.co
TAMBO_API_KEY=

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend Environment (`apps/web/.env.local`)

Create the file:

```bash
# Copy example file
cp apps/web/.env.example apps/web/.env.local
```

Edit `apps/web/.env.local`:

```env
# API URL (Backend)
NEXT_PUBLIC_API_URL=http://localhost:4000/api

# Tambo AI - OPTIONAL (only if using Tambo)
NEXT_PUBLIC_TAMBO_API_KEY=

# Stripe - OPTIONAL (leave empty to disable payment UI)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

---

## Step 5: Initialize Database

Run database migrations:

```bash
# Make sure you're in project root
cd "e:\Software Development\Personal Projects\Hackathons\0. UI Strikes"

# Run migrations
pnpm --filter api prisma migrate deploy

# Generate Prisma Client
pnpm --filter api prisma generate
```

Optional - Seed with test data:

```bash
pnpm --filter api prisma db seed
```

---

## Step 6: Run the Application

### Option A: Run Everything Together (Recommended)

```bash
# From project root
pnpm dev
```

This will start:

- Frontend at http://localhost:3000
- Backend at http://localhost:4000

### Option B: Run Separately (For debugging)

**Terminal 1 - Backend:**

```bash
pnpm api:dev
```

**Terminal 2 - Frontend:**

```bash
pnpm web:dev
```

### Access the Application

1. Open browser to http://localhost:3000
2. Register a new account
3. Start creating PRDs!

---

## Optional: Stripe Setup

If you want to test the subscription feature (Stripe has a test mode):

1. Go to [stripe.com](https://stripe.com/)
2. Sign up (free)
3. Stay in **Test Mode** (toggle in dashboard)
4. Get your test API keys from Developers → API Keys
5. Create products and prices in Products section
6. Update environment variables with test keys

**Test Mode:** Free forever, use test card `4242 4242 4242 4242`

---

## Troubleshooting

### Database Connection Issues

**Error:** `Can't reach database server`

- Check your database connection string is correct
- Ensure your IP is whitelisted (for Neon/Supabase)
- Test connection: `pnpm --filter api prisma db pull`

### Port Already in Use

```bash
# Windows - Kill process on port 4000
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Or change PORT in apps/api/.env to 4001
```

### Prisma Migration Errors

```bash
# Reset database (WARNING: Deletes all data)
pnpm --filter api prisma migrate reset

# Or force sync without migrations
pnpm --filter api prisma db push
```

### Module Not Found Errors

```bash
# Clean and reinstall
pnpm clean
rm -rf node_modules
pnpm install
```

### AI Generation Not Working

1. Check your AI provider API key is correct
2. Verify the AI_PROVIDER matches your chosen service
3. Check API rate limits (wait a few minutes)
4. For Ollama: ensure `ollama serve` is running
5. Check backend logs in terminal for specific errors

### Frontend Can't Reach Backend

- Ensure backend is running on http://localhost:4000
- Check `NEXT_PUBLIC_API_URL` in `apps/web/.env.local`
- Check for CORS errors in browser console

---

## Quick Reference

### Useful Commands

```bash
# Start everything
pnpm dev

# Start only backend
pnpm api:dev

# Start only frontend
pnpm web:dev

# Database management
pnpm --filter api prisma studio  # Visual DB editor
pnpm --filter api prisma migrate dev  # Create new migration
pnpm --filter api prisma generate  # Regenerate client

# Code quality
pnpm lint  # Lint all packages
pnpm typecheck  # Type check all packages
pnpm build  # Build for production
```

### Project Structure

```
apps/
├── api/          # Express backend (http://localhost:4000)
├── web/          # Next.js frontend (http://localhost:3000)
packages/
├── shared/       # Shared types and schemas
```

---

## Summary of Free Services

| Service            | Provider         | Free Tier           |
| ------------------ | ---------------- | ------------------- |
| **Database**       | Neon/Supabase    | 500MB               |
| **AI/LLM**         | Groq             | 14,400 requests/day |
| **Alternative AI** | Ollama           | Unlimited (local)   |
| **Payments**       | Stripe Test Mode | Unlimited testing   |

---

## Next Steps

1. ✅ Complete all setup steps above
2. ✅ Register an account at http://localhost:3000/register
3. ✅ Create your first project
4. ✅ Test the AI PRD generation
5. 🚀 Start customizing for your needs!

---

## Need Help?

- Check the [main README.md](README.md) for architecture details
- Review the STAGE\_\*\_PROGRESS.md files for development notes
- Check backend logs in terminal for errors
- Use `pnpm --filter api prisma studio` to inspect database

Happy coding! 🎉
