<div align="center">

  <img src="public/logo.svg" alt="LLM Realm Logo" width="80" height="80" />

  # LLM Realm

  **Send one prompt. Watch up to three AI models answer at the same time. Vote for the best.**

  [![GitHub Repo](https://img.shields.io/badge/GitHub-LLM--Realm-B84A2A?style=flat-square&logo=github)](https://github.com/Vivek-736/LLM-Realm)
  [![Next.js](https://img.shields.io/badge/Next.js-15%2B-black?style=flat-square&logo=next.js)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
  [![Prisma](https://img.shields.io/badge/Prisma-Postgres-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
  [![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=flat-square&logo=clerk)](https://clerk.com/)
  [![Arcjet](https://img.shields.io/badge/Security-Arcjet-00D26A?style=flat-square)](https://arcjet.com/)
  [![PostHog](https://img.shields.io/badge/Observability-PostHog-FF5722?style=flat-square&logo=posthog)](https://posthog.com/)

</div>

---

## Overview

**LLM Realm** is an open, side-by-side LLM arena and live evaluation leaderboard. Send one prompt to up to three AI models at once, stream their answers concurrently with real per-call performance telemetry, and vote for the winner. Over time, real user votes and measured latency metrics build an honest, transparent leaderboard of which models deliver the highest quality output.

Every model in LLM Realm is free tier—cost is honestly reported as `$0.0000`.

---

## Key Features

- **⚡ Independent Parallel SSE Streams:** Dispatches concurrent streaming requests to OpenRouter. If one model is slow or down, the other streams continue rendering uninterrupted.
- **⏱️ Live Measured Performance Telemetry:**
  - **TTFT (Time-to-First-Token):** High-precision millisecond timing from request dispatch to first byte.
  - **Throughput (Tokens/sec):** Computed dynamically on the fly during streaming.
  - **Total Tokens:** Accumulated token counter for each answer.
  - **Cost:** Transparent `$0.0000` free-tier tracking.
- **🗳️ Democratic Voting & Honest Leaderboard:**
  - Voting unlocks when two or more models complete answers in a turn.
  - Computes win rates written as **`won X of Y`** alongside proportional win rate progress bars.
  - **Global & Personal Tabs:** Benchmark platform-wide consensus or track your own voting history.
  - #1 Ranked model receives subtle editorial leader highlighting.
- **💬 Multi-Turn Conversation Continuity:**
  - Maintains full conversational context across follow-up prompts for each model independently.
  - Sidebar automatically categorizes past threads into **Today**, **This week**, and **Earlier**.
- **🔗 Public Shareable Threads:**
  - Anyone can open and view a thread's permanent benchmark URL without an account. Authenticated thread owners can continue the conversation.
- **🛡️ Enterprise Security with Arcjet:**
  - Token bucket rate limiting, bot protection, and security shield against prompt injection before models are contacted.
- **📊 PostHog Observability & LLM Analytics:**
  - Tracks user conversion funnels from prompt sent to vote cast. Captures latency, token counts, and upstream provider failures.
- **🎨 Warm Crema Aesthetic:**
  - Editorial typography (`Roboto Condensed`), subtle crema palettes (`#FBF9F5` / `#F5EFEA`), transparent scrollbars, and seamless dark/light modes.
- **📝 Clean GitHub-Flavored Markdown:**
  - Native rendering of comparison tables, code blocks, bold headings, and lists.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | [Next.js 15+ (App Router)](https://nextjs.org/) | Full-stack React framework with SSR and streaming route handlers |
| **Language** | [TypeScript (Strict)](https://www.typescriptlang.org/) | Pure functional style, zero `any`, immutable data structures |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + Vanilla CSS tokens | Custom crema design system with dark/light themes |
| **Database** | [Prisma ORM](https://www.prisma.io/) + PostgreSQL | Schema migrations, relations, and atomic upsert operations |
| **Authentication** | [Clerk Auth](https://clerk.com/) | User management, session sync, and protected route actions |
| **AI Gateway** | [OpenRouter](https://openrouter.ai/) | Free-tier LLM catalog routing and SSE streaming |
| **Security** | [Arcjet](https://arcjet.com/) | Shield against prompt injection, bot detection, and rate limiting |
| **Observability** | [PostHog](https://posthog.com/) | Real-time analytics, user funnels, and LLM telemetry |
| **Markdown** | [React Markdown](https://github.com/remarkjs/react-markdown) + `remark-gfm` | Formatted comparison tables, lists, and code blocks |

---

## Project Architecture

```
llm-realm/
├── app/
│   ├── api/
│   │   ├── auth/sync/        # Clerk user persistence to PostgreSQL
│   │   ├── leaderboard/      # Global & personal win-rate aggregation
│   │   ├── models/           # Live OpenRouter free-tier catalog
│   │   ├── models/stream/    # Parallel SSE stream handler with Arcjet guard
│   │   ├── threads/          # User thread history categorized by date
│   │   ├── threads/[id]/     # Public thread data endpoint
│   │   ├── threads/turn/     # Multi-turn initializer and persister
│   │   └── votes/            # Unique vote persister & PostHog telemetry
│   ├── leaderboard/          # Global and Personal rankings page
│   ├── models/               # Free model catalog and specs table
│   ├── threads/[id]/         # Public shareable conversation thread
│   ├── globals.css           # Warm crema design tokens & transparent scrollbars
│   ├── layout.tsx            # ClerkProvider, Toaster, and UserSync
│   ├── loading.tsx           # Centered pulsing logo page transition loader
│   └── page.tsx              # Arena juxtaposed 3-model prompt battleground
├── components/
│   ├── layout/               # AppShell, Sidebar with real threads, TopBar
│   └── ui/                   # Button, Badge, Popover, MarkdownContent, Toaster
├── features/
│   ├── arena/                # Multi-stream orchestration hook & state manager
│   ├── auth/                 # Clerk user synchronization
│   ├── model-picker/         # OpenRouter catalog fetcher & popover picker
│   └── threads/              # Thread view components and types
├── lib/
│   ├── arcjet.ts             # Arcjet rate limiting & security shield
│   ├── posthog-server.ts     # PostHog server-side client
│   ├── prisma.ts             # Prisma client singleton
│   └── utils.ts              # Utility helpers
├── prisma/
│   └── schema.prisma         # Thread, Turn, ModelMessage, Vote, User models
└── docs/
    └── scope.md              # Living specification & feature tracker
```

---

## Getting Started

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v20 or higher)
- [pnpm](https://pnpm.io/) (v10 or higher)
- A PostgreSQL database instance (e.g. Supabase, Neon, or Prisma Postgres)

### 2. Clone the Repository

```bash
git clone https://github.com/Vivek-736/LLM-Realm.git
cd LLM-Realm
```

### 3. Install Dependencies

```bash
pnpm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# OpenRouter AI Gateway
OPENROUTER_API_KEY=sk-or-v1-...

# Arcjet Security Guard
ARCJET_KEY=ajkey_...

# PostHog Analytics
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com

# PostgreSQL Database (Prisma)
DATABASE_URL="postgres://user:password@host:5432/postgres?sslmode=require"
```

### 5. Initialize the Database

```bash
pnpm prisma db push
# or
pnpm prisma migrate dev
```

### 6. Start the Development Server

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to experience LLM Realm.

---

## Quality Assurance & Verification

```bash
# Typecheck strict TypeScript
pnpm run typecheck

# Lint codebase
pnpm run lint

# Format code with Prettier
pnpm run format
```

---

<div align="center">
  <sub>Crafted with precision for the open AI community. <a href="https://github.com/Vivek-736/LLM-Realm">LLM Realm on GitHub</a>.</sub>
</div>