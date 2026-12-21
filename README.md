# next-seed

Foundation for production Next.js apps: Next.js 16 (App Router), React 19, TypeScript strict, Tailwind v4, Biome, pnpm, husky + lint-staged, GitHub Actions CI, React Doctor + React Scan.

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
| `pnpm react:doctor` | Advisory React health scan       |

## Tooling

- **Package manager** — pnpm (pinned via `packageManager`, workspace root check disabled in `.npmrc`).
- **Node** — 22 (`.nvmrc`).
- **Lint + format** — Biome (`biome.json`): tabs, double quotes, organized imports, kebab-case filenames, `noExplicitAny` as error. `public/` is excluded from lint.
- **Git hooks** — husky `pre-commit` runs `pnpm exec lint-staged`, which runs `biome check --write` on staged JS/TS/JSON/CSS/MD files.
- **CI** — `.github/workflows/ci.yml` (install → check → typecheck → build on PR and main), `codeql.yml` (weekly + PR security scan), `react-doctor.yml` (advisory PR review).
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
- `react-doctor` — React health scan usage
- `react-scan` — dev-only React Scan workflow for this repo
- `typescript-pro` — advanced type patterns
- `atomic-design-fundamentals`, `tailwind-design-system` — component and token architecture
- `web-design-guidelines` — UI/a11y review checklist

Project conventions for agents are in `AGENTS.md`.

## Not included yet

- Test runner (Vitest / Playwright) and e2e config
- CD deploy workflow — set a target (Vercel / Docker / self-hosted) first
- Env var validation module (`src/lib/env.ts`)
