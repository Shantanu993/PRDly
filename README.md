# AI Product Manager 🚀

A production-grade SaaS platform that transforms raw product ideas into comprehensive, professional Product Requirement Documents (PRDs) using AI-powered conversational UI powered by [Tambo.co](https://tambo.co). Built as a full-stack application with Next.js 15 frontend, Express backend, and PostgreSQL database.

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [User Flow](#user-flow)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Development Guide](#development-guide)
- [Contributing](#contributing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Security](#security)
- [Performance & Scalability](#performance--scalability)
- [License](#license)

---

## 📖 Overview

**AI Product Manager** is a sophisticated SaaS application designed to streamline the product definition process. Instead of spending weeks writing PRDs from scratch, users can describe their product idea and let the AI generate a comprehensive, structured PRD through interactive conversation.

The platform uses intelligent clarifying questions to extract all necessary product details, then generates a well-organized PRD with sections including:

- **Product Overview** - Clear vision and goals
- **User Personas** - Target audience identification
- **Features & Requirements** - Detailed feature specifications
- **Technical Specifications** - Architecture and technology decisions
- **Success Metrics** - KPIs and measurement criteria
- **Timeline & Roadmap** - Implementation phases and milestones
- **User Stories** - Detailed user interactions and workflows

Users maintain full control with an intuitive editor to refine, customize, and iterate on the generated content before finalizing their PRD.

---

## ✨ Key Features

### Core Functionality

- **🤖 AI-Powered PRD Generation**: Transform product descriptions into structured, professional PRDs using advanced AI (Tambo.co)
- **💬 Intelligent Clarification**: AI asks context-aware clarifying questions to deeply understand your product vision
- **✏️ Rich Text Editor**: Full control to refine, customize, and iterate on generated PRD sections with live preview
- **📁 Project Management**: Organize and manage multiple product ideas with full version history and draft recovery
- **🔄 Iterative Refinement**: Refine specific PRD sections or regenerate entire documents with different approaches
- **📊 Real-time Progress**: Visual feedback during AI generation with progress indicators

### Subscription & Access

- **🆓 Freemium Model**:
  - 3 free projects for all new users
  - Limited PRD generation quota (5 per month)
  - Community support via GitHub issues
  - Perfect for testing and small projects
- **💎 PRO Subscription ($9.99/month)**:
  - Unlimited projects creation
  - Unlimited PRD generations
  - Priority email support
  - Advanced customization options
  - Export to multiple formats (PDF, Markdown, Word)
  - No rate limiting or quotas
  - Monthly billing via Stripe

### Collaboration & Usability

- **👤 User Accounts**: Secure authentication with JWT sessions and refresh tokens
- **🔐 Secure Access**: Password reset functionality, two-factor authentication preparation
- **📱 Responsive Design**: Seamlessly works on desktop, tablet, and mobile devices
- **⚡ Real-time Feedback**: Instant AI responses and live generation progress with streaming updates
- **♿ Accessibility**: WCAG 2.1 compliant interface with keyboard navigation
- **🌙 Dark Mode Support** (Coming Soon): Full dark mode implementation for reduced eye strain

### Platform Features

- **✅ Input Validation**: Comprehensive validation of all user inputs with detailed error messages
- **🛡️ Rate Limiting**: Protects against abuse and ensures fair usage across all users
- **📊 Usage Tracking**: Real-time monitor of your PRD generation quota and project limits
- **🎯 Error Handling**: Graceful error messages with suggested recovery actions
- **📈 Analytics Dashboard**: View generation statistics and usage patterns (PRO only)
- **🔄 Version Control**: Automatic saving of PRD versions for easy comparison

---

## 🏗️ Architecture

### System Architecture Overview

The application follows a modern **monorepo** architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                      Client Layer                        │
│  (Browser) - Next.js 15 SPA with React 19              │
│  - TypeScript • Tailwind CSS • Radix UI                │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS
              ┌──────────▼──────────┐
              │   API Gateway       │
              │  (Express.js)       │
              │  Port: 4000         │
              └────────┬────────────┘
                       │
    ┌──────────────────┼──────────────────┐
    │                  │                  │
    ▼                  ▼                  ▼
┌────────────┐  ┌────────────┐  ┌────────────┐
│   Routes   │  │ Middleware │  │ Services   │
│  (Auth &   │  │  (Logging, │  │ (Business  │
│   CRUD)    │  │ Validation,│  │  Logic &   │
│            │  │ Rate-limit)│  │ Integration)
└────────────┘  └────────────┘  └────────────┘
         │              │              │
         └──────────────┼──────────────┘
                        │
              ┌─────────▼─────────┐
              │  Data Persistence │
              │  - PostgreSQL DB  │
              │  - Prisma ORM     │
              └───────────────────┘
                        │
              ┌─────────▼─────────┐
              │  External Services│
              │  - Tambo.co (AI)  │
              │  - Stripe (Billing)
              └───────────────────┘
```

### Monorepo Structure

```
ai-product-manager/
│
├── apps/
│   ├── web/                          # Next.js 15 Frontend (App Router)
│   │   ├── src/
│   │   │   ├── app/                  # Next.js pages & layouts
│   │   │   │   ├── layout.tsx        # Root layout wrapper
│   │   │   │   ├── page.tsx          # Landing page
│   │   │   │   ├── login/            # Authentication pages
│   │   │   │   ├── register/         # Registration flow
│   │   │   │   ├── dashboard/        # Protected dashboard
│   │   │   ├── components/           # Reusable React components
│   │   │   │   ├── PRDEditorPage.tsx # Main PRD editor
│   │   │   │   ├── GenerativeUI.tsx  # AI conversation UI
│   │   │   │   ├── ProjectCard.tsx   # Project display
│   │   │   │   ├── Paywall.tsx       # Subscription paywall
│   │   │   │   └── ...other components
│   │   │   ├── contexts/             # React Context providers
│   │   │   ├── lib/                  # Utilities & helpers
│   │   │   └── styles/               # Global styles
│   │   └── package.json
│   │
│   └── api/                          # Express.js Backend
│       ├── src/
│       │   ├── index.ts              # Server entry point
│       │   ├── config/               # Configuration files
│       │   │   ├── stripe.config.ts  # Stripe setup
│       │   │   └── tambo.config.ts   # Tambo AI setup
│       │   ├── middleware/           # Express middleware
│       │   │   ├── auth.middleware.ts
│       │   │   ├── error.middleware.ts
│       │   │   ├── rate-limit.middleware.ts
│       │   │   ├── validation.middleware.ts
│       │   │   └── feature-gate.middleware.ts
│       │   ├── routes/               # API route handlers
│       │   │   ├── auth.routes.ts
│       │   │   ├── project.routes.ts
│       │   │   ├── generation.routes.ts
│       │   │   ├── prd-edit.routes.ts
│       │   │   └── subscription.routes.ts
│       │   ├── controllers/          # Request handlers
│       │   ├── services/             # Business logic layer
│       │   │   ├── auth.service.ts
│       │   │   ├── generation.service.ts
│       │   │   ├── project.service.ts
│       │   │   ├── tambo.service.ts  # AI integration
│       │   │   └── stripe.service.ts
│       │   └── utils/                # Helper utilities
│       ├── prisma/
│       │   ├── schema.prisma         # Database schema
│       │   └── migrations/           # Migration files
│       └── package.json
│
├── packages/
│   └── shared/                       # Shared code (types, schemas)
│       ├── src/
│       │   ├── types/                # TypeScript interfaces
│       │   ├── schemas/              # Zod validation schemas
│       │   └── index.ts              # Package exports
│       └── package.json
│
├── docker-compose.yml                # Development container setup
├── docker-compose.prod.yml           # Production container setup
├── pnpm-workspace.yaml               # Monorepo workspace config
├── Dockerfile.prod                   # Production Docker build
└── package.json                      # Root workspace config
```

### Tech Stack

| Category            | Technology   | Version | Purpose                                    |
| ------------------- | ------------ | ------- | ------------------------------------------ |
| **Framework**       | Next.js      | 15.1.6  | React meta-framework with SSR & App Router |
| **Language**        | TypeScript   | 5.3.3   | Type-safe JavaScript development           |
| **Styling**         | Tailwind CSS | 3.4.1   | Utility-first CSS framework                |
| **Runtime**         | Node.js      | 20+     | JavaScript runtime                         |
| **Web Server**      | Express.js   | Latest  | Minimal web application framework          |
| **Database**        | PostgreSQL   | 16      | Reliable relational database               |
| **ORM**             | Prisma       | 5.22.0  | Next-generation ORM                        |
| **Auth**            | jsonwebtoken | Latest  | JWT token management                       |
| **Validation**      | Zod          | 3.22.4  | Runtime schema validation                  |
| **AI**              | Tambo.co     | API v1  | AI generation service                      |
| **Payments**        | Stripe       | Latest  | Payment processing                         |
| **HTTP Client**     | Axios        | Latest  | Promise-based HTTP                         |
| **Package Manager** | pnpm         | 8.15.0+ | Fast package manager                       |

### Architectural Patterns

#### Request/Response Flow

```
Client Request → HTTPS → Express Server
    ↓
Middleware Pipeline (Auth → Validation → Rate Limit → Route)
    ↓
Controller/Service Layer (Business Logic)
    ↓
Database Query/External API Call
    ↓
Response Management & Error Handling
    ↓
JSON Response → Client
    ↓
TanStack Query Cache → React State → Re-render
```

#### Authentication Flow

```
User Sign Up/Login
    ↓
Credentials Validation (bcryptjs)
    ↓
JWT Generation:
    ├─ Access Token (15 minutes)
    ├─ Refresh Token (7 days)
    └─ Stored in HttpOnly Cookies
    ↓
Protected Routes:
    ├─ Verify Access Token
    ├─ If expired → Use Refresh Token
    └─ Grant Access
```

---

## 👥 User Flow

### Complete User Journey

#### 1. **Onboarding Phase**

```
Landing Page
    ↓
[New User?] → Sign Up Form → Email Verification
    ↓
[Existing User?] → Login Form
    ↓
Dashboard Access
    └─> Welcome Message + 3 FREE Projects Available
```

**What happens:**

- User arrives at landing page with feature overview
- Choice to sign up or login
- Sign up creates account with JWT authentication
- Redirect to dashboard with empty project list
- Free tier notification showing "3 of 3 projects used" IF at limit

#### 2. **Project Creation Phase**

```
Click "New Project" Button
    ↓
Modal Opens with Form:
    ├─ Product Name (required)
    ├─ Industry/Category (optional)
    └─ Brief Description (optional)
    ↓
Form Validation
    ├─ Name must be 1-255 characters
    └─ Check if quota allows new project
    ↓
Project Created in Database
    ↓
Redirect to PRD Generation Page
```

**What happens:**

- Forms are validated on client-side and server-side
- Project is created as DRAFT status
- User is immediately taken to generation interface

#### 3. **PRD Generation Phase (Interactive)**

```
Generation Interface Loads
    ↓
Display Initial Prompt
    └─> Text box: "Describe your product idea..."
    ↓
User Types Product Description
    ├─ "A mobile dating app that matches people based on values"
    └─ Submits description
    ↓
AI Processing (via Tambo.co)
    ├─ Analyze description
    ├─ Identify content gaps
    └─ Generate 3-5 clarifying questions
    ↓
Display Clarifying Questions
    ├─ Multiple choice / Open-ended
    └─ "What's your target age demographic?"
    ↓
User Responds to Questions [REPEAT 3-5 ROUNDS]
    ↓
AI Generates Full PRD
    ├─ Structures all sections
    ├─ Fills content based on responses
    └─ Applies professional formatting
    ↓
Display Generated PRD
    └─> Full document with all sections editable
```

**What happens:**

- Real-time streaming of AI responses
- Multiple question sets to refine understanding
- Auto-saving of responses
- Progress indicator showing generation status

#### 4. **PRD Editing & Refinement Phase**

```
Generated PRD Displayed
    ├─ Overview section
    ├─ Features & Requirements
    ├─ User Stories
    ├─ Technical Specifications
    ├─ Success Metrics
    └─ Timeline & Roadmap
    ↓
User Can:
    ├─ Edit Inline
    │   └─> Click section → Edit text → Auto-save
    │
    ├─ Regenerate Section
    │   └─> AI rewrites with context
    │
    ├─ Refine Specific Aspect
    │   └─> "Make more detailed" / "Simplify"
    │
    └─ Save as Draft/Finalize
        └─> Store in database
```

**What happens:**

- Full WYSIWYG editor for each section
- Save drafts automatically every 30 seconds
- Option to regenerate individual sections
- Comments/notes feature for team collaboration (future)

#### 5. **Project Management Phase**

```
Dashboard View
    ├─ List of all user projects
    │   ├─ Project Card 1
    │   │   ├─ Thumbnail of PRD
    │   │   ├─ Title & Description
    │   │   ├─ Last Modified
    │   │   └─ Status (Draft/Final)
    │   └─ ...more projects
    │
    ├─ Project Actions
    │   ├─ Edit: Open PRD editor
    │   ├─ View: Read-only mode
    │   ├─ Duplicate: Create copy
    │   ├─ Export: PDF/Markdown/Word
    │   └─ Delete: Permanent removal
    │
    └─ Quota Display
        ├─ "3 Free Projects Used"
        └─ "Usage: 3 of 5 generations this month"
```

**What happens:**

- Dashboard loads all user projects
- Each project shows last edit time
- Quick access to all project actions
- Quota meter tracking usage

#### 6. **Subscription Phase (Free → PRO)**

```
User Tries to Create 4th Project
    ↓
Paywall Modal Appears
    ├─ "You've reached project limit"
    ├─ Pricing comparison table
    │   ├─ Free tier details
    │   └─ PRO tier benefits
    ├─ "$9.99/month" pricing
    └─ "Upgrade Now" button
    ↓
User Clicks "Upgrade"
    ↓
Stripe Payment Modal
    ├─ Credit card entry
    ├─ Billing address
    └─ Agree to terms
    ↓
Payment Processing
    ├─ Stripe validation
    └─ Charge card $9.99
    ↓
Webhook Notification
    ├─ Update user tier to PRO
    └─ Remove quota limits
    ↓
Success Page
    ├─ Confirmation message
    ├─ PRO features unlocked
    └─ Redirect to project creation
```

**What happens:**

- Modal blocks action
- Clear pricing and benefits displayed
- Seamless Stripe integration
- Immediate activation after payment
- Webhook handles subscription updates

#### 7. **Export & Sharing Phase**

```
Completed PRD Document
    ↓
Export Button Clicked
    ↓
Choose Format:
    ├─ PDF (Professional formatted)
    ├─ Markdown (Editable text)
    ├─ Word Document (.docx)
    └─ Copy to Clipboard
    ↓
Download/Share
    └─> Can use in presentations, documents, etc.
```

### User Roles & Permissions

| Role          | Capabilities                                                | Billing  |
| ------------- | ----------------------------------------------------------- | -------- |
| **Free User** | 3 projects, 5 generations/month, basic support              | $0/mo    |
| **PRO User**  | Unlimited projects, unlimited generations, priority support | $9.99/mo |
| **Admin**     | All access, user management, system analytics               | N/A      |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20 or higher ([Download](https://nodejs.org))
- **pnpm** 8.15.0 or higher
  ```bash
  npm install -g pnpm
  ```
- **Docker & Docker Compose** (for local PostgreSQL)
  - [Docker Desktop](https://www.docker.com/products/docker-desktop)
- **Git** for version control
- **Code Editor**: Visual Studio Code recommended

### Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ai-product-manager.git
cd ai-product-manager
pnpm install
```

#### 2. Set Up Environment Variables

**Frontend** (`apps/web/.env.local`):

```bash
cp apps/web/.env.example apps/web/.env.local
```

Edit `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_TAMBO_API_KEY=sk_test_your_tambo_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key_here
```

**Backend** (`apps/api/.env`):

```bash
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env`:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ai_product_manager
JWT_SECRET=your-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-key-min-32-chars
TAMBO_API_KEY=sk_test_your_tambo_key_here
STRIPE_SECRET_KEY=sk_test_your_stripe_key_here
```

#### 3. Start PostgreSQL Database

```bash
# This starts PostgreSQL in a Docker container
docker-compose up -d postgres

# Wait 5-10 seconds for database initialization
```

#### 4. Run Database Migrations

```bash
# Create database tables
pnpm --filter api prisma migrate dev

# Open Prisma Studio to view data
pnpm --filter api prisma studio
```

#### 5. Start Development Servers

```bash
# Everything in one command (recommended)
pnpm dev

# Or start individually:
pnpm --filter web dev      # Frontend: http://localhost:3000
pnpm --filter api dev      # Backend: http://localhost:4000
```

#### 6. Create Your First Account

1. Open http://localhost:3000
2. Click "Sign Up"
3. Enter email and password
4. Create a project and test PRD generation

### Using Docker (Alternative Setup)

```bash
# This starts everything with one command
docker-compose up

# Includes:
# - PostgreSQL database
# - Express API backend
# - Next.js frontend
# - All with hot reload

# Access:
# Frontend: http://localhost:3000
# API: http://localhost:4000
# Database GUI: http://localhost:8080 (Adminer)
```

### Get API Keys

Before fully using the app, you'll need:

1. **Tambo.co API Key**
   - Sign up at [tambo.co](https://tambo.co)
   - Go to API section
   - Copy your API key
   - Paste into `.env.local` and `.env`

2. **Stripe API Keys** (for payments)
   - Create account at [stripe.com](https://stripe.com)
   - Go to Dashboard → Developers → API Keys
   - Copy test keys
   - Paste into `.env.local` and `.env`

3. **Environment Variables** (optional)
   - Update `.env.local` with your Stripe publishable key
   - Update `.env` with your Stripe secret key

---

## 📊 API Documentation

### Authentication Endpoints

#### Register User

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "name": "John Doe"
}

Response (201 Created):
{
  "success": true,
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "tier": "FREE"
  },
  "accessToken": "jwt-token",
  "refreshToken": "refresh-token"
}
```

#### Login User

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

Response (200 OK):
{
  "success": true,
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "tier": "PRO"
  },
  "accessToken": "jwt-token"
}
```

#### Refresh Token

```http
POST /api/v1/auth/refresh
Authorization: Bearer <refresh-token>

Response (200 OK):
{
  "success": true,
  "accessToken": "new-jwt-token"
}
```

### Project Endpoints

#### List User Projects

```http
GET /api/v1/projects
Authorization: Bearer <access-token>

Response (200 OK):
{
  "success": true,
  "projects": [
    {
      "id": "project-uuid",
      "name": "Mobile App",
      "description": "A mobile dating app",
      "status": "DRAFT",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### Create Project

```http
POST /api/v1/projects
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "name": "Mobile App",
  "description": "A mobile dating app for professionals",
  "category": "Social"
}

Response (201 Created):
{
  "success": true,
  "project": {
    "id": "project-uuid",
    "name": "Mobile App",
    "status": "DRAFT"
  }
}
```

#### Get Project

```http
GET /api/v1/projects/{id}
Authorization: Bearer <access-token>

Response (200 OK):
{
  "success": true,
  "project": {
    "id": "project-uuid",
    "name": "Mobile App",
    "prd": { ... },  // Full PRD document
    "status": "FINAL"
  }
}
```

### Generation Endpoints

#### Start PRD Generation

```http
POST /api/v1/generation/generate
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "projectId": "project-uuid",
  "description": "A mobile dating app that matches based on values"
}

Response (200 OK - Streaming):
{
  "success": true,
  "streamId": "stream-uuid",
  "prd": { ... }
}
```

#### Ask Clarifying Questions

```http
POST /api/v1/generation/clarify
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "projectId": "project-uuid",
  "context": "Dating app with AI matching"
}

Response (200 OK):
{
  "success": true,
  "questions": [
    "What's your primary monetization model?",
    "Target age demographic?"
  ]
}
```

### Subscription Endpoints

#### Get Subscription Info

```http
GET /api/v1/subscription
Authorization: Bearer <access-token>

Response (200 OK):
{
  "success": true,
  "subscription": {
    "tier": "PRO",
    "status": "ACTIVE",
    "renewalDate": "2024-02-15",
    "projectLimit": null,
    "generationLimit": null
  }
}
```

#### Create Stripe Checkout

```http
POST /api/v1/subscription/create-checkout
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "priceId": "price_pro_monthly"
}

Response (200 OK):
{
  "success": true,
  "checkoutUrl": "https://checkout.stripe.com/..."
}
```

---

## 🗄️ Database Schema

### Core Models

#### User Model

```prisma
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  name          String
  password      String   // bcryptjs hashed
  tier          Tier     @default(FREE)

  projects      Project[]
  subscription  Subscription?

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

#### Project Model

```prisma
model Project {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])

  name          String
  description   String?
  category      String?
  status        ProjectStatus @default(DRAFT)
  prd           Json?

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

#### Subscription Model

```prisma
model Subscription {
  id                    String   @id @default(cuid())
  userId                String   @unique
  user                  User     @relation(fields: [userId], references: [id])

  tier                  Tier
  status                SubscriptionStatus
  stripeCustomerId      String?
  stripeSubscriptionId  String?
  renewalDate           DateTime?

  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
}
```

See [apps/api/prisma/schema.prisma](/apps/api/prisma/schema.prisma) for complete schema.

---

## 🛠️ Development Guide

### Development Workflow

#### Starting Development

```bash
# 1. Install dependencies (first time only)
pnpm install

# 2. Set up environment files
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env
# Edit .env files with your keys

# 3. Start database
docker-compose up -d postgres

# 4. Run migrations
pnpm --filter api prisma migrate dev

# 5. Start all servers
pnpm dev
```

#### Code Structure Guidelines

**Frontend (Next.js/React)**

```
✅ DO:
- Use functional components with hooks
- Keep components under 300 lines
- Use TypeScript for all files
- Extract business logic to custom hooks
- Use React Context for global state
- Use TanStack Query for server state
- Use Zustand for client UI state

❌ DON'T:
- Use class components
- Mix server and client code
- Deeply nest props (use context)
- Use useState for API data (use TanStack Query)
- Ignore TypeScript errors
```

**Backend (Express/Node.js)**

```
✅ DO:
- Use middleware for cross-cutting concerns
- Keep routes thin (HTTP handling only)
- Move business logic to services
- Use controllers for request validation
- Handle all errors consistently
- Log important operations
- Return consistent JSON responses

❌ DON'T:
- Put business logic in routes
- Use global mutable state
- Ignore error cases
- Log sensitive data (passwords, tokens)
- Return different response formats
```

### Adding Features

#### Example: Add "Export to Word" Feature

**1. Update Backend**

```bash
# Install docx library
pnpm --filter api add docx pptx-gen

# Create new endpoint: apps/api/src/routes/export.routes.ts
router.post('/projects/:id/export/word', authMiddleware, async (req, res) => {
  const project = await projectService.getProject(req.params.id);
  const docBuffer = await generateWordDoc(project.prd);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  res.send(docBuffer);
});
```

**2. Update Frontend**

```bash
# apps/web/src/components/ExportButton.tsx
const handleExportWord = async () => {
  const response = await apiClient.post(`/projects/${projectId}/export/word`, {}, {
    responseType: 'blob'
  });
  const url = window.URL.createObjectURL(response.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'prd.docx';
  a.click();
};
```

**3. Test**

```bash
# Start dev server
pnpm dev

# Test endpoint in Postman or browser
# Verify file downloads correctly
```

### Database Migrations

```bash
# Create new migration
cd apps/api
pnpm exec prisma migrate dev --name add_export_history

# This will:
# 1. Create migration file
# 2. Apply to database
# 3. Regenerate Prisma types

# View data
pnpm exec prisma studio
```

### Environment Variables

See setup section for all required environment variables.

### Running Tests

```bash
# Frontend
pnpm --filter web test

# Backend
pnpm --filter api test

# All
pnpm test
```

### Debugging

**Frontend**

- Use browser DevTools (F12)
- React DevTools extension
- Console for errors and logs
- Network tab for API calls

**Backend**

```bash
# Option 1: console.log with logger
import { logger } from './utils/logger.util';
logger.debug('Value:', value);

# Option 2: VS Code debugger
# Create .vscode/launch.json and set breakpoints

# Option 3: node inspect
node --inspect apps/api/dist/index.js
```

---

## 🤝 Contributing

### Contribution Guidelines

#### Before Contributing

1. **Check Issues**: Avoid duplicate work
2. **Fork Repository**: Create your own copy
3. **Create Feature Branch**: `git checkout -b feature/your-feature`
4. **Follow Code Standards**: TypeScript, ESLint, Prettier

#### Making Changes

1. **Keep Commits Atomic**: Small, focused commits
2. **Write Clear Commit Messages**: `feat: add export to word feature`
3. **Add Tests** if applicable
4. **Run Linting**: `pnpm lint`

#### Commit Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code formatting
- `refactor`: Code improvement
- `test`: Test additions
- `chore`: Maintenance

Example:

```bash
git commit -m "feat(api): add word export endpoint"
git commit -m "fix(web): resolve infinite loading on dashboard"
git commit -m "docs: update API documentation"
```

#### Pull Request Process

1. **Create Descriptive PR**
   - Clear title
   - Detailed description
   - Reference issues (#123)
   - Screenshots for UI changes

2. **PR Template**

   ```markdown
   ## Description

   What does this PR do?

   ## Related Issues

   Fixes #123

   ## Type of Change

   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation

   ## Testing

   - [ ] Tested locally
   - [ ] Tests pass
   - [ ] No warnings
   ```

3. **Review Process**
   - At least 1 approval required
   - Address feedback
   - Keep PR focused

### Reporting Issues

Include when reporting bugs:

```markdown
## Description

What is the issue?

## Steps to Reproduce

1. Step 1
2. Step 2
3. Issue occurs

## Expected Behavior

What should happen?

## Actual Behavior

What actually happens?

## Environment

- OS: Windows/Mac/Linux
- Node: 20.x
- Browser: Chrome/Firefox
```

---

## 🚀 Deployment

### Production Deployment

#### Frontend (Vercel)

```bash
# 1. Connect GitHub to Vercel
# 2. Configure:
#    - Root directory: apps/web
#    - Framework: Next.js
#    - Build: pnpm run build

# 3. Environment variables:
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_TAMBO_API_KEY=your_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_key

# 4. Deploy
# Automatically on git push
```

#### Backend (Docker)

```bash
# Using Railway.app
flyctl launch
flyctl deploy

# Using AWS/GCP
docker build -f Dockerfile.prod -t app:latest .
# Push to your container registry
```

#### Database (Neon)

```bash
# 1. Create Neon project at neon.tech
# 2. Get connection string
# 3. Set DATABASE_URL
# 4. Run migrations:
pnpm --filter api prisma migrate deploy
```

### Deployment Checklist

- [ ] Environment variables set
- [ ] Migrations applied
- [ ] Build passes
- [ ] Tests passing
- [ ] API health check working
- [ ] Frontend loading
- [ ] Login working
- [ ] Stripe active
- [ ] Tambo API responding
- [ ] Database backups enabled
- [ ] Monitoring/logging enabled
- [ ] HTTPS/SSL verified
- [ ] CORS configured
- [ ] Rate limiting active

---

## 🆘 Troubleshooting

### Common Issues & Solutions

#### Frontend Won't Load

```
Problem: Blank page or infinite loading at localhost:3000

Solutions:
1. Check if API is running: curl http://localhost:4000/api/health
2. Verify .env.local has correct API_URL
3. Clear Next.js cache: rm -rf apps/web/.next
4. Restart: pnpm --filter web dev
5. Check browser console for errors
```

#### API Returns 500 Error

```
Problem: Backend throws internal server error

Solutions:
1. Check database connection: DATABASE_URL in .env
2. Run migrations: pnpm --filter api prisma migrate dev
3. Check API logs for error details
4. Verify environment variables
5. Ensure database is running: docker-compose ps
```

#### Database Connection Failed

```
Problem: Cannot connect to PostgreSQL

Solutions:
1. Start database: docker-compose up -d postgres
2. Wait 5-10 seconds for initialization
3. Verify DATABASE_URL format
4. Check port 5432 available: netstat -ano | grep 5432
5. Credentials match docker-compose.yml
```

#### Port Already in Use

```
Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

Mac/Linux:
lsof -i :3000
kill -9 <PID>

Alternative:
PORT=3001 pnpm --filter web dev
PORT=4001 pnpm --filter api dev
```

#### Tambo API Errors

```
Problem: AI generation not working

Solutions:
1. Verify TAMBO_API_KEY in .env files
2. Check key expiration date
3. Verify account has credits
4. Test API: curl -H "Authorization: Bearer KEY" https://api.tambo.co/v1/health
5. Check Tambo status page for outages
```

---

## 🔒 Security

### Security Practices

1. **Authentication**
   - JWT tokens (15-minute expiry)
   - Refresh tokens in HttpOnly cookies
   - bcryptjs password hashing (10 salt rounds)

2. **Data Protection**
   - HTTPS only in production
   - Environment-based secrets
   - No sensitive data in logs
   - SQL injection prevention via Prisma

3. **API Security**
   - CORS configured to frontend origin only
   - Rate limiting (5 req/15 min on auth)
   - Input validation on all endpoints
   - Helmet.js security headers

4. **Secrets Management**
   - Never commit .env files
   - Use environment variables
   - Rotate API keys regularly
   - Test keys in development, prod keys in production

---

## 📈 Performance & Scalability

### Optimization

**Frontend**

- Code splitting by route
- Image optimization
- Lazy loading components
- CSS minification
- Service worker caching

**Backend**

- Database indexes on frequent queries
- Query result caching
- Response compression
- Connection pooling
- Horizontal scaling support

### Monitoring

Key metrics:

- API response time (target: <200ms)
- Error rates (target: <0.1%)
- Database query time (target: <100ms)
- Frontend bundle size (target: <100KB)
- Uptime (target: >99.9%)

---

## 📝 License

Apache 2.0 License - See LICENSE file for details

---

## 🙏 Support

- **Documentation**: See README and inline code comments
- **Issues**: Open GitHub issues for bugs
- **Discussions**: GitHub discussions for questions

---

**Built with ❤️ using Tambo.co**

Last Updated: February 2026
