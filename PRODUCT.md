# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

_(inferred from the repo brief — confirm or correct)_

- Developers and small teams starting a new production Next.js application who want a correct, opinionated baseline instead of assembling tooling from scratch.
- AI coding agents working in that repo, who consume the same conventions through `AGENTS.md` and `.agents/skills/`.

## Product Purpose

`next-seed` is a foundation for building production Next.js apps. It bundles the stack, tooling, guardrails, CI/CD, and agent skills that every production app needs so product work can start on day one. Success means a new clone passes lint, typecheck, tests, and build out of the box and a developer knows exactly where each kind of code belongs.

## Positioning

_(inferred)_ An opinionated starter where conventions are enforced deterministically (Biome rules + GritQL plugin, strict TypeScript, alias-only imports, Vitest) rather than described in prose, and where coding-agent skills for React, Next.js, Zustand, TanStack Query, TDD, and design review ship in the repo itself.

## Operating Context

- Package manager: pnpm; Node 22 (CI).
- Repository workflow: `pnpm dev`, `pnpm build`, `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm react:doctor`.
- Demo surfaces exist for every layer: `/` (starter page), `/demo` (Zustand + TanStack Query + react-call client demo), `/api/demo` and `/api/demo/[id]` (in-memory service-backed route handlers).

## Capabilities and Constraints

- Framework: Next.js App Router, React 19, TypeScript strict mode.
- Styling: Tailwind CSS v4 (`src/app/globals.css`), Tailwind-first tokens; no `px` values, no inline styles.
- Libraries wired: `@tanstack/react-query`, `zustand` v5, `react-call` v1.
- Architecture layers: `src/app` (routes, thin handlers) → `src/lib/*-service.ts` → `src/lib/api-client.ts` / `src/lib/*-store.ts` → hooks (`use-*.ts`) → components.
- Enforced code rules (Biome): tabs, double quotes, kebab-case filenames, arrow functions only, `const`, template literals, `===`, no `any`, no parent-relative imports (`@/` alias), no `function` keyword (GritQL plugin).
- Testing: Vitest co-located `*.test.ts` files.
- Registered but not installed as app runtime: `src/app/api/demo` is in-memory only; demo data is illustrative.
- Undecided: real brand identity, production theme palette, live-mode configuration.

## Brand Commitments

_(inferred)_ Developer-facing starter kit. Voice: direct, technical, no marketing copy. Name: `next-seed`.

## Evidence on Hand

- `README.md` — stack, scripts, repo layout, skills list, CI.
- `AGENTS.md` — engineering rules, architecture contract, workflow.
- `src/app/page.tsx`, `src/app/demo/*`, `src/app/api/demo/*` — working demo implementation.
- `src/lib/demo-store.test.ts`, `src/lib/parse-name.test.ts` — unit tests.
- No real brand assets, logos, testimonials, or production content exist; do not fabricate them.

## Product Principles

_(inferred)_

1. Conventions a machine can check beat conventions a human must remember.
2. Every layer has one obvious home; route handlers stay thin and services own logic.
3. Ship with the checks green: lint, types, tests, and build are part of the definition of done.
4. The starter demonstrates each pattern with a small, deletable demo, not a large fictional app.

## Accessibility & Inclusion

_(inferred from AGENTS.md, which follows the Web Interface Guidelines)_ Baseline: WCAG AA contrast, visible keyboard focus, semantic HTML, labelled controls, `prefers-reduced-motion` respected, no JS-only critical content.
