/**
 * Central TanStack Query cache-key registry (lib layer).
 * Domain hooks and mutations read keys from here; services never touch them.
 */

const DOMAINS = {
	DEMO: "demo",
} as const;

const SCOPES = {
	LIST: "list",
	DETAIL: "detail",
	MUTATION: "mutation",
} as const;

const ACTIONS = {
	CREATE: "create",
	RENAME: "rename",
	DELETE: "delete",
} as const;

export const TAGS = {
	demo: {
		all: [DOMAINS.DEMO] as const,
		list: (search?: string) =>
			[DOMAINS.DEMO, SCOPES.LIST, { search: search ?? null }] as const,
		detail: (id: string) => [DOMAINS.DEMO, SCOPES.DETAIL, id] as const,
		mutations: {
			create: [DOMAINS.DEMO, SCOPES.MUTATION, ACTIONS.CREATE] as const,
			rename: [DOMAINS.DEMO, SCOPES.MUTATION, ACTIONS.RENAME] as const,
			delete: [DOMAINS.DEMO, SCOPES.MUTATION, ACTIONS.DELETE] as const,
		},
	},
} as const;
