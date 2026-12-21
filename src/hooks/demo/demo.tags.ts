/** Demo domain TanStack Query cache keys. Keys live with hooks, never in services. */
export const demoTags = {
	all: ["demo"] as const,
	list: (search?: string) =>
		search ? ([...demoTags.all, { search }] as const) : demoTags.all,
	detail: (id: string) => ["demo", id] as const,
} as const;
