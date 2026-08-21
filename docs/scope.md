# Scope: LLM Realm

Send one prompt, watch up to three AI models answer it at the same time, and vote for the best one. Over time those votes and the real per-call numbers, speed, tokens, cost, build an honest leaderboard of which model is actually worth using.

Build it in a thin, working slice first, one prompt actually reaching a model and coming back, before making any single part of it fuller. Then thicken it piece by piece. Before building anything, decide what you're doing and why in a few plain sentences, then build it, and if the plan turns out wrong once it's actually built, say so and fix the plan too, not just the code.

Whenever a "build it" style step actually gets underway, break it into its own short list of what's genuinely being done, and check each part off as it's finished, right in this file. That way this file can be opened fresh, in a brand new conversation, and it's obvious what's already done and what's still left, without anyone re-explaining the feature from scratch.

## Stack

Already decided, nothing open here: Next.js (App Router), TypeScript, Tailwind, shadcn for components (card, button, popover, loading skeleton, and whatever else the UI actually needs as it gets built), Prisma with Postgres, Clerk for auth, Arcjet in front of the endpoint, PostHog for analytics and observability.

## Sketches

There are rough hand-drawn sketches for the Realm screen, the leaderboard, and the models page. Treat them as structure only, where things sit, what exists on the page, not as the final design or the actual colors, all of that is already decided elsewhere in this file. If something in a sketch genuinely contradicts what's written here, stop and ask which one actually wins rather than guessing.

## At a glance

| #   | Feature                                     | Phase      | Status        |
| --- | ------------------------------------------- | ---------- | ------------- |
| 1   | Connecting to a model                       | Foundation | done          |
| 2   | Coding standards & tooling                  | Foundation | done          |
| 3   | Data model                                  | Foundation | done          |
| 4   | Design & look                               | Foundation | done          |
| 5   | Model picker                                | Slice 1    | done          |
| 6   | Send a prompt, parallel streams, and voting | Slice 1    | done          |
| 7   | App shell & thread history                  | Slice 2    | done          |
| 8   | Public thread visibility & sharing          | Slice 3    | done          |
| 9   | Leaderboard: global & personal              | Slice 4    | done          |

## Foundation

### 1. How the app actually connects to a model

The Next.js project itself gets created manually first, `create-next-app`, fast and simple, no reason to spend agent time or tokens on something that easy.

Two real decisions still open once that exists: how the app calls OpenRouter to get a model's answer, and how streaming three models back to the browser at once should actually work. This one's worth real thought: routing all three through one shared connection looks simpler, but if that one connection drops, all three answers die together, which breaks the whole point of one model failing never affecting the others. Decide both properly, then wire them, along with Prisma, Clerk, and Arcjet, into the project that already exists.

PostHog should be wired in from the start too, session replay and heatmaps turned on, and tied to the signed-in user once Clerk resolves, so events are attached to a real person, not left anonymous.

- [x] Decide the approach
- [x] Write the spec

#### Spec: Connecting to a Model & Parallel Streams

- **Independent Parallel Streams**: The browser initiates 3 isolated HTTP streaming requests (one per selected model) to `/api/models/stream`. Each request has an independent lifecycle (connection, TTFT measurement, token counting, completion, and error handling). Failure in one stream never degrades or terminates the others.
- **OpenRouter Gateway**: Server-side proxy calls OpenRouter's OpenAI-compatible SSE endpoint (`https://openrouter.ai/api/v1/chat/completions`) with strict TypeScript types. Only free-tier models are queried.
- **Resilience & Error Sanitization**: Model/provider errors are intercepted on the server and transformed into human-friendly explanations with retry triggers, never exposing raw JSON errors or stack traces to the user.
- **Security with Arcjet**: Protects `/api/models/stream` against prompt injection, malicious bots, and rate limit abuse per user/IP before OpenRouter is contacted.
- **Observability with PostHog**: PostHog client initializes session replay and heatmaps tied to Clerk user ID. PostHog server captures LLM generation metrics (TTFT, duration, prompt/completion tokens) and user funnel events.
- **Data Persistence with Prisma**: Schema and client wired for thread, model message, and vote persistence.

### 2. Coding standards & tooling

Write down the real conventions for this project once it actually exists, then install linting, formatting, and a pre-commit hook that actually enforces them.

