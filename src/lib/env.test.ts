import { describe, expect, it } from "vitest";
import { parsePublicEnv } from "@/lib/constants";
import { parseServerEnv } from "@/lib/env";

describe("server env", () => {
	it("defaults NODE_ENV to development", () => {
		expect(parseServerEnv({}).NODE_ENV).toBe("development");
	});

	it("accepts test and production", () => {
		expect(parseServerEnv({ NODE_ENV: "test" }).NODE_ENV).toBe("test");
		expect(parseServerEnv({ NODE_ENV: "production" }).NODE_ENV).toBe(
			"production",
		);
	});

	it("fails fast with the variable name on invalid values", () => {
		expect(() => parseServerEnv({ NODE_ENV: "prod" })).toThrow(/NODE_ENV/);
	});
});

describe("public env", () => {
	it("defaults NEXT_PUBLIC_REACT_SCAN to true (on in dev, stripped in prod)", () => {
		expect(parsePublicEnv({}).NEXT_PUBLIC_REACT_SCAN).toBe(true);
	});

	it("parses boolean strings, including an explicit opt-out", () => {
		expect(
			parsePublicEnv({ NEXT_PUBLIC_REACT_SCAN: "true" }).NEXT_PUBLIC_REACT_SCAN,
		).toBe(true);
		expect(
			parsePublicEnv({ NEXT_PUBLIC_REACT_SCAN: "1" }).NEXT_PUBLIC_REACT_SCAN,
		).toBe(true);
		expect(
			parsePublicEnv({ NEXT_PUBLIC_REACT_SCAN: "false" })
				.NEXT_PUBLIC_REACT_SCAN,
		).toBe(false);
		expect(
			parsePublicEnv({ NEXT_PUBLIC_REACT_SCAN: "0" }).NEXT_PUBLIC_REACT_SCAN,
		).toBe(false);
	});

	it("accepts an empty or absolute NEXT_PUBLIC_API_URL", () => {
		expect(parsePublicEnv({}).NEXT_PUBLIC_API_URL).toBe("");
		expect(
			parsePublicEnv({ NEXT_PUBLIC_API_URL: "https://api.example.com" })
				.NEXT_PUBLIC_API_URL,
		).toBe("https://api.example.com");
	});

	it("rejects a relative NEXT_PUBLIC_API_URL (endpoints are already relative)", () => {
		expect(() => parsePublicEnv({ NEXT_PUBLIC_API_URL: "/api" })).toThrow(
			/NEXT_PUBLIC_API_URL/,
		);
	});

	it("rejects non-boolean strings", () => {
		expect(() => parsePublicEnv({ NEXT_PUBLIC_REACT_SCAN: "maybe" })).toThrow(
			/NEXT_PUBLIC_REACT_SCAN/,
		);
	});
});
