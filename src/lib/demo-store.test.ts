import { describe, expect, it } from "vitest";
import { demoStore } from "@/lib/demo-store";

describe("demoStore", () => {
	it("creates, renames, and removes an item", () => {
		const created = demoStore.create("Parcel A");
		expect(demoStore.get(created.id)?.name).toBe("Parcel A");

		const renamed = demoStore.rename(created.id, "Parcel B");
		expect(renamed?.name).toBe("Parcel B");
		expect(demoStore.get(created.id)?.name).toBe("Parcel B");

		expect(demoStore.remove(created.id)).toBe(true);
		expect(demoStore.get(created.id)).toBeUndefined();
	});

	it("rename and remove on an unknown id report failure without throwing", () => {
		expect(demoStore.rename("missing", "X")).toBeUndefined();
		expect(demoStore.remove("missing")).toBe(false);
	});
});
