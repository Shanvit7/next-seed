import {
	mutationOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { TAGS } from "@/lib/tags";
import { demoService } from "@/services/demo.service";

export const renameDemoItemMutationOptions = () =>
	mutationOptions({
		mutationKey: TAGS.demo.mutations.rename,
		mutationFn: (input: { id: string; name: string }) =>
			demoService.rename(input),
	});

export const useRenameDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...renameDemoItemMutationOptions(),
		onSuccess: (_item, { id }) => {
			queryClient.invalidateQueries({ queryKey: TAGS.demo.all });
			queryClient.invalidateQueries({ queryKey: TAGS.demo.detail(id) });
		},
	});
};
