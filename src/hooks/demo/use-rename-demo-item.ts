import {
	mutationOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { demoTags } from "@/hooks/demo/demo.tags";
import { demoService } from "@/services/demo.service";

export const renameDemoItemMutationOptions = () =>
	mutationOptions({
		mutationKey: [...demoTags.all, "rename"],
		mutationFn: (input: { id: string; name: string }) =>
			demoService.rename(input),
	});

export const useRenameDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...renameDemoItemMutationOptions(),
		onSuccess: (_item, { id }) => {
			queryClient.invalidateQueries({ queryKey: demoTags.all });
			queryClient.invalidateQueries({ queryKey: demoTags.detail(id) });
		},
	});
};