- [x] Decide the approach
- [x] Install lint, format, and whatever else is needed, and write it up in a coding-standards doc

### 3. Data model

The core things every feature depends on: users tied to Clerk, threads, each model's own messages inside a thread, and votes. A vote should only ever be possible on a turn where two or more models actually answered.

- [x] Decide the approach
- [x] Build it

#### Spec: Data Model

- **`User`**: Maps Clerk user IDs (`id`), email, and relations to threads and votes.
- **`Thread`**: `id` (cuid), `userId` (relation to User), `title`, `isPublic` (defaults to true), timestamps, and turns relation.
- **`Turn`**: Multi-model prompt round (`id`, `threadId`, `prompt`, `turnIndex`, `createdAt`), with relations to `messages` and `votes`.
- **`ModelMessage`**: Model responses (`id`, `turnId`, `modelId`, `content`, `ttftMs`, `tokensPerSec`, `totalTokens`, `status`, `errorMessage`, `createdAt`).
- **`Vote`**: User votes (`id`, `turnId`, `selectedModelId`, `userId`, `createdAt`) with unique constraint on `[turnId, userId]`. Enforces votes only when two or more models respond.

### 4. Design & look

A coffee or dark brown background, warm, not neutral gray or true black. One accent color, rust, used only for things you interact with, buttons, links, focus states, the win-rate bar, never as decoration. Because the background and the accent are both warm tones from the same family, the accent has to stay clearly brighter and more saturated than the background, enough that a button never blends into the page behind it, that's a real risk with two warm colors this close and worth checking by eye, not just by the numbers. Blue, indigo, and purple are never the accent, under any circumstance. Green is reserved only for marking a winner, red only for errors, never reused for anything else. Contrast should genuinely hold up in both light and dark mode, not just look fine at a glance.

- [x] Decide the approach
- [x] Build it

#### Spec: Design & Look
- **Palette**: Dark roasted coffee (`#140F0C`), warm surface (`#1D1612`), elevated card (`#28201A`), and subtle border (`#362B23`). Light mode uses warm crema parchment (`#F9F6F0`).
- **Accent Color**: Rust (`#D95D39`) configured as the sole interactive accent (buttons, active states, focus rings, win-rate bars). Never used as generic static decoration.
- **Semantic Statuses**: Green (`#22C55E`) reserved strictly for winner indicators; Red (`#EF4444`) reserved strictly for errors.
- **Primitives**: `Button`, `Card`, and `Badge` built in `components/ui/` with full keyboard accessibility and visible focus outlines.

## Slice 1: Core Realm loop

### 5. Model picker

An "Add model" popover pulling OpenRouter's live free-tier list, sorted by context window, capped at three models, defaulting to all three selected, with removable chips next to the prompt box. Also render that same catalog as a simple `/models` page, name, context window, and pricing for each one, so anyone can browse the full list without opening the picker.

- [x] Decide the approach
- [x] Build it

#### Spec: Model Picker & Catalog
- **Live OpenRouter Catalog**: Pulls all free models via OpenRouter (`/api/models`), sorting by context window size descending.
- **Default Trio**: Defaults to NVIDIA: Nemotron 3 Ultra (1M), Ling-3.0-flash (262K), and Poolside Laguna S 2.1 (262K).
- **Active Cap**: Maximum of 3 models simultaneously, with removable chips next to the prompt dock.
- **Catalog Route (`/models`)**: Public catalog grid showing model details, context windows, free pricing, and direct Arena launcher.
- **Clerk Auth Gate**: Authenticated users can prompt and vote; anonymous guests can browse public views and the catalog. User records are synced to Prisma DB.

### 6. Send a prompt, parallel streams, and voting

The heart of the product. One prompt goes to every selected model at once, each streaming and failing independently, so one being slow or down never blocks the others. Each answer shows its own real time-to-first-token, tokens per second, and total tokens. No cost shown, every model here is free tier, so it would always read zero. A vote only exists once two or more models have answered, and picking one writes exactly one vote and marks that answer as the winner, while every answer stays visible the whole time. A follow-up continues each model's own separate conversation.

Arcjet sits in front of this endpoint before any model is ever called: rate limiting, bot protection, and a shield against prompt injection, plus a real limit on how much one person can use across all three models at once, not just a limit on the endpoint overall.

