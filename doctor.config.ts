import { defineConfig } from "react-doctor/api";

export default defineConfig({
	ignore: {
		overrides: [
			// react-call Callables are components passed to createCallable/declare at
			// module scope — the library's own API, not an accidental inline HOC.
			{
				files: ["src/components/callables/**"],
				rules: ["react-doctor/no-inline-hoc-on-component"],
			},
		],
	},
});
