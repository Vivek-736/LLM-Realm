# LLM Realm Coding Standards & Tooling

This document defines the architectural and coding conventions for the LLM Realm codebase.

---

## 1. Core Principles

### Functional & Immutable by Default

- Write **pure functions** wherever possible with zero side effects.
- Push side effects (network I/O, database writes, client DOM manipulations) to the system boundaries.
- Treat data as strictly immutable:
  - Use `const` and `readonly` properties.
  - Avoid in-place mutations (e.g. avoid `arr.push()`, `obj.x = y`).
  - Prefer functional collection methods: `.map()`, `.filter()`, `.reduce()`, `.slice()`.

### Feature-First Folder Organization

- Group code by **feature**, not by shared horizontal layer.
- Example structure:
  ```
  features/
    model-picker/
      components/
      hooks/
      types.ts
      utils.ts
    voting/
      components/
      actions.ts
      types.ts
  ```
- Cross-cutting infrastructural code (e.g., `lib/prisma.ts`, `lib/arcjet.ts`, `lib/posthog-server.ts`) lives in `lib/` or shared components in `components/ui/`.

---

## 2. TypeScript & Type Safety

- **Zero `any` policy**: Always define strict interfaces, types, or use generics / `unknown` with type guards.
- **Explicit boundary typing**: Function arguments, API responses, Server Action returns, and database payloads must be explicitly typed.
- **Fail-Fast Environment Variables**: Validate environment variables at module initialization or startup. Throw descriptive startup errors immediately if critical variables are missing.

---

## 3. User Experience & Error Handling

- **Never Expose Raw Provider Errors**: Under no circumstance should a raw OpenAI/OpenRouter exception, stack trace, or database error be rendered to the user.
- **Clear Human Copy + Retry**: Every error state must present a concise, plain English sentence explaining the situation and include a retry action.
- **Free-Tier Cost Display**: Every model in LLM Realm is free tier. Cost should always display `$0.0000` honestly.
- **Accessibility Baseline**:
  - Maintain WCAG contrast standards in both dark and light modes.
  - Provide visible focus rings for keyboard navigation.
  - Semantic HTML tags (`<main>`, `<nav>`, `<article>`, `<header>`).

---

## 4. Styling & Design Tokens

- **No CSS Duplication**: Repeated Tailwind utility strings across three or more places must be abstracted into a reusable component or defined as CSS tokens in `app/globals.css`.
- **Palette Discipline**: Warm coffee/dark brown backgrounds, interactive rust accents (brighter and saturated to prevent blending), green strictly for winners, red strictly for errors.

---

## 5. Tooling & Workflow

- **Formatting**: Managed by Prettier with `prettier-plugin-tailwindcss`.
  - Check formatting: `pnpm run format:check`
  - Format all files: `pnpm run format`
- **Linting**: Managed by ESLint with Next.js core vitals and Prettier compatibility.
  - Run linter: `pnpm run lint`
- **Type Checking**:
  - Run typecheck: `pnpm run typecheck`
- **Pre-commit Automation**: Husky runs `lint-staged` (formatting and linting on staged files) and `tsc --noEmit` (a full type check) before every commit.
