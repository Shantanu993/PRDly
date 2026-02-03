# Stage 6: Production Deployment Guide

This guide provides step-by-step instructions for deploying the AI Product Manager to production using Vercel (frontend) and Railway/Fly.io (backend).

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
3. [Backend Deployment (Railway)](#backend-deployment-railway)
4. [Backend Deployment (Fly.io)](#backend-deployment-flyio)
5. [Post-Deployment Verification](#post-deployment-verification)
6. [Monitoring & Maintenance](#monitoring--maintenance)
7. [Troubleshooting](#troubleshooting)

---

## Pre-Deployment Checklist

Before deploying to production, verify the following:

### ✅ Code Quality

- [ ] All tests passing: `pnpm test`
- [ ] No TypeScript errors: `pnpm type-check`
- [ ] Linting passes: `pnpm lint`
- [ ] No debug code or `console.log()` statements in production paths
- [ ] All API errors are handled properly (no unhandled rejections)

### ✅ Environment Variables

- [ ] All required environment variables documented
- [ ] Sensitive keys (JWT_SECRET, API keys) are unique and strong
- [ ] Frontend and backend URLs match deployment targets
- [ ] Database is migrated and seeded with initial data if needed

### ✅ Security

- [ ] Helmet security headers enabled (✅ configured in index.ts)
- [ ] Rate limiting active (✅ configured globally)
- [ ] CORS properly restricted to frontend domain
- [ ] JWT tokens properly validated on all protected routes
- [ ] No credentials in version control (check .gitignore)

### ✅ Database

- [ ] PostgreSQL 16+ ready for production
- [ ] Backups configured
- [ ] Connection pooling setup (especially for Railway)
- [ ] Prisma migrations applied: `pnpm prisma migrate deploy`

### ✅ Third-Party Services

- [ ] Stripe keys obtained (test → live keys before production)
- [ ] OpenAI API key validated and quota limits checked
- [ ] Webhook endpoints configured (Stripe webhooks)
- [ ] Email service configured (if needed)

---

## Frontend Deployment (Vercel)

Vercel is the recommended platform for Next.js applications.

### Step 1: Prepare for Deployment

```bash
# Ensure all dependencies are installed
pnpm install

# Build locally to verify
pnpm build --filter=web

# Check for build errors
pnpm lint --filter=web
```

### Step 2: Create Vercel Project

1. Go to [vercel.com](https://vercel.com) and sign in/create account
2. Click **"New Project"**
3. Select your Git repository
4. Choose **monorepo** setup:
   - **Framework**: Next.js
   - **Root Directory**: `apps/web`
   - **Build Command**: Leave default or use `pnpm build --filter=web`
   - **Output Directory**: `.next`

### Step 3: Set Environment Variables

In Vercel project settings, add these environment variables:

```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
NEXT_PUBLIC_APP_NAME=AI Product Manager
NEXT_PUBLIC_MONITORING_ENDPOINT=https://your-monitoring-endpoint.com (optional)
```

**Note**: Get the API URL after deploying your backend (next section).

### Step 4: Deploy

```bash
# Option A: Push to main branch (auto-deploy)
git push origin main

# Option B: Deploy from Vercel dashboard
# Click the Deploy button in Vercel dashboard
```

### Step 5: Verify Frontend Deployment

- [ ] Application loads without errors
- [ ] Authentication pages work
- [ ] API calls connect to correct backend URL
- [ ] Error boundaries display properly on page errors
- [ ] Performance: Check Vercel Analytics under Project Settings

---

## Backend Deployment (Railway)

Railway provides managed PostgreSQL and easy Node.js deployment.

### Step 1: Create Railway Account

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub (recommended)
3. Create a new project

### Step 2: Connect Your Repository

1. In Railway dashboard, click **"New"** → **"GitHub Repo"**
2. Select your repository
3. Authorize Railway to access your GitHub

### Step 3: Configure Services

Railway auto-detects `railway.json` and sets up:

- **API Service**: Runs `pnpm start --filter=api`
- **PostgreSQL**: Automatically created with DATABASE_URL

Click on each service to add environment variables:

#### API Service Variables

```env
NODE_ENV=production
LOG_LEVEL=info
JWT_SECRET=<generate-strong-secret>
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
OPENAI_API_KEY=sk-xxxxx
FRONTEND_URL=https://your-vercel-domain.vercel.app
FRONTEND_URL_LOCAL=http://localhost:3000
```

### Step 4: Generate Strong Secrets

```bash
# Generate JWT secret
openssl rand -base64 32

# Use the output for JWT_SECRET in Railway dashboard
```

### Step 5: Trigger Deployment

1. Click **"Deploy"** button in Railway dashboard
2. Or push to main branch (auto-deploy if configured)
3. Watch deployment logs: **"Deployments"** tab

### Step 6: Configure Stripe Webhooks

After API deploys, set up Stripe webhook:

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Settings → **"Webhooks"**
3. Click **"Add endpoint"**
4. Endpoint URL: `https://your-railway-domain.railway.app/api/v1/webhooks/stripe`
5. Events: Subscribe to:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
6. Copy **Signing Secret** to Railway environment: `STRIPE_WEBHOOK_SECRET`

---

## Backend Deployment (Fly.io)

Fly.io provides Docker-based deployment with global edge network.

### Step 1: Install Fly.io CLI

```bash
# macOS/Linux
curl -L https://fly.io/install.sh | sh

# Windows
# Download from https://github.com/superfly/flyctl/releases

# Verify installation
fly version
```

### Step 2: Prepare Project

```bash
# Install Dockerfile.prod and fly.toml (already created in repo)
# Ensure .dockerignore exists (already created)

# Build Docker image locally to test
docker build -f Dockerfile.prod -t ai-pm-api:latest .
```

### Step 3: Create Fly.io Account & App

```bash
# Login to Fly.io
fly auth login

# Create app (inside project root)
fly apps create ai-pm-api-prod

# This generates/updates fly.toml with correct app name
```

### Step 4: Set Up Database

```bash
# Option A: Use Fly.io Postgres
fly postgres create --name ai-pm-db

# Copy the connection string from the output

# Option B: Use external PostgreSQL
# Skip this if using Fly's Postgres
```

### Step 5: Configure Secrets

```bash
# Set production secrets (one per command)
fly secrets set NODE_ENV=production
fly secrets set JWT_SECRET="$(openssl rand -base64 32)"
fly secrets set STRIPE_SECRET_KEY="sk_live_xxxxx"
fly secrets set STRIPE_WEBHOOK_SECRET="whsec_xxxxx"
fly secrets set STRIPE_PUBLISHABLE_KEY="pk_live_xxxxx"
fly secrets set OPENAI_API_KEY="sk-xxxxx"
fly secrets set FRONTEND_URL="https://your-vercel-domain.vercel.app"
fly secrets set DATABASE_URL="postgresql://..."  # Your Postgres connection string
fly secrets set LOG_LEVEL="info"
```

### Step 6: Deploy

```bash
# Deploy to Fly.io
fly deploy

# Monitor deployment
fly logs

# Check app status
fly status

# Get your app's URL
fly info
```

### Step 7: Run Database Migrations

```bash
# Run Prisma migrations
fly exec "node -e 'require(\".pnpm-store/node_modules/.bin/prisma\").cli([\"migrate\", \"deploy\"])'"

# Or use the console command
fly console

# Inside the console:
# pnpm exec prisma migrate deploy
```

### Step 8: Configure Stripe Webhooks

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/webhooks)
2. Click **"Add endpoint"**
3. Endpoint URL: `https://your-fly-app-name.fly.dev/api/v1/webhooks/stripe`
4. Events to subscribe:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy signing secret to Fly secrets: `fly secrets set STRIPE_WEBHOOK_SECRET="whsec_xxxxx"`

---

## Post-Deployment Verification

### ✅ Frontend Health Check

```bash
# Test via curl
curl -I https://your-vercel-domain.vercel.app

# Expected: HTTP 200 OK
# Check browser DevTools for:
# - No 404 errors
# - CSP headers present
# - No console errors
```

### ✅ Backend Health Check

```bash
# Railway
curl https://your-railway-domain.railway.app/health

# Fly.io
curl https://your-fly-app-name.fly.dev/health

# Expected response:
# { "status": "healthy", "timestamp": "2024-01-15T10:30:00Z" }
```

### ✅ API Versioning Check

```bash
# Both endpoints should work
curl https://your-api-domain/api/v1/health
curl https://your-api-domain/api/health

# Expected: Both return 200 with health status
```

### ✅ Security Headers Verification

```bash
curl -I https://your-api-domain/api/v1/health | grep -i "strict-transport"

# Expected:
# Strict-Transport-Security: max-age=31536000; includeSubDomains
# X-Content-Type-Options: nosniff
# X-Frame-Options: DENY
```

### ✅ Rate Limiting Test

```bash
# Make 100+ requests in quick succession
for i in {1..110}; do
  curl -s -w "%{http_code}\n" -o /dev/null https://your-api-domain/api/v1/health
done

# After 100 requests, should receive 429 (Too Many Requests)
```

### ✅ Error Boundary Test

Frontend error boundaries in production:

1. Navigate to any page showing components
2. Open browser DevTools Console
3. Type: `throw new Error("Test error")`
4. Should see error boundary UI (not blank page)
5. Click "Try Again" or "Go Home" buttons should work

---

## Monitoring & Maintenance

### Structured Logging

All errors and important events are logged as JSON with:

- Timestamp
- Log level (debug, info, warn, error)
- Request ID for tracing
- Metadata (userId, path, method, status code, duration)

### View Logs

**Vercel:**

```bash
# Via Vercel CLI
vercel logs --follow
```

**Railway:**

```bash
# Via Railway dashboard
# Deployments → Select deployment → View Logs
```

**Fly.io:**

```bash
# Via Fly CLI
fly logs
```

### Monthly Maintenance Tasks

- [ ] Review error logs for patterns or recurring issues
- [ ] Check database size and optimize if needed
- [ ] Update dependencies: `pnpm update`
- [ ] Review rate limiting metrics and adjust if needed
- [ ] Test backup/restore procedures
- [ ] Verify SSL certificates are valid (auto-renewed)
- [ ] Check Stripe quota usage
- [ ] Review OpenAI API usage and costs

---

## Troubleshooting

### Frontend Issues

**App doesn't load:**

- Check Vercel deployment logs
- Verify `NEXT_PUBLIC_API_URL` is set correctly
- Check browser console for errors
- Clear browser cache and hard refresh

**API calls failing:**

- Verify backend is deployed and healthy
- Check `NEXT_PUBLIC_API_URL` environment variable
- Verify CORS headers from backend
- Check backend logs for errors

### Backend Issues

**500 errors:**

- Check structured logs (JSON format)
- Look for stack traces in `error` level logs
- Verify all required environment variables are set
- Check database connection pool status

**Database connection errors:**

- Verify `DATABASE_URL` is correct
- Check if database is running and accessible
- Verify VPC/network settings if using private database
- Test connection: `psql $DATABASE_URL`

**Rate limiting blocking legitimate traffic:**

- Adjust `RATE_LIMIT_MAX_REQUESTS` in:
  - `apps/api/src/middleware/rate-limit.middleware.ts`
  - Environment variables if implemented

**Stripe webhook failures:**

- Verify webhook endpoint URL is accessible
- Check webhook signing secret matches `STRIPE_WEBHOOK_SECRET`
- Test webhook from Stripe dashboard
- Check API logs for webhook processing errors

### Docker Build Issues

```bash
# Test build locally
docker build -f Dockerfile.prod -t test:latest .

# Debug multi-stage build
docker build -f Dockerfile.prod --target builder -t test-builder:latest .

# Check image size
docker images | grep test
```

### Performance Issues

**Slow API responses:**

- Check database query performance
- Verify rate limiting isn't being triggered
- Check OpenAI API response times
- Monitor CPU/memory in Railway/Fly dashboard

**High memory usage:**

- Check for memory leaks: review recent code changes
- Verify no infinite loops in request handlers
- Check Prisma connection pool settings
- Monitor with `fly logs -type metrics` (Fly.io)

---

## Security Best Practices Post-Deployment

1. **Never share credentials** in code or deployment logs
2. **Rotate secrets** monthly:
   - `JWT_SECRET`
   - `STRIPE_WEBHOOK_SECRET`
3. **Enable 2FA** on all service accounts (Vercel, Railway, Fly.io, Stripe)
4. **Monitor failed login attempts** in authentication logs
5. **Set up alerts** for:
   - High error rates (>5% of requests)
   - Rate limit hits (possible DDoS)
   - Database connection failures
   - Critical API errors
6. **Regular security audits**:
   ```bash
   pnpm audit
   pnpm audit --fix  # Use with caution
   ```

---

## Rollback Procedures

### Vercel Rollback

1. Go to Vercel Dashboard → Deployments
2. Find previous successful deployment
3. Click `...` → "Promote to Production"

### Railway Rollback

1. Go to Railway Dashboard → Deployments
2. Find previous successful deployment
3. Click "Revert" or "Redeploy"

### Fly.io Rollback

```bash
# List deployment history
fly releases

# Rollback to previous release
fly releases rollback <version>
```

---

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Railway Documentation](https://docs.railway.app)
- [Fly.io Documentation](https://fly.io/docs)
- [Prisma Migration Guide](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Stripe API Documentation](https://stripe.com/docs/api)
- [Next.js Production Checklist](https://nextjs.org/docs/going-to-production)

---

## Support & Questions

For issues or questions:

1. Check the troubleshooting section above
2. Review deployment logs
3. Check GitHub Issues
4. Contact support through your hosting platform

---

**Last Updated**: January 2024
**Maintainer**: AI Product Manager Team
**Deployment Stage**: Production (Stage 6)
