import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type DemoItem, demoService } from "@/services/demo.service";
import { TAGS } from "@/services/tags";

export const useDemoItems = (search?: string) =>
	useQuery(demoService.listQueryOptions(search));

export const useDemoItem = (id: string) =>
	useQuery(demoService.detailQueryOptions(id));

export const useCreateDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...demoService.createMutationOptions(),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: TAGS.demo.all }),
	});
};

export const useRenameDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...demoService.renameMutationOptions(),
		onSuccess: (_item, { id }) => {
			queryClient.invalidateQueries({ queryKey: TAGS.demo.all });
			queryClient.invalidateQueries({ queryKey: TAGS.demo.detail(id) });
		},
	});
};

export const useDeleteDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...demoService.deleteMutationOptions(),
		onSuccess: (_data, id: string) => {
			queryClient.removeQueries({ queryKey: TAGS.demo.detail(id) });
			queryClient.invalidateQueries({ queryKey: TAGS.demo.all });
		},
	});
};

export type { DemoItem };
