"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, type ReactNode, Suspense, useState } from "react";

// Dev-only: dynamic import guarded by NODE_ENV keeps the devtools bundle out of production.
const ReactQueryDevtools =
	process.env.NODE_ENV === "development"
		? lazy(() =>
				import("@tanstack/react-query-devtools").then((m) => ({
					default: m.ReactQueryDevtools,
				})),
			)
		: null;

/**
 * A fresh QueryClient is created per mount to avoid shared state across requests
 * (and across SSR renders). Defaults favor cached-while-refetching over skeleton
 * flashes; mutations invalidate their own keys explicitly (see src/hooks/use-*.ts).
 */
export const QueryProvider = ({ children }: { children: ReactNode }) => {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: {
						staleTime: 60_000,
						gcTime: 5 * 60_000,
						retry: 1,
						refetchOnWindowFocus: false,
					},
				},
			}),
	);

	return (
		<QueryClientProvider client={queryClient}>
			{children}
			{ReactQueryDevtools ? (
				<Suspense fallback={null}>
					<ReactQueryDevtools initialIsOpen={false} />
				</Suspense>
			) : null}
		</QueryClientProvider>
	);
};
