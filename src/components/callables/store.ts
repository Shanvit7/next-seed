import type { ComponentType } from "react";
import { createCallable, type UserComponent } from "react-call";

/**
 * Registry of every Callable's Root, in the app's own React tree.
 *
 * Why it exists: react-call throws "No <Root> found!" when `call()` runs with no
 * mounted Root, and a hand-maintained mount list in the layout silently rots the
 * first time someone adds a dialog and forgets the mount. Declaring a Callable
 * is now the only step — `declare()` registers its Root, `<CallableRoots />`
 * renders every registered Root once.
 *
 * react-call throws "Multiple instances of <Root> found!" the moment two Roots
 * are alive, so both routes to that are closed here:
 * 1. The store lives on `globalThis`, not module scope, and registration is
 *    identity-deduped — Next dev can hold two live copies of a module, and a
 *    module-scope array then loses registrations or holds the same Callable twice.
 * 2. Exactly one host paints (see registry.tsx): the most recently mounted host
 *    wins, so a stale tree kept alive by Fast Refresh cannot hold the job while
 *    rendering nothing.
 *
 * ponytail: Fast Refresh creates a new Callable object per edit, so the old Root
 * stays registered until reload. Ghost Roots carry no calls, so they are inert.
 */
type RegisteredRoot = { key: number; Root: ComponentType };

type RootStore = {
	roots: RegisteredRoot[];
	nextKey: number;
	listeners: Set<() => void>;
	hosts: string[];
};

const REGISTRY_KEY = "__nextSeedCallableRoots";

const store: RootStore = (() => {
	const host = globalThis as typeof globalThis & {
		[REGISTRY_KEY]?: Partial<RootStore>;
	};
	// Field-by-field, not `??=`: a Fast Refresh keeps the old object and its old
	// shape, so a newly added field would arrive undefined.
	const stored = host[REGISTRY_KEY];
	const existing = stored ?? {};
	if (!stored) {
		host[REGISTRY_KEY] = existing;
	}
	existing.roots ??= [];
	existing.nextKey ??= 0;
	existing.listeners ??= new Set();
	existing.hosts ??= [];
	return existing as RootStore;
})();

const notify = () => {
	for (const listener of store.listeners) {
		listener();
	}
};

export const subscribeCallableRoots = (listener: () => void) => {
	store.listeners.add(listener);
	return () => {
		store.listeners.delete(listener);
	};
};

// Snapshot is a number, not the arrays: useSyncExternalStore compares identity,
// and a replaced array would re-render every host on every registration.
export const callableRootsSnapshot = () =>
	store.roots.length + store.hosts.length * 1000;

export const registeredRoots = () => store.roots;

export const registerHost = (hostId: string) => {
	store.hosts.push(hostId);
	notify();
	return () => {
		store.hosts = store.hosts.filter((id) => id !== hostId);
		notify();
	};
};

/** The most recently mounted host paints; older ones render nothing. */
export const isPrimaryHost = (hostId: string) =>
	store.hosts[store.hosts.length - 1] === hostId;

/** Drop-in replacement for `createCallable` that also registers the Root. */
export const declare = <
	Props = void,
	Response = void,
	RootProps = Record<string, never>,
>(
	component: UserComponent<Props, Response, RootProps>,
	unmountingDelay?: number,
) => {
	const callable = createCallable(component, unmountingDelay);
	const root = callable as unknown as ComponentType;
	if (!store.roots.some((entry) => entry.Root === root)) {
		store.roots.push({ key: store.nextKey++, Root: root });
		notify();
	}
	return callable;
};
