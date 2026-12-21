"use client";

import type { ReactNode } from "react";
import { CallableRoots } from "@/components/callables/registry";
import { QueryProvider } from "@/providers/query-provider";

/** Client-side provider tree. Server Components stay outside; pass them as children. */
export const Providers = ({ children }: { children: ReactNode }) => (
	<QueryProvider>
		{children}
		<CallableRoots />
	</QueryProvider>
);
