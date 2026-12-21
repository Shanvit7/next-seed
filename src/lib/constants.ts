// Client-safe env reads. Server-only env belongs in src/lib/env.ts.
export const REACT_SCAN_ENABLED =
	process.env.NODE_ENV === "development" &&
	process.env.NEXT_PUBLIC_REACT_SCAN === "true";
