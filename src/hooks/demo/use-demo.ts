import {
	mutationOptions,
	queryOptions,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { type DemoItem, demoService } from "@/services/demo.service";

/**
 * Demo domain hooks — one file per service domain: src/hooks/<domain>/use-<domain>.ts
 *
 * Owns cache keys, TanStack Query options factories, and the React hooks.
 * The service (src/services/demo.service.ts) stays pure HTTP.
 */
export const demoTags = {
	all: ["demo"] as const,
	list: (search?: string) =>
		search ? ([...demoTags.all, { search }] as const) : demoTags.all,
	detail: (id: string) => ["demo", id] as const,
} as const;

export const demoQueryOptions = {
	list: (search?: string) =>
		queryOptions({
			queryKey: demoTags.list(search),
			queryFn: ({ signal }) => demoService.list(search, signal),
			staleTime: 30_000,
		}),
	detail: (id: string) =>
		queryOptions({
			queryKey: demoTags.detail(id),
			queryFn: ({ signal }) => demoService.find(id, signal),
			enabled: Boolean(id),
		}),
};

export const demoMutationOptions = {
	create: () =>
		mutationOptions({
			mutationKey: [...demoTags.all, "create"],
			mutationFn: (name: string) => demoService.create(name),
		}),
	rename: () =>
		mutationOptions({
			mutationKey: [...demoTags.all, "rename"],
			mutationFn: (input: { id: string; name: string }) =>
				demoService.rename(input),
		}),
	remove: () =>
		mutationOptions({
			mutationKey: [...demoTags.all, "delete"],
			mutationFn: (id: string) => demoService.remove(id),
		}),
};

export const useDemoItems = (search?: string) =>
	useQuery(demoQueryOptions.list(search));

export const useDemoItem = (id: string) =>
	useQuery(demoQueryOptions.detail(id));

export const useCreateDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...demoMutationOptions.create(),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: demoTags.all }),
	});
};

export const useRenameDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...demoMutationOptions.rename(),
		onSuccess: (_item, { id }) => {
			queryClient.invalidateQueries({ queryKey: demoTags.all });
			queryClient.invalidateQueries({ queryKey: demoTags.detail(id) });
		},
	});
};

export const useDeleteDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...demoMutationOptions.remove(),
		onSuccess: (_data, id: string) => {
			queryClient.removeQueries({ queryKey: demoTags.detail(id) });
			queryClient.invalidateQueries({ queryKey: demoTags.all });
		},
	});
};

export type { DemoItem };
