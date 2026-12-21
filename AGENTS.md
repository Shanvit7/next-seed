# Agent instructions

Foundation for production Next.js apps: Next.js 16 (App Router), React 19, TypeScript strict, Tailwind v4, TanStack Query, Zustand, react-call, Biome, pnpm, husky + lint-staged, GitHub Actions CI. `src/` is the app; `/demo` shows the data layer, client state, and Callables working together.

## Golden rule: no direct commits

Never commit unless the user explicitly asks. Stage edits, present the diff, wait for confirmation.

## Clean code

- Follow `.agents/skills/ponytail/SKILL.md` (default level: full) — the ladder: does it need to exist → already in this codebase → stdlib → native platform → installed dependency → one line → only then write code. A `ponytail:` comment marks a deliberate cut corner with its ceiling and upgrade path.
- Before finishing work, run `.agents/skills/ponytail-review/SKILL.md` over the diff; use `ponytail-audit` for whole-repo bloat and `ponytail-debt` to harvest `ponytail:` comments when asked.
- Small, single-purpose modules and functions. Delete dead code instead of commenting it out.
- Prefer boring, obvious code over clever code. Do not add an abstraction until it is used twice.
- No speculative features, no config for values that never change, no wrappers around wrappers (YAGNI).
- Leave non-trivial logic (a branch, a loop, a parser, a money/security path) with one runnable test.
- Do not rewrite untouched code just to restyle it; leave it consistent with its file.

## Code style (enforced by Biome — `pnpm check` is the contract)

- **Arrow functions only** — never the `function` keyword (`const fn = () => {}`). Enforced by `.biome/plugins/no-function-declaration.grit`; class methods are the only exception.
- **ES6+ syntax only** — `const` over `let` (`style/useConst`), no `var` (`suspicious/noVar`), template literals over concatenation (`style/useTemplate`), strict equality only (`suspicious/noDoubleEquals`).
- **Never `any`** — no `any`, `as any`, `@ts-ignore`, or blanket `as` casts to silence a type error (`suspicious/noExplicitAny` is an error). Use `unknown` + a narrowing guard, a generic parameter, or a discriminated union. See `.agents/skills/typescript-pro/SKILL.md`.
- **Imports** — `@/` alias for every project-local import (`@/lib/...`, `@/components/...`, `@/app/...`); no `.js` extensions; parent-relative imports (`../*`) are a Biome error (`style/noRestrictedImports`). Configured in `tsconfig.json` (`paths: { "@/*": ["./src/*"] }`), mirrored in `vitest.config.mts` (`resolve.alias`), so it works in tsc, Next, and Vitest. Sibling `./` imports are allowed but prefer `@/` when the module lives outside the folder. Biome organizes imports.
- **Formatting** — owned by Biome (tabs, double quotes, semicolons). Never hand-format or argue with the formatter; run `pnpm check:fix`.
- **Filenames** — kebab-case for TS/TSX files and directories (`style/useFilenamingConvention`). Next.js reserved names (`page.tsx`, `layout.tsx`, `route.ts`, `error.tsx`, `not-found.tsx`, `loading.tsx`) already comply.

## Component architecture

- Follow `.agents/skills/vercel-react-best-practices/SKILL.md` and `.agents/skills/vercel-composition-patterns/SKILL.md` when writing React/Next.js code, `.agents/skills/react-render-optimization/SKILL.md` before reaching for `memo`/`useMemo`, and `.agents/skills/atomic-design-fundamentals/SKILL.md` for component structure.
- **Default to Server Components.** Add `"use client"` only at the leaf that needs state, effects, or browser APIs. Never import a Zustand store, browser API, or client-only module into a Server Component.
- Group related React state in one object when the values change together; use functional updates (`setState((prev) => ...)`) to avoid stale values.
- Define event handlers as named `const handleX = (...) => ...` inside the component and pass them by reference (`onClick={handleClose}`). No inline arrow functions in JSX props. For list items, pick one shape and keep it: a factory (`handleSortChange(order)` returning a handler) or a named local const inside `.map`.
- Style with Tailwind utilities in `className`; no one-off page/component selectors in `src/app/globals.css`. Keep `globals.css` for Tailwind setup, `@theme` tokens, resets, and behavior Tailwind cannot express (keyframes, reduced motion).
- No `px` units for dimensions — use Tailwind spacing/size utilities (`h-32`, `px-4`) or `rem`/`em`/fluid units when arbitrary. No inline `style` props for static presentation; reuse theme tokens.
- `PRODUCT.md` holds the durable product truth for `impeccable` (`$impeccable init` is done; run `$impeccable document` to record DESIGN.md once a visual system exists). Confirm inferred sections with the owner before treating them as binding.
- Follow `.agents/skills/frontend-ui-engineering/SKILL.md` for production UI work; use `impeccable` and `ui-ux-pro-max` when designing, critiquing, or polishing interfaces; use `humanizer` for user-facing copy and docs prose.
- Accessibility is non-negotiable: every form control has a label (visible or `sr-only`), buttons that toggle state expose `aria-pressed`, dialogs have an accessible name. Run `.agents/skills/web-design-guidelines/SKILL.md` before shipping UI.