Every prompt sent, every answer finishing, and every vote cast should be tracked as a real PostHog event, so there's an honest funnel from prompt to answer to vote. A model failing should also be logged properly on the server, not just shown to the user and forgotten. Separately from that funnel, every actual model call should also be wrapped so PostHog captures its own real tokens, cost, and latency per call, that's PostHog's own LLM analytics, not the same thing as the funnel events or the numbers already shown on the response card.

- [x] Decide the approach
- [x] Build it

#### Spec: Parallel Streams & Voting
- **Independent Streaming (`/api/models/stream`)**: Dispatches up to 3 isolated parallel SSE streams to OpenRouter gateway. One model failing never disrupts other streams.
- **Arcjet Security**: Enforces shield against prompt injection, bot detection, and token bucket rate limits before OpenRouter gateway.
- **Real-Time Telemetry**: Real measured TTFT (ms), throughput (tokens/sec), and token counts. Cost is honestly displayed as `$0.0000`.
- **Voting Logic (`/api/votes`)**: Voting unlocks only when 2 or more models finish in a turn. Vote is persisted in Prisma (`prisma.vote.upsert`) and tracked in PostHog.
- **Data Persistence**: Thread, Turn, and ModelMessage rows saved to Prisma Postgres.

## Slice 2: App shell & thread history

### 7. App shell & thread history

The frame everything else sits inside: a top bar and sidebar that stay in place while the page scrolls, the thread's name, and each model's win record shown right there (shrinking down to a small dot and number if it gets crowded). The sidebar lists a signed-in user's own past threads so the tool actually feels usable across visits, not just in one sitting.

- [x] Decide the approach
- [x] Build it

#### Spec: App Shell & Thread History
- **Sidebar Integration**: Dynamically loads threads via `/api/threads` grouped into Today, This week, and Earlier with turn count indicators.
- **Navigation & Mobile**: Smooth sliding collapse/expand across viewports.
- **Top Bar**: Minimal breadcrumb, model win rates for the thread, and clean status badges.

## Slice 3: Public visibility & sharing

### 8. Public thread visibility & sharing

Anyone should be able to open a thread's link and see it, without an account, that's what actually makes it shareable. Only sending a prompt and voting need sign-in. A made-up or deleted thread just shows a plain not-found page either way. The thread's real owner sees everything everyone else sees, plus the ability to actually use it.

- [x] Decide the approach
- [x] Build it

#### Spec: Public Thread Visibility & Sharing
- **Public Route (`/threads/[id]`)**: Anyone can view complete multi-turn thread history, responses, winner badges, and metrics.
- **Owner Continuation**: Authenticated owner can prompt further turns in the thread.
- **Share Action**: Copies the canonical thread URL to clipboard with toast confirmation.

## Slice 4: Leaderboard

### 9. Leaderboard: global & personal

Two leaderboards from the same votes, one for everyone, one just for the signed-in user. Each row's win rate is the big, bold number, in the accent color, with a small bar next to it, always written as "won 4 of 5," never a bare percentage or a made-up score. Smaller, quieter numbers underneath for average speed and time-to-first-token, each clearly labeled. No cost or "cheapest" stat, every model is free, so that number never means anything here. First place gets a subtle highlight, nobody else does.

- [x] Decide the approach
- [x] Build it

#### Spec: Leaderboard
- **Global & Personal Tabs**: Segmented tab control to switch between platform-wide votes and private user votes.
- **Metrics Computation (`/api/leaderboard`)**: Real aggregate win rates written as "won X of Y", win rate progress bars, average TTFT (ms), and average tokens/sec.
- **Leader Highlight**: #1 ranked model highlighted with subtle badge.

## Not doing right now

Kept here so the plan stays honest about what's deliberately left out.

- A "fastest" label on the leaderboard, tagging whichever model already has the best average speed, only for models with enough votes to mean anything. Nice to have, not required.
- Giving each model's own little icon a distinct look instead of plain gray. Nice to have, not required.
- Privacy policy and terms pages.
- Rich link previews when a thread gets shared somewhere.
- Any kind of admin or moderation page.
- A public API for the leaderboard data. Nobody's asked for this.
