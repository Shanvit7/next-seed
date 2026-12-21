import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { TAGS } from "@/services/tags";

/**
 * Demo domain service — the shape every new service should follow.
 *
 * The service owns the endpoints and the query keys; hooks add React state
 * (useQuery/useMutation + invalidation) on top. Server code can reuse the same
 * queryOptions/mutationOptions via `queryClient.fetchQuery(...)`.
 */
export type DemoItem = {
	id: string;
	name: string;
	createdAt: string;
};

export const demoService = {
	listQueryOptions: (search?: string) =>
		queryOptions({
			queryKey: search
				? ([...TAGS.demo.all, { search }] as const)
				: TAGS.demo.all,
			queryFn: ({ signal }) =>
				apiClient.get<DemoItem[]>("/api/demo", {
					params: { q: search },
					signal,
				}),
			staleTime: 30_000,
		}),

	detailQueryOptions: (id: string) =>
		queryOptions({
			queryKey: TAGS.demo.detail(id),
			queryFn: ({ signal }) =>
				apiClient.get<DemoItem>(`/api/demo/${id}`, { signal }),
			enabled: Boolean(id),
		}),

	createMutationOptions: () =>
		mutationOptions({
			mutationKey: [...TAGS.demo.all, "create"],
			mutationFn: (name: string) =>
				apiClient.post<DemoItem>("/api/demo", { name }),
		}),

	renameMutationOptions: () =>
		mutationOptions({
			mutationKey: [...TAGS.demo.all, "rename"],
			mutationFn: ({ id, name }: { id: string; name: string }) =>
				apiClient.patch<DemoItem>(`/api/demo/${id}`, { name }),
		}),

	deleteMutationOptions: () =>
		mutationOptions({
			mutationKey: [...TAGS.demo.all, "delete"],
			mutationFn: (id: string) => apiClient.delete(`/api/demo/${id}`),
		}),
};
