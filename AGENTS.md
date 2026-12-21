# Agent instructions

## Code style

- Never use `any`, `as any`, or `@ts-ignore` to silence a type error; give the value a real type (`unknown` plus a narrowing guard, a generic parameter, or a discriminated union). Biome's `suspicious/noExplicitAny` is an error, so `pnpm check` enforces it.
- Use `const` arrow functions; do not use function declarations. Never use `var`; use template literals for interpolation and strict equality (`===`/`!==`). Do not rewrite untouched scaffold only to change syntax style.
- Use the configured `@/` alias for project-local imports under `src/`; avoid relative imports between handwritten app modules.
- Style React UI with Tailwind utilities directly in `className`; do not add one-off component or page selectors to `src/app/globals.css`. Keep `globals.css` for Tailwind setup, `@theme` tokens, global resets, and behavior Tailwind cannot express cleanly.
- Do not use CSS `px` units for dimensions. Prefer Tailwind spacing/size utilities (`h-32`, `px-4`, `mx-8`); when an arbitrary value is necessary, use `rem`, `em`, or a fluid unit.
- Do not use inline `style` props for static presentation. Reuse existing theme tokens.

## Environment variables

- Read `process.env` only in `src/lib/env.ts` (server) and `NEXT_PUBLIC_*` only in `src/lib/constants.ts` (client-safe exports). Do not read env inline in other application modules.

## Component architecture

- Follow `.agents/skills/atomic-design-fundamentals/SKILL.md`: treat design tokens as quarks, reusable controls as atoms, and compose components upward; routes should use reusable components instead of embedding them.
- Follow `.agents/skills/vercel-react-best-practices/SKILL.md` and `.agents/skills/vercel-composition-patterns/SKILL.md` when writing React/Next.js code, and `.agents/skills/react-render-optimization/SKILL.md` before reaching for `memo`/`useMemo`.
- Default to Server Components. Add `"use client"` only at the leaf that needs state, effects, or browser APIs.
- Define event handlers as named `const handleX = (...) => ...` inside the component and pass them by reference (`onClick={handleClose}`). Do not inline arrow functions in JSX props.

## Naming

- Use kebab-case for JavaScript/TypeScript filenames and directories; Biome enforces this with `style/useFilenamingConvention`. Framework-required exceptions (Next.js `page.tsx`, `layout.tsx`, `route.ts`, `error.tsx`, `not-found.tsx`, `loading.tsx`) are already kebab-case.

## Workflow

- Read the relevant code and this file before making changes; keep edits small and run the relevant checks.
- Do not commit changes unless user explicitly asks.

### Checks

```sh
pnpm check        # biome lint + format
pnpm typecheck    # tsc --noEmit
pnpm build        # next build
pnpm react:doctor # advisory React health scan
```

### React Scan

Dev-only render highlights via `src/components/react-scan.tsx`. Run `pnpm dev:scan` (`NEXT_PUBLIC_REACT_SCAN=true`), never import `react-scan` anywhere else, and keep the `process.env.NODE_ENV !== "development"` guard inside it — that guard is what strips the library from production builds. See `.agents/skills/react-scan/SKILL.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
