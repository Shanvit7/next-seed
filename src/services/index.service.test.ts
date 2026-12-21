import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, ApiService } from "@/services/index.service";

const mockFetch = (response: Response) => {
	const fetchMock = vi.fn<typeof fetch>(async () => response);
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
};

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("ApiService", () => {
	it("builds query strings and drops null/undefined params", async () => {
		const fetchMock = mockFetch(Response.json([{ id: "1" }]));
		const data = await new ApiService().get("/api/demo", {
			params: { q: "parcel", limit: null, skip: undefined },
		});
		expect(data).toEqual([{ id: "1" }]);
		expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/demo?q=parcel");
	});

	it("prefixes relative endpoints with baseURL, leaves absolute URLs alone", async () => {
		const fetchMock = vi.fn<typeof fetch>(async () => Response.json({}));
		vi.stubGlobal("fetch", fetchMock);
		const service = new ApiService("https://api.example.com/");
		await service.get("/products");
		await service.get("https://other.example.com/geo");
		expect(fetchMock.mock.calls[0]?.[0]).toBe(
			"https://api.example.com/products",
		);
		expect(fetchMock.mock.calls[1]?.[0]).toBe("https://other.example.com/geo");
	});

	it("sends JSON bodies with a content-type header", async () => {
		const fetchMock = mockFetch(Response.json({ ok: true }, { status: 201 }));
		await new ApiService().post("/api/demo", { name: "Parcel A" });
		const [url, init] = fetchMock.mock.calls[0] ?? [];
		expect(url).toBe("/api/demo");
		expect(init?.method).toBe("POST");
		expect(init?.body).toBe('{"name":"Parcel A"}');
		expect(init?.headers).toEqual({ "Content-Type": "application/json" });
	});

	it("throws ApiError with status and server message", async () => {
		mockFetch(
			new Response(JSON.stringify({ message: "Demo item not found" }), {
				status: 404,
			}),
		);
		const error = await new ApiService()
			.get("/api/demo/missing")
			.catch((e: unknown) => e);
		expect(error).toBeInstanceOf(ApiError);
		expect(error).toMatchObject({
			status: 404,
			message: "Demo item not found",
		});
		expect((error as ApiError).isNotFound).toBe(true);
	});

	it("returns undefined for 204 responses", async () => {
		mockFetch(new Response(null, { status: 204 }));
		await expect(
			new ApiService().delete("/api/demo/1"),
		).resolves.toBeUndefined();
	});
});
