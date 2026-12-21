import { useEffect, useState } from "react";
import { create, type StateCreator } from "zustand";
import { devtools, persist } from "zustand/middleware";

export type DemoPrefsSort = "name" | "created";

type DemoPrefsData = {
	sort: DemoPrefsSort;
	compact: boolean;
};

type DemoPrefsStore = DemoPrefsData & {
	setSort: (sort: DemoPrefsSort) => void;
	toggleCompact: () => void;
	reset: () => void;
};

const INITIAL_STATE: DemoPrefsData = { sort: "created", compact: false };

const storeImpl: StateCreator<DemoPrefsStore> = (set) => ({
	...INITIAL_STATE,
	setSort: (sort) => set({ sort }),
	toggleCompact: () => set((state) => ({ compact: !state.compact })),
	reset: () => set(INITIAL_STATE),
});

/**
 * Client-only UI preferences for the demo page, persisted to localStorage.
 * Server data never lives here — that stays in TanStack Query (src/services).
 */
export const useDemoPrefsStore = create<DemoPrefsStore>()(
	persist(
		// Redux DevTools wiring only in development; production gets the plain store.
		process.env.NODE_ENV === "development"
			? (devtools(storeImpl, {
					name: "DemoPrefsStore",
				}) as StateCreator<DemoPrefsStore>)
			: storeImpl,
		{
			name: "next-seed:demo-prefs",
			version: 1,
			// Persist data only — never functions.
			partialize: (state): DemoPrefsData => ({
				sort: state.sort,
				compact: state.compact,
			}),
			// Bump `version` and extend this switch when the shape changes.
			migrate: (persisted, version) => {
				if (version !== 1) {
					return INITIAL_STATE;
				}
				return persisted as DemoPrefsData;
			},
			// Next.js SSR: don't read localStorage during render — rehydrate in an effect.
			skipHydration: true,
		},
	),
);

/** Rehydrates the persisted store on mount (client only) and reports readiness. */
export const useDemoPrefsHydrated = () => {
	const [hydrated, setHydrated] = useState(false);

	useEffect(() => {
		const unsubscribe = useDemoPrefsStore.persist.onFinishHydration(() =>
			setHydrated(true),
		);
		void useDemoPrefsStore.persist.rehydrate();
		setHydrated(useDemoPrefsStore.persist.hasHydrated());
		return unsubscribe;
	}, []);

	return hydrated;
};
