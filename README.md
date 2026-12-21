# next-seed

A starting point for production Next.js apps. It ships the boring parts already wired: strict TypeScript, Biome with enforced conventions, Git hooks, CI, a typed data layer, client state, testing, and a set of agent skills.

Stack: Next.js 16 (App Router), React 19, TypeScript strict, Zod v4, Tailwind CSS v4, TanStack Query v5, Zustand v5, react-call v2, Vitest, pnpm, Biome, husky, GitHub Actions.

> Note: `PRODUCT.md` and `AGENTS.md` at the root describe the product and the engineering rules for humans and coding agents.

## Requirements

- Node 22 (`.nvmrc`)
- pnpm 12 (`corepack enable` picks up the `packageManager` field)

## Quick start

```sh
git clone https://github.com/Shanvit7/next-seed.git
cd next-seed
pnpm install
pnpm dev          # http://localhost:3000
```

See the demo at `/demo` (list, search, create, rename, delete) and the API under `/api/demo`.

## Scripts

| Command             | What it does                             |
| ------------------- | ---------------------------------------- |
| `pnpm dev`          | Next.js dev server                       |
| `pnpm dev:scan`     | Dev server with React Scan explicitly on |
| `pnpm build`        | Production build                         |
| `pnpm start`        | Serve the production build               |
| `pnpm check`        | Biome lint + format check                |
| `pnpm check:fix`    | Biome lint + format with autofix         |
| `pnpm lint`         | Biome lint only                          |
| `pnpm format`       | Biome format, write                      |
| `pnpm typecheck`    | `tsc --noEmit`                           |
| `pnpm test`         | Run Vitest once                          |
| `pnpm test:watch`   | Vitest in watch mode                     |
| `pnpm react:doctor` | Advisory React health scan               |

Run all four checks before you open a PR: `pnpm check && pnpm typecheck && pnpm test && pnpm build`.

## Project structure

```
src/
  app/                     routes (App Router)
    api/demo/              example route handlers
    demo/                  example page + client component
  components/
    callables/             react-call registry, store, example dialog
    react-scan.tsx         dev-only React Scan mount
  hooks/
    demo/                  one file per hook (import directly, no barrel)
      use-demo-items.ts    list query options + useDemoItems
      use-demo-item.ts     detail query options + useDemoItem
      use-create-demo-item.ts / use-rename-demo-item.ts / use-delete-demo-item.ts
  lib/
    constants.ts           validated client-safe NEXT_PUBLIC_* env
    tags.ts                TanStack Query cache-key registry (TAGS)
    env.ts                 validated server env (zod, fails fast)
    demo-store.ts          in-memory server store + unit test
    parse-name.ts          trust-boundary parser + unit test
  providers/               QueryProvider + CallableRoots wiring
  services/
    index.service.ts       ApiService base class (baseURL, typed verbs, ApiError) + apiService instance
    index.ts               barrel: export { ApiService, apiService, ApiError } from "@/services"
    demo.service.ts        DemoService extends ApiService (pure HTTP, no TanStack)
  store/demo-prefs.store.ts  persisted Zustand store
```

## Recipes

### Add a page

Create `src/app/<name>/page.tsx`. Server components by default. Add `"use client"` only when you need state or browser APIs.

### Add an API route

Handlers stay thin. Parse input at the boundary, call a service, return JSON.

```ts
// src/app/api/<name>/route.ts
import { NextResponse } from "next/server";
import { parseName } from "@/lib/parse-name";

export const POST = async (request: Request) => {
	const payload: unknown = await request.json();
	const name = parseName(payload);
	if (!name)
		return NextResponse.json({ error: "name is required" }, { status: 400 });
	return NextResponse.json({ name }, { status: 201 });
};
```

Rules: input arrives as `unknown` and gets narrowed by a guard, never cast (`as`) or typed `any`. No business logic inside the handler.

### Add server data (ApiService → domain service → hook)

1. Create `src/services/<domain>.service.ts`: `class <Domain>Service extends ApiService` with raw HTTP methods (`list`, `find`, `create`, ...). Export one singleton instance (`export const <domain>Service = new <Domain>Service()`). Pure data layer — no React, no TanStack Query, no cache keys.
2. Create `src/hooks/<domain>/` with one file per hook (`use-<action>-<domain>.ts`, e.g. `use-rename-demo-item.ts`): query/mutation options factory + the single `use*` hook (`useQuery` / `useMutation` + invalidation). Cache keys live in `src/lib/tags.ts` (`TAGS.<domain>`). Components import each hook directly from its own file (e.g. `@/hooks/demo/use-rename-demo-item`); no hooks barrel.
3. Components call the hook. All HTTP goes through `ApiService`, so errors arrive as `ApiError` (`isNotFound()`, `isConflict()`).

`ApiService` takes an optional `baseURL`; the default instance uses `NEXT_PUBLIC_API_URL` (empty = same origin, so `/api/*` works out of the box) and joins relative endpoints against it.

Copy `demo.service.ts` + `hooks/demo/` to start a new domain.

### Add client state (Zustand)

Use a store in `src/store/<feature>.store.ts` for UI state only: preferences, filters, selections, drafts. API data belongs in TanStack Query, never copied into a store.

