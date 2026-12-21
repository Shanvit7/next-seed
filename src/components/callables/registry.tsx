"use client";

import { useEffect, useId, useSyncExternalStore } from "react";
import {
	callableRootsSnapshot,
	isPrimaryHost,
	registeredRoots,
	registerHost,
	subscribeCallableRoots,
} from "@/components/callables/store";

/**
 * Mounts the Root of every declared Callable, once, inside the app's own React
 * tree — Callables need the app's providers (query client), so they cannot live
 * in a detached root.
 *
 * Hosts elect themselves: the most recently mounted one paints, older mounts
 * paint nothing. Newest wins rather than oldest because after a Fast Refresh the
 * oldest entry can be a tree React already detached, which would render no Roots
 * at all. Election happens in an effect, so StrictMode's mount/unmount/mount
 * settles on one host instead of tripping react-call's single-Root guard.
 */
export const CallableRoots = () => {
	const hostId = useId();
	useSyncExternalStore(
		subscribeCallableRoots,
		callableRootsSnapshot,
		callableRootsSnapshot,
	);

	useEffect(() => registerHost(hostId), [hostId]);

	if (!isPrimaryHost(hostId)) {
		return null;
	}

	return (
		<>
			{registeredRoots().map(({ key, Root }) => (
				<Root key={key} />
			))}
		</>
	);
};
