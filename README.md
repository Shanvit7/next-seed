# next-seed

Foundation for production Next.js apps: Next.js 16 (App Router), React 19, TypeScript strict, Tailwind v4, Biome, pnpm, husky + lint-staged, GitHub Actions CI, React Doctor + React Scan, typed fetch service layer + TanStack Query + react-call + Zustand, Vitest + TDD.

## Getting started

```sh
pnpm install
pnpm dev          # http://localhost:3000
```

## Scripts

| Command             | What it does                     |
| ------------------- | -------------------------------- |
| `pnpm dev`          | Next.js dev server               |
| `pnpm dev:scan`     | Dev server with React Scan on    |
| `pnpm build`        | Production build                 |
| `pnpm start`        | Serve production build           |
| `pnpm check`        | Biome lint + format check        |
| `pnpm check:fix`    | Biome lint + format, apply fixes |
| `pnpm lint`         | Biome lint only                  |
| `pnpm format`       | Biome format, write              |
| `pnpm typecheck`    | `tsc --noEmit`                   |
| `pnpm test`         | Vitest run                       |
| `pnpm test:watch`   | Vitest watch mode                |
| `pnpm react:doctor` | Advisory React health scan       |

## Data layer (fetch → service → hook)

```
src/lib/api-client.ts        typed fetch wrapper: apiClient.get/post/patch/put/delete, ApiError, query params
src/services/tags.ts         central TanStack Query key registry (TAGS)
src/services/*.service.ts    one service per domain: *QueryOptions / *MutationOptions (queryOptions + mutationOptions)
src/hooks/use-*.ts           useQuery/useMutation wrappers + cache invalidation
src/app/api/**               route handlers
```

`src/services/demo.service.ts` + `src/hooks/use-demo.ts` + `src/app/api/demo/*` are a working example — see `/demo` for the live page (list, server-side search, create, rename, delete). New service = copy that trio, add a `TAGS.<domain>` entry, done. No files exported from a service should call `fetch` directly; everything goes through `apiClient` so errors arrive as `ApiError`.

## Providers

`src/providers/index.tsx` wraps the app in `QueryProvider` (fresh `QueryClient` per mount, `staleTime: 60s`, devtools dev-only) and mounts `<CallableRoots />`.

## Callables (react-call)

`src/components/callables/store.ts` exports `declare` — a drop-in `createCallable` that also registers the Root, so a new Callable needs only `declare<Props, Response>(...)`. Roots mount once via `<CallableRoots />` in the layout (no single-Root guard violations from Fast Refresh / duplicate modules). Demo: `src/components/callables/confirm-dialog.tsx`.

```tsx
const ok = await ConfirmDialog.call({ title: "Delete?" });
```

## Client state (Zustand)

`src/store/<feature>.store.ts` — client-only UI state (preferences, selections, filters, draft/ephemeral state). Server data stays in TanStack Query; never copy API responses into a store.

- Persisted stores use `persist` with `version`, `partialize` (data only), `migrate`, `skipHydration: true` + rehydrate in an effect (`useDemoPrefsHydrated`) to avoid SSR hydration mismatch.
- `devtools` middleware is wrapped in `process.env.NODE_ENV === "development"` so Redux DevTools wiring is dropped from production builds.
- Select one field per hook call, or `useShallow` for multiple; never call the hook with no selector (re-renders on every change).
- Example: `src/store/demo-prefs.store.ts` (persisted `sort` + `compact` prefs, wired into `/demo`).

## Tooling

