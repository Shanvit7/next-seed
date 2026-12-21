export type DemoItem = {
	id: string;
	name: string;
	createdAt: string;
};

// ponytail: in-memory demo store on globalThis (survives HMR). Swap for a real DB when you have one.
type DemoStore = { items: Map<string, DemoItem> };
const store = (() => {
	const host = globalThis as typeof globalThis & {
		__nextSeedDemoStore?: DemoStore;
	};
	host.__nextSeedDemoStore ??= { items: new Map() };
	return host.__nextSeedDemoStore;
})();

export const demoStore = {
	list: () =>
		[...store.items.values()].sort((a, b) =>
			b.createdAt.localeCompare(a.createdAt),
		),
	get: (id: string) => store.items.get(id),
	create: (name: string): DemoItem => {
		const item: DemoItem = {
			id: crypto.randomUUID(),
			name,
			createdAt: new Date().toISOString(),
		};
		store.items.set(item.id, item);
		return item;
	},
	rename: (id: string, name: string) => {
		const item = store.items.get(id);
		if (!item) {
			return undefined;
		}
		const next = { ...item, name };
		store.items.set(id, next);
		return next;
	},
	remove: (id: string) => store.items.delete(id),
};
