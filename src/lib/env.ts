import { z } from "zod";

// Server-only env. Add every server-side variable here (with a type and default/optional).
// Never import this file from a Client Component: public vars live in src/lib/constants.ts.
// `serverEnv` is parsed at module load, so a bad value fails fast with the variable name.
const serverEnvSchema = z.object({
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),
});

export type ServerEnv = z.output<typeof serverEnvSchema>;

export const parseServerEnv = (
	raw: Record<string, string | undefined>,
): ServerEnv => {
	const result = serverEnvSchema.safeParse(raw);
	if (!result.success) {
		throw new Error(
			`Invalid server environment variables:\n${z.prettifyError(result.error)}`,
		);
	}
	return result.data;
};

export const serverEnv = parseServerEnv(process.env);
