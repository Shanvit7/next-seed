"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { declare } from "@/components/callables/store";

/**
 * Canonical Callable: `const ok = await ConfirmDialog.call({ title, description })`.
 * Declared anywhere, its Root is mounted automatically by <CallableRoots />.
 */
export const ConfirmDialog = declare<
	{ title: string; description?: string; confirmLabel?: string },
	boolean
>(({ call, title, description, confirmLabel = "Confirm" }) => {
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	if (!mounted) {
		return null;
	}

	const handleCancel = () => call.end(false);
	const handleConfirm = () => call.end(true);

	return createPortal(
		<div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
			<button
				type="button"
				aria-label="Cancel"
				onClick={handleCancel}
				className="absolute inset-0 bg-black/40 backdrop-blur-sm"
			/>
			<dialog
				open
				aria-label={title}
				className="relative m-0 flex w-full max-w-md flex-col rounded-xl border border-zinc-200 bg-white p-0 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
			>
				<div className="px-6 py-5">
					<p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
						{title}
					</p>
					{description ? (
						<p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
							{description}
						</p>
					) : null}
				</div>
				<div className="flex justify-end gap-2 border-t border-zinc-200 px-6 py-4 dark:border-zinc-800">
					<button
						type="button"
						onClick={handleCancel}
						className="inline-flex items-center justify-center rounded-md px-3 py-1.5 text-[13px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
					>
						Cancel
					</button>
					<button
						type="button"
						onClick={handleConfirm}
						className="inline-flex items-center justify-center rounded-md bg-red-600 px-3 py-1.5 text-[13px] font-medium text-white shadow-sm transition-colors hover:bg-red-700"
					>
						{confirmLabel}
					</button>
				</div>
			</dialog>
		</div>,
		document.body,
	);
}, 200);
