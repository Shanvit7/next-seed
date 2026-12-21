import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { ApiService } from "@/services/index.service";
import { TAGS } from "@/services/tags";

/**
 * Demo domain service — the shape every new service should follow.
 *
 * The class extends ApiService and owns the endpoints + raw HTTP methods.
 * The queryOptions / mutationOptions factories expose the same calls to TanStack Query.
 * Hooks add React state (useQuery / useMutation + invalidation) on top.
 * Server code can reuse the same options via `queryClient.fetchQuery(...)`.
 */
export type DemoItem = {
	id: string;
	name: string;
	createdAt: string;
};

export class DemoService extends ApiService {
	list = (search?: string, signal?: AbortSignal) =>
		this.get<DemoItem[]>("/api/demo", { params: { q: search }, signal });

	find = (id: string, signal?: AbortSignal) =>
		this.get<DemoItem>(`/api/demo/${id}`, { signal });

	create = (name: string) => this.post<DemoItem>("/api/demo", { name });

	rename = ({ id, name }: { id: string; name: string }) =>
		this.patch<DemoItem>(`/api/demo/${id}`, { name });

	remove = (id: string) => this.delete(`/api/demo/${id}`);

	listQueryOptions = (search?: string) =>
		queryOptions({
			queryKey: search
				? ([...TAGS.demo.all, { search }] as const)
				: TAGS.demo.all,
			queryFn: ({ signal }) => this.list(search, signal),
			staleTime: 30_000,
		});

	detailQueryOptions = (id: string) =>
		queryOptions({
			queryKey: TAGS.demo.detail(id),
			queryFn: ({ signal }) => this.find(id, signal),
			enabled: Boolean(id),
		});

	createMutationOptions = () =>
		mutationOptions({
			mutationKey: [...TAGS.demo.all, "create"],
			mutationFn: (name: string) => this.create(name),
		});

	renameMutationOptions = () =>
		mutationOptions({
			mutationKey: [...TAGS.demo.all, "rename"],
			mutationFn: (input: { id: string; name: string }) => this.rename(input),
		});

	deleteMutationOptions = () =>
		mutationOptions({
			mutationKey: [...TAGS.demo.all, "delete"],
			mutationFn: (id: string) => this.remove(id),
		});
}

export const demoService = new DemoService();