## Environment variables

- Read `process.env` only in `src/lib/env.ts` (server, `serverEnvSchema` + `serverEnv`, zod-validated at module load) and `NEXT_PUBLIC_*` only in `src/lib/constants.ts` (`publicEnvSchema` + `publicEnv`). Add new vars to the matching schema and to `.env.example`; never read env inline elsewhere. Server env module must never be imported from a Client Component.
- Derive related values from the existing constant; never re-read or hardcode.

## Validation at trust boundaries

- Untrusted input (request bodies, query params, external payloads) arrives as `unknown` and is narrowed with an explicit type guard before use — e.g. `parseName` in `src/lib/parse-name.ts`. Never assert a request body's type with `as`.
- Return typed HTTP errors (`400`/`404`/`500`) with a JSON `{ message }` body; never throw raw strings at the client.

## Data layer (fetch → service → hook)

- All client fetching goes through `src/services/index.service.ts` (`ApiService` base class, `apiService` same-origin instance, `ApiError`; re-exported from `@/services`). Never call `fetch` directly in a component, hook, or route.
- Domain services extend `ApiService` in `src/services/<domain>.service.ts` (`class DemoService extends ApiService`, exported as a singleton) and expose raw HTTP methods only. Services are a pure data layer: no React, no TanStack Query, no cache keys, no `queryOptions` / `mutationOptions`.
- Hooks live in `src/hooks/<domain>/`, one file per hook (`use-<action>-<domain>.ts`, e.g. `src/hooks/demo/use-rename-demo-item.ts`): that hook's query/mutation options factory (`queryOptions` / `mutationOptions`) and single exported `use*` hook. Never put multiple hooks in one file. Every cache key lives in `src/lib/tags.ts` (`TAGS.<domain>.all` / `.list(...)` / `.detail(id)`). Never inline query-key arrays. No barrel in `src/hooks/`: components import each hook directly from its own file (`@/hooks/<domain>/use-<action>-<domain>`).
- Follow `.agents/skills/tanstack-query/SKILL.md` and copy the demo layout (`src/services/demo.service.ts`, `src/hooks/demo/`, `src/app/api/demo/route.ts`) as the template for new domains.

## Server layer (route handlers → service)

- Route handlers (`src/app/api/**/route.ts`) are thin: validate input, call a domain service, map the result to a response. No business logic, no direct `fetch`/DB calls, no `NextResponse` construction scattered through services.
- Business logic belongs in `src/services/<domain>.service.ts` (lifted out of the `demoStore` shape when persistence lands). Handlers must stay readable in one screen.
- Never name a `GET`/`POST`/`DELETE` handler with `function` declaration syntax — export a `const` arrow.

## Client state (Zustand)

- Zustand holds **client-only UI state** (preferences, selections, filters, ephemeral panels, drafts) in `src/store/<feature>.store.ts`. Server data belongs in TanStack Query — never duplicate API data into a Zustand store.
- Follow `.agents/skills/zustand-5/SKILL.md`. Select one field per call (`useStore((s) => s.x)`) or use `useShallow`; never `useStore()` with no selector.
- Persisted stores: explicit `version`, `partialize` data-only, `migrate`, `skipHydration: true` + rehydrate in an effect (see `src/store/demo-prefs.store.ts` and `useDemoPrefsHydrated`).
- `devtools` middleware only under `process.env.NODE_ENV === "development"`.

