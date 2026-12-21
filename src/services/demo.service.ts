import { ApiService } from "@/services/index.service";

/**
 * Demo domain service — pure data-service layer.
 *
 * Owns endpoints + raw HTTP methods only. No React, no TanStack Query, no cache keys.
 * The matching hooks live in src/hooks/demo/ (one file per hook).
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
}

export const demoService = new DemoService();
