import {
	mutationOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { TAGS } from "@/lib/tags";
import { demoService } from "@/services/demo.service";

export const createDemoItemMutationOptions = () =>
	mutationOptions({
		mutationKey: TAGS.demo.mutations.create,
		mutationFn: (name: string) => demoService.create(name),
	});

export const useCreateDemoItem = () => {
	const queryClient = useQueryClient();
	return useMutation({
		...createDemoItemMutationOptions(),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: TAGS.demo.all }),
	});
};
