import {
	mutationOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { demoTags } from "@/hooks/demo/demo.tags";
import { demoService } from "@/services/demo.service";

export const createDemoItemMutationOptions = () =>
	mutationOptions({
		mutationKey: [...demoTags.all, "create"],
		mutationFn: (name: string) => demoService.create(name),
	});

export const useCreateDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...createDemoItemMutationOptions(),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: demoTags.all }),
	});
};