- Select one field per hook call, or use `useShallow` for several. Never call the hook with no selector.
- Persisted stores use `persist` with `version`, `partialize`, `migrate`, `skipHydration: true`, then rehydrate in an effect (see `useDemoPrefsHydrated`).
- `devtools` is wrapped in `process.env.NODE_ENV === "development"` so it is dropped from production builds.
- Example: `src/store/demo-prefs.store.ts` drives the sort and compact toggles on `/demo`.

### Add a callable dialog

Declare it with `declare<Props, Response>()` from `src/components/callables/store.ts` and call it:

```tsx
const ok = await ConfirmDialog.call({ title: "Delete?" });
```

Roots mount once through `<CallableRoots />` in the layout, so Fast Refresh and duplicate modules do not break it.

### Add a test

Co-locate `*.test.ts` next to the code (Vitest picks up `src/**/*.test.ts(x)`, `@/` alias works). Pure logic first: parsers, stores, services. See `src/lib/demo-store.test.ts`.

## Environment variables

Copy `.env.example` to `.env.local` and edit. Every variable is validated with Zod at startup, so a bad value throws with the variable name instead of failing later in a request.

- **Server variables** go in the schema in `src/lib/env.ts` (`serverEnvSchema`). Read them through `serverEnv`, never `process.env` directly. Do not import this file from a client component.
- **Public variables** (`NEXT_PUBLIC_*`) go in `src/lib/constants.ts` (`publicEnvSchema`), read with a literal `process.env.NEXT_PUBLIC_X` reference so Next can inline them. Only add variables here that are safe to ship to the browser.
- **Tests**: `src/lib/env.test.ts` covers both parsers; the parse functions accept a raw record so tests never mutate `process.env`.

## Conventions and guardrails

Biome enforces the style so you do not have to think about it: tabs, double quotes, sorted imports, kebab-case filenames, arrow functions only (`function` keyword is a GritQL plugin error), `const`, template literals, `===`, no `any`, no parent-relative imports (`../*` errors, use `@/`).

Other rules are in `AGENTS.md` and are worth a read before a large change: named JSX handlers, Tailwind tokens only, env vars through `src/lib/env.ts`/`constants.ts`, services own logic, Accessibility per the Web Interface Guidelines.

Import shared helpers from `@/services` (barrel) or `@/services/index.service`; domain services import `./index.service` directly to avoid cycles.

The `@/` alias maps to `src/` in `tsconfig.json`, and is mirrored in `vitest.config.mts` so tests resolve it too.

## Hooks and CI

- **husky pre-commit**: runs `lint-staged`, which runs `biome check --write` on staged files.
- **`.github/workflows/ci.yml`**: on PR and `main` → install, `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- **`.github/workflows/codeql.yml`**: weekly and PR security scan.
- **`.github/workflows/react-doctor.yml`**: advisory React review on PRs.

Suggested: protect `main`, require the CI job before merge.

CD is not wired. Pick a target first (Vercel, Docker, or a VPS) and add a deploy job.

## React Doctor and React Scan

```sh
pnpm react:doctor              # full project scan
pnpm dev                       # dev server, React Scan on by default
pnpm exec react-doctor rules explain react-doctor/no-array-index-as-key
```

React Scan highlights components when they re-render. It is on by default during `pnpm dev`, so you see render highlights in the normal dev server; set `NEXT_PUBLIC_REACT_SCAN=false` in `.env.local` to opt out (or keep `pnpm dev:scan` to force it on). `src/components/react-scan.tsx` checks `NODE_ENV=development` and the flag, and the `NODE_ENV` check is statically replaced so `react-scan` is tree-shaken from production builds. Keep that guard. A highlight is a clue, not proof: measure before adding memoization.

## Agent skills

React, Next.js and workflow skills live in `.agents/skills/` (pinned in `skills-lock.json`). Coding agents should read the matching `SKILL.md` before working in that area.

| Skill                                                                                     | Use for                                                                                |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `vercel-react-best-practices`, `vercel-composition-patterns`, `react-render-optimization` | React/Next.js performance, composition, re-renders                                     |
| `react-testing`, `tdd`                                                                    | Vitest/RTL patterns, red-green test loop                                               |
| `react-doctor`, `react-scan`, `next-dev-loop`                                             | Health scans, render highlights, runtime verification in `next dev`                    |
| `tanstack-query`, `zustand-5`, `react-call`                                               | Data fetching, client state, callable dialogs                                          |
| `frontend-ui-engineering`, `impeccable`, `ui-ux-pro-max`, `web-design-guidelines`         | Building, critiquing and reviewing UI and accessibility                                |
| `agent-browser`                                                                           | Browser QA and exploratory testing (`npm i -g agent-browser && agent-browser install`) |
| `prototype`, `grill-me`                                                                   | Throwaway spikes, design interviews                                                    |
| `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`                          | Minimal-change discipline and over-engineering reviews                                 |
| `humanizer`                                                                               | Rewrite AI-sounding copy and docs                                                      |
| `typescript-pro`, `atomic-design-fundamentals`, `tailwind-design-system`                  | Types, component and token architecture                                                |

`PRODUCT.md` is the product record for `impeccable` (`$impeccable init` is done; `$impeccable document` writes `DESIGN.md` once a visual system exists).
