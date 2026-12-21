import {
	mutationOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { TAGS } from "@/lib/tags";
import { demoService } from "@/services/demo.service";

export const deleteDemoItemMutationOptions = () =>
	mutationOptions({
		mutationKey: TAGS.demo.mutations.delete,
		mutationFn: (id: string) => demoService.remove(id),
	});

export const useDeleteDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...deleteDemoItemMutationOptions(),
		onSuccess: (_data, id: string) => {
			queryClient.removeQueries({ queryKey: TAGS.demo.detail(id) });
			queryClient.invalidateQueries({ queryKey: TAGS.demo.all });
		},
	});
};
