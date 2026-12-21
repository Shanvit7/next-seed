"use client";

import { type FormEvent, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/callables/confirm-dialog";
import { useCreateDemoItem } from "@/hooks/demo/use-create-demo-item";
import { useDeleteDemoItem } from "@/hooks/demo/use-delete-demo-item";
import { useDemoItems } from "@/hooks/demo/use-demo-items";
import { useRenameDemoItem } from "@/hooks/demo/use-rename-demo-item";
import {
	useDemoPrefsHydrated,
	useDemoPrefsStore,
} from "@/store/demo-prefs.store";

/**
 * Demo of the three pieces working together:
 * ApiService (src/services/index.service.ts) → DemoService (pure HTTP) → hooks (src/hooks/demo/use-*.ts: one hook per file, imported directly) → ConfirmDialog (react-call).
 */
export const DemoClient = () => {
	const [search, setSearch] = useState("");
	const [name, setName] = useState("");
	const items = useDemoItems(search || undefined);
	const sort = useDemoPrefsStore((s) => s.sort);
	const setSort = useDemoPrefsStore((s) => s.setSort);
	const compact = useDemoPrefsStore((s) => s.compact);
	const toggleCompact = useDemoPrefsStore((s) => s.toggleCompact);
	const prefsHydrated = useDemoPrefsHydrated();
	const sortedItems = useMemo(() => {
		const list = items.data ?? [];
		return [...list].sort((a, b) =>
			sort === "name"
				? a.name.localeCompare(b.name)
				: b.createdAt.localeCompare(a.createdAt),
		);
	}, [items.data, sort]);
	const createItem = useCreateDemoItem();
	const renameItem = useRenameDemoItem();
	const deleteItem = useDeleteDemoItem();

	const handleSearch = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setSearch(new FormData(event.currentTarget).get("q")?.toString() ?? "");
	};

	const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmed = name.trim();
		if (!trimmed || createItem.isPending) {
			return;
		}
		await createItem.mutateAsync(trimmed);
		setName("");
	};

	const handleRename = async (id: string, current: string) => {
		const next = window.prompt("New name", current)?.trim();
		if (!next || next === current) {
			return;
		}
		await renameItem.mutateAsync({ id, name: next });
	};

	const handleDelete = async (id: string, label: string) => {
		const confirmed = await ConfirmDialog.call({
			title: `Delete “${label}”?`,
			description:
				"Demo data only — this removes the item from the in-memory store.",
			confirmLabel: "Delete",
		});
		if (confirmed) {
			await deleteItem.mutateAsync(id);
		}
	};

	const error =
		items.error ?? createItem.error ?? renameItem.error ?? deleteItem.error;

	return (
		<main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
			<header>
				<h1 className="text-xl font-semibold">Fetch service demo</h1>
				<p className="mt-1 text-sm text-zinc-500">
					<code>src/services/index.service.ts</code> →{" "}
					<code>src/services/demo.service.ts</code> →{" "}
					<code>src/hooks/demo/use-*.ts</code> → <code>ConfirmDialog</code>{" "}
					(react-call)
				</p>
			</header>

			<form onSubmit={handleCreate} className="flex gap-2">
				<label htmlFor="new-item-name" className="sr-only">
					New item name
				</label>
				<input
					id="new-item-name"
					value={name}
					onChange={(event) => setName(event.target.value)}
					placeholder="New item name"
					className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
				/>
				<button
					type="submit"
					disabled={createItem.isPending || !name.trim()}
					className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
				>
					{createItem.isPending ? "Creating…" : "Create"}
				</button>
			</form>

			<form onSubmit={handleSearch} className="flex gap-2">
				<label htmlFor="demo-search" className="sr-only">
					Search items
				</label>
				<input
					id="demo-search"
					name="q"
					defaultValue={search}
					placeholder="Search server-side (?q=)"
					className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
				/>
				<button
					type="submit"
					className="rounded-md border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700"
				>
					Search
				</button>
			</form>

			{error ? <p className="text-sm text-red-600">{error.message}</p> : null}

			<div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
				<span>Sort (zustand, persisted):</span>
				<button
					type="button"
					onClick={() => setSort("created")}
					aria-pressed={sort === "created"}
					className={`rounded px-2 py-1 ${sort === "created" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-300 dark:border-zinc-700"}`}
				>
					Newest
				</button>
				<button
					type="button"
					onClick={() => setSort("name")}
					aria-pressed={sort === "name"}
					className={`rounded px-2 py-1 ${sort === "name" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-300 dark:border-zinc-700"}`}
				>
					Name
				</button>
				<button
					type="button"
					onClick={toggleCompact}
					aria-pressed={compact}
					className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-700"
				>
					{compact ? "Compact ✓" : "Compact"}
				</button>
				{prefsHydrated ? null : <span>restoring prefs…</span>}
			</div>

			{items.isPending ? (
				<p className="text-sm text-zinc-500">Loading…</p>
			) : items.data?.length === 0 ? (
				<p className="text-sm text-zinc-500">No items yet. Create one above.</p>
			) : (
				<ul
					className={`divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800 ${compact ? "text-xs" : ""}`}
				>
					{sortedItems.map((item) => (
						<li
							key={item.id}
							className={`flex items-center justify-between gap-2 px-4 ${compact ? "py-1" : "py-2"}`}
						>
							<span className="text-sm">{item.name}</span>
							<span className="flex gap-2 text-xs">
								<button
									type="button"
									onClick={() => handleRename(item.id, item.name)}
									className="rounded px-2 py-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
								>
									Rename
								</button>
								<button
									type="button"
									onClick={() => handleDelete(item.id, item.name)}
									className="rounded px-2 py-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
								>
									Delete
								</button>
							</span>
						</li>
					))}
				</ul>
			)}
		</main>
	);
};
