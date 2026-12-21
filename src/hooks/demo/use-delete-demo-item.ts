import {
	mutationOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { demoTags } from "@/hooks/demo/demo.tags";
import { demoService } from "@/services/demo.service";

export const deleteDemoItemMutationOptions = () =>
	mutationOptions({
		mutationKey: [...demoTags.all, "delete"],
		mutationFn: (id: string) => demoService.remove(id),
	});

export const useDeleteDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...deleteDemoItemMutationOptions(),
		onSuccess: (_data, id: string) => {
			queryClient.removeQueries({ queryKey: demoTags.detail(id) });
			queryClient.invalidateQueries({ queryKey: demoTags.all });
		},
	});
};
