import { queryOptions, useQuery } from "@tanstack/react-query";
import { TAGS } from "@/lib/tags";
import { demoService } from "@/services/demo.service";

export const demoItemsQueryOptions = (search?: string) =>
	queryOptions({
		queryKey: TAGS.demo.list(search),
		queryFn: ({ signal }) => demoService.list(search, signal),
		staleTime: 30_000,
	});

export const useDemoItems = (search?: string) =>
	useQuery(demoItemsQueryOptions(search));
