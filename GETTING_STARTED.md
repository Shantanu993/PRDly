# 🚀 Getting Started - AI Product Manager

Welcome! This guide will help you get the project running in **under 10 minutes**.

## ⚠️ IMPORTANT: Tambo AI is MANDATORY

This is a **Tambo-organized hackathon** project. Tambo AI integration is **COMPULSORY and ELEMENTAL**. You must get a Tambo API key to use this project.

**Get your Tambo API key:** https://tambo.co/dashboard

---

## 📋 What You'll Need

- ✅ 10 minutes of your time
- ✅ Node.js 20+ ([Download](https://nodejs.org/))
- ✅ A free database account (Neon, Supabase, or local)
- ✅ **Tambo API key** ([Get here](https://tambo.co/dashboard)) - **REQUIRED**
- ✅ No credit card required!

---

## 🎯 Quick Start (3 Steps)

### Step 1: Install Dependencies (2 min)

```bash
# Install pnpm if you don't have it
npm install -g pnpm

# Install project dependencies
pnpm install
```

### Step 2: Setup Services (5 min)

#### A) Database - Choose ONE:

**Option 1: Neon (Recommended)**

1. Go to [neon.tech](https://neon.tech/)
2. Sign up with GitHub (free, no credit card)
3. Create project → Copy connection string
4. Looks like: `postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb`

**Option 2: Supabase**

1. Go to [supabase.com](https://supabase.com/)
2. Sign up → New Project
3. Settings → Database → Connection String (URI)

**Option 3: Local PostgreSQL**

```bash
docker run --name postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
```

#### B) AI Provider - Tambo (MANDATORY):

**Tambo AI Setup (Required for this Hackathon)**

1. Go to [tambo.co/dashboard](https://tambo.co/dashboard/)
2. Create an account or sign in
3. Generate/copy your API key
4. You will add this to `.env` as `TAMBO_API_KEY`
5. **This is MANDATORY** - without Tambo, the project cannot function

### Step 3: Configure & Run (3 min)

#### Windows:

```bash
# Run automated setup
setup.bat

# Or manual setup:
copy apps\api\.env.example apps\api\.env
copy apps\web\.env.example apps\web\.env.local
# Edit the .env files with your credentials
pnpm --filter api prisma migrate deploy
pnpm dev
```

#### Mac/Linux:

```bash
# Run automated setup
bash setup.sh

# Or manual setup:
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
# Edit the .env files with your credentials
pnpm --filter api prisma migrate deploy
pnpm dev
```

---

## 🔧 Configuration Files

### `apps/api/.env` (Backend)

**REQUIRED Configuration:**

```env
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:3000

# Database - Paste your connection string from Step 2A
DATABASE_URL=postgresql://user:password@host:5432/database

# JWT Secrets - Use any random strings (or generate with: openssl rand -base64 32)
JWT_SECRET=change-this-to-any-random-secret-string-123
JWT_REFRESH_SECRET=change-this-to-another-random-string-456
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# MANDATORY: Tambo AI - From Step 2B
# This is REQUIRED for the project to work
TAMBO_API_KEY=tambo_your_actual_api_key_from_tambo_dashboard

# Optional: Stripe (leave blank to disable subscriptions)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

⚠️ **IMPORTANT:** Without a valid `TAMBO_API_KEY`, the AI features will not work.

### `apps/web/.env.local` (Frontend)

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:4000/api

# Optional: Stripe public key (leave blank to disable payment UI)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

---

## ✅ Verification

After running `pnpm dev`, you should see:

```
✓ Backend running on http://localhost:4000
✓ Frontend running on http://localhost:3000
```

### Test the application:

1. Open http://localhost:3000
2. Click "Register" → Create account
3. Create new project
4. Answer AI questions
5. See generated PRD!

---

## 📚 Detailed Guides

- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Complete setup walkthrough
- **[AI_PROVIDER_SETUP.md](AI_PROVIDER_SETUP.md)** - Detailed AI provider setup
- **[README.md](README.md)** - Project documentation

---

## 🐛 Troubleshooting

### "Cannot connect to database"

- ✅ Check `DATABASE_URL` is correct
- ✅ Verify your IP is whitelisted (Neon/Supabase dashboard)
- ✅ Test connection: `pnpm --filter api prisma db pull`

### "AI generation not working"

- ✅ Verify `AI_PROVIDER` matches your chosen service
- ✅ Check API key is correct (no extra spaces)
- ✅ For Ollama: ensure `ollama serve` is running
- ✅ Check backend terminal for error messages

### "Port already in use"

```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:4000 | xargs kill
```

### "Module not found"

```bash
# Clean reinstall
pnpm clean
rm -rf node_modules
pnpm install
```

### "Prisma Client not generated"

```bash
pnpm --filter api prisma generate
```

---

## 🎓 Usage Tips

### Create Better PRDs:

1. Provide detailed product ideas
2. Answer AI questions thoroughly
3. Use the edit feature to refine sections
4. Export PRDs as markdown

### Recommended AI Models:

**For Quality:**

- Groq: `llama-3.3-70b-versatile`
- Together: `meta-llama/Llama-3-70b-chat-hf`

**For Speed:**

- Groq: `llama-3.1-8b-instant`
- Ollama: `llama3.2:3b`

**For Local/Privacy:**

- Ollama: `llama3.1:8b` (best overall)
- Ollama: `phi3:mini` (fastest)

---

## 🔐 Environment Variables Quick Reference

| Variable            | Required?     | Get From         | Example             |
| ------------------- | ------------- | ---------------- | ------------------- |
| `DATABASE_URL`      | ✅ Yes        | Neon/Supabase    | `postgresql://...`  |
| `JWT_SECRET`        | ✅ Yes        | Generate random  | Any 32+ char string |
| `AI_PROVIDER`       | ✅ Yes        | Choose one       | `groq` or `ollama`  |
| `GROQ_API_KEY`      | If using Groq | console.groq.com | `gsk_...`           |
| `STRIPE_SECRET_KEY` | ❌ No         | stripe.com       | Leave blank         |

---

## 🚀 Development Commands

```bash
# Start everything
pnpm dev

# Start backend only
pnpm api:dev

# Start frontend only
pnpm web:dev

# Database management
pnpm --filter api prisma studio        # Visual editor
pnpm --filter api prisma migrate dev   # Create migration
pnpm --filter api prisma generate      # Regenerate client

# Code quality
pnpm lint                              # Lint all
pnpm typecheck                         # Type check
pnpm build                             # Build for prod
```

---

## 🎉 You're Ready!

Everything configured? Great!

```bash
pnpm dev
```

Visit **http://localhost:3000** and start building PRDs!

---

## 💡 Pro Tips

1. **Use Ollama for unlimited local testing** - No API limits!
2. **Keep Groq for production** - Faster inference
3. **Enable Stripe test mode** - Practice subscriptions for free
4. **Use Prisma Studio** - Visual database editor (`pnpm --filter api prisma studio`)
5. **Check the logs** - Backend terminal shows AI generation progress

---

## 🤝 Need Help?

1. Check detailed guides (SETUP_GUIDE.md, AI_PROVIDER_SETUP.md)
2. Review error messages in terminal
3. Verify .env configuration
4. Test database connection
5. Ensure AI service is accessible

**Common Issues:**

- Database: Usually connection string or IP whitelist
- AI: Usually wrong API key or provider mismatch
- Frontend: Usually wrong API URL

---

## 📦 Project Structure

```
ai-product-manager/
├── apps/
│   ├── api/              # Express backend
│   └── web/              # Next.js frontend
├── packages/
│   └── shared/           # Shared types
├── setup.bat             # Windows setup script
├── setup.sh              # Unix setup script
├── GETTING_STARTED.md    # This file
├── SETUP_GUIDE.md        # Detailed setup
└── AI_PROVIDER_SETUP.md  # AI setup details
```

---

**Happy Building! 🚀**

Questions? Check the detailed guides or review the terminal logs for specific error messages.
