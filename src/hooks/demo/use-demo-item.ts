import { queryOptions, useQuery } from "@tanstack/react-query";
import { TAGS } from "@/lib/tags";
import { demoService } from "@/services/demo.service";

export const demoItemQueryOptions = (id: string) =>
	queryOptions({
		queryKey: TAGS.demo.detail(id),
		queryFn: ({ signal }) => demoService.find(id, signal),
		enabled: Boolean(id),
	});

export const useDemoItem = (id: string) => useQuery(demoItemQueryOptions(id));