## Callables (react-call)

- Declare Callables with `declare<Props, Response>(...)` from `src/components/callables/store.ts` — never raw `createCallable`, never mount a Root by hand: `<CallableRoots />` in `src/providers/index.tsx` mounts every declared Root exactly once.
- Follow `.agents/skills/react-call/SKILL.md`. Use Callables for "await a value from UI" flows (confirmations, dialogs, pickers), not for presentational components or full-page flows.
- Example: `src/components/callables/confirm-dialog.tsx` → `const ok = await ConfirmDialog.call({ title })`.

## Testing & TDD (follow `.agents/skills/tdd/SKILL.md`)

- **Red before green.** Write the failing test first, then only enough code to pass it. One seam, one test, one minimal implementation per cycle. Refactor in review, not inside the red→green loop.
- **Vertical slices only.** Never write all tests first then all implementation — bulk tests verify imagined behavior. Tracer bullet per cycle.
- **Test at public seams, not internals.** Tests verify behavior through public interfaces so they survive refactors. In this repo the seams are: route handlers (`src/app/api/**/route.ts`), services (`src/services/*.service.ts`), pure logic (`src/lib/*`), store actions (`src/store/*.store.ts`). Agree the seams under test before writing tests.
- **No implementation-coupled tests** (mocking internal collaborators/private helpers), **no tautological tests** (expected value recomputed the same way the code does), **no mock drift** (mocks must come from a real contract/docs/recorded response). See `.agents/skills/tdd/tests.md` and `.agents/skills/tdd/mocking.md`.
- Tests live beside the code as `*.test.ts` / `*.test.tsx` under `src/`, run with Vitest (`pnpm test`, `pnpm test:watch`). `@/` resolves through `vitest.config.mts`. One runnable check per non-trivial logic path; no framework ceremony.

## Checks

```sh
pnpm check        # biome lint + format (incl. no-`function` plugin)
pnpm check:fix    # biome lint + format, apply fixes
pnpm typecheck    # tsc --noEmit
pnpm test         # vitest run
pnpm build        # next build
pnpm react:doctor # advisory React health scan
```

Run `pnpm check`, `pnpm typecheck`, `pnpm test`, and `pnpm build` before calling work done. `pnpm check` and `pnpm typecheck` are deterministic gates.

### React Scan

Dev-only render highlights via `src/components/react-scan.tsx`, on by default in `pnpm dev` (`NEXT_PUBLIC_REACT_SCAN` defaults true; set false to opt out). Never import `react-scan` anywhere else, and keep the `process.env.NODE_ENV !== "development"` guard inside it — that guard is what strips the library from production builds. See `.agents/skills/react-scan/SKILL.md`.

## Workflow

- Read the relevant code and this file before making changes; keep edits small and run the checks.
- Treat documented objectives as the scope contract: do not invent or add capabilities based on assumptions. Flag gaps or conflicts and ask before expanding scope.
- Skills referenced here live in `.agents/skills/`; read the matching `SKILL.md` before working in that area (`vercel-react-best-practices`, `vercel-composition-patterns`, `react-render-optimization`, `react-testing`, `tdd`, `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `tanstack-query`, `zustand-5`, `react-call`, `react-doctor`, `react-scan`, `typescript-pro`, `atomic-design-fundamentals`, `tailwind-design-system`, `web-design-guidelines`, `agent-browser`, `grill-me`, `prototype`, `next-dev-loop`, `frontend-ui-engineering`, `impeccable`, `ui-ux-pro-max`, `humanizer`).
- After editing app code, verify runtime behavior — not just compile/typecheck — via `.agents/skills/next-dev-loop/SKILL.md` (needs running `pnpm dev`, uses `/_next/mcp` + agent-browser).
- Browser QA / exploratory testing goes through `.agents/skills/agent-browser/SKILL.md` (needs the `agent-browser` CLI installed); planning debates go through `grill-me` before writing code; use `prototype` for throwaway spikes that answer a design question (delete or promote before finishing).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
