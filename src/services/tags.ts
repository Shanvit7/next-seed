/**
 * Central registry of all TanStack Query cache keys.
 *
 * Rules:
 *  - Every domain owns a top-level key (first element).
 *  - Sub-keys narrow scope for granular invalidation.
 *  - `as const` keeps keys as literal tuples, not string[].
 *
 * Usage:
 *   useQuery({ queryKey: TAGS.demo.all })
 *   queryClient.invalidateQueries({ queryKey: TAGS.demo.all })
 */
export const TAGS = {
	demo: {
		all: ["demo"] as const,
		detail: (id: string) => ["demo", id] as const,
	},
} as const;
