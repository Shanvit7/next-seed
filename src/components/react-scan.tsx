"use client";

import { useEffect } from "react";

// Dev-only instrumentation. The `process.env.NODE_ENV` guard is statically replaced at build time, so production builds drop the import entirely.
const ReactScan = () => {
	useEffect(() => {
		if (process.env.NODE_ENV !== "development") {
			return;
		}

		let cancelled = false;

		void import("react-scan").then(({ scan }) => {
			if (!cancelled) {
				scan({ enabled: true });
			}
		});

		return () => {
			cancelled = true;
		};
	}, []);

	return null;
};

export { ReactScan };
