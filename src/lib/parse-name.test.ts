import { describe, expect, it } from "vitest";
import { parseName } from "@/lib/parse-name";

describe("parseName", () => {
	it("accepts a non-empty string, trimmed", () => {
		expect(parseName({ name: "  Parcel A  " })).toBe("Parcel A");
	});

	it("rejects non-objects, missing names, blanks, and non-strings", () => {
		expect(parseName(null)).toBeNull();
		expect(parseName("Parcel A")).toBeNull();
		expect(parseName({})).toBeNull();
		expect(parseName({ name: "   " })).toBeNull();
		expect(parseName({ name: 42 })).toBeNull();
	});
});