- **Package manager** — pnpm (pinned via `packageManager`, workspace root check disabled in `.npmrc`).
- **Node** — 22 (`.nvmrc`).
- **Lint + format** — Biome (`biome.json`): tabs, double quotes, organized imports, kebab-case filenames, `noExplicitAny`, `useConst`, `noVar`, `useTemplate`, `noDoubleEquals`, `useArrowFunction` as errors. `.biome/plugins/no-function-declaration.grit` bans the `function` keyword outright (arrow functions only). Parent-relative imports (`../*`) are an error — use the `@/` alias (`tsconfig.json` `paths` → `./src/*`, mirrored in `vitest.config.mts`). `public/` is excluded from lint.
- **Git hooks** — husky `pre-commit` runs `pnpm exec lint-staged`, which runs `biome check --write` on staged JS/TS/JSON/CSS/MD files.
- **CI** — `.github/workflows/ci.yml` (install → check → typecheck → test → build on PR and main), `codeql.yml` (weekly + PR security scan), `react-doctor.yml` (advisory PR review).
- **React Doctor** — static React health scan (`pnpm react:doctor`, `react-doctor --verbose --no-score`). Config lives in `doctor.config.ts` if you add one; run `pnpm exec react-doctor rules explain <rule>` to tune a rule.
- **React Scan** — dev-only render highlight. `src/components/react-scan.tsx` mounts from `src/app/layout.tsx` only when `src/lib/constants.ts` sees `NODE_ENV=development` and `NEXT_PUBLIC_REACT_SCAN=true` (that's `pnpm dev:scan`). The `NODE_ENV` guard is statically replaced, so the `react-scan` library is dropped from production builds — do not remove it.

## React Doctor + React Scan

```sh
pnpm react:doctor              # full project scan
pnpm dev:scan                  # dev server + render highlights on http://localhost:3000
pnpm exec react-doctor rules explain react-doctor/no-array-index-as-key
```

A React Scan highlight is a clue, not proof that a render is costly — measure before adding memoization.

## Agent skills

React/Next.js skills live in `.agents/skills/` (sourced from [Shanvit7/annotarama](https://github.com/Shanvit7/annotarama), pinned in `skills-lock.json`):

- `vercel-react-best-practices`, `vercel-composition-patterns` — React/Next.js performance and composition
- `react-render-optimization` — re-render and memoization guidance
- `react-testing` — RTL / Vitest / MSW patterns
- `tdd` — red→green TDD loop, test seams, anti-patterns (mattpocock/skills)
- `ponytail` — lazy-senior minimalism ladder: delete before adding, stdlib before dependencies, shortest working diff
- `ponytail-review` — review a diff for over-engineering (what to delete)
- `ponytail-audit` — whole-repo over-engineering audit, ranked findings
- `ponytail-debt` — harvest every `ponytail:` comment into a debt ledger
- `agent-browser` — browser automation CLI for QA / exploratory testing / dogfooding (`npm i -g agent-browser && agent-browser install`)
- `grill-me` — relentless interview to sharpen a plan or design before building
- `prototype` — throwaway prototype to answer a design question (state model or UI)
- `next-dev-loop` — verify Next.js runtime behavior after edits (`/_next/mcp` + agent-browser, needs `pnpm dev`)
- `frontend-ui-engineering` — production-quality accessible responsive UI patterns (addyosmani)
- `impeccable` — design/redesign/critique/audit/polish frontend interfaces, DESIGN.md + tokens; `PRODUCT.md` is seeded at the repo root (`$impeccable init` already run)
- `ui-ux-pro-max` — UI/UX design intelligence: styles, palettes, font pairings, UX guidelines, stacks
- `humanizer` — rewrite AI-sounding prose so it reads like a human writer
- `react-doctor` — React health scan usage
- `react-scan` — dev-only React Scan workflow for this repo
- `react-call` — Callable dialogs/confirmations with `createCallable`
- `tanstack-query` — TanStack Query v5 patterns (queries, mutations, invalidation)
- `zustand-5` — Zustand 5 stores, selectors, persist/devtools middleware, slices
- `typescript-pro` — advanced type patterns
- `atomic-design-fundamentals`, `tailwind-design-system` — component and token architecture
- `web-design-guidelines` — UI/a11y review checklist

Project conventions for agents are in `AGENTS.md`.

## Not included yet

- Test runner (Vitest / Playwright) and e2e config
- CD deploy workflow — set a target (Vercel / Docker / self-hosted) first
- Env var validation module (`src/lib/env.ts`)
