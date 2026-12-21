import { z } from "zod";

// Client-safe env reads. Server-only env belongs in src/lib/env.ts.
// Only NEXT_PUBLIC_* vars are exposed to the browser; validate them here once.
const publicEnvSchema = z.object({
	NEXT_PUBLIC_REACT_SCAN: z.stringbool().default(true),
	NEXT_PUBLIC_API_URL: z.url().or(z.literal("")).default(""),
});

export type PublicEnv = z.output<typeof publicEnvSchema>;

export const parsePublicEnv = (
	raw: Record<string, string | undefined>,
): PublicEnv => {
	const result = publicEnvSchema.safeParse(raw);
	if (!result.success) {
		throw new Error(
			`Invalid public environment variables:\n${z.prettifyError(result.error)}`,
		);
	}
	return result.data;
};

// Literal `process.env.NEXT_PUBLIC_*` access is required for Next.js inlining.
export const publicEnv = parsePublicEnv({
	NEXT_PUBLIC_REACT_SCAN: process.env.NEXT_PUBLIC_REACT_SCAN,
	NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

export const REACT_SCAN_ENABLED =
	process.env.NODE_ENV === "development" && publicEnv.NEXT_PUBLIC_REACT_SCAN;
