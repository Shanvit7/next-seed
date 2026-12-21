---
name: react-scan
description: Use React Scan in this Next.js app to spot unnecessary React renders during development and validate performance changes.
---

# React Scan (next-seed)

This repo uses the `react-scan` dev dependency through a client component (`src/components/react-scan.tsx`) mounted from `src/app/layout.tsx`. It only renders when `src/lib/constants.ts` finds `NODE_ENV === "development"` and `NEXT_PUBLIC_REACT_SCAN` (defaults true; set false to opt out), and `process.env.NODE_ENV` dead-code-eliminates it from production builds. The dynamic `import("react-scan")` keeps the library itself out of the production bundle.

## Use it

1. Run `pnpm dev` (`pnpm dev:scan` also forces it on) and open `http://localhost:3000`. React Scan is mounted by default in dev; set `NEXT_PUBLIC_REACT_SCAN=false` in `.env.local` to disable it.
2. Reproduce the interaction you want to inspect. React Scan highlights components that render.
3. Investigate why a component rendered before adding memoization. For timing comparisons, use React DevTools Profiler and compare the same interaction before and after.
4. Run `pnpm react:doctor` for static React diagnostics, and `pnpm exec react-doctor rules explain <rule>` when you need the why behind a finding.

Do not add React Scan to production or add one-off capture scripts. A highlight is a clue, not proof that a render is costly; prefer measured improvements over blanket memoization.
