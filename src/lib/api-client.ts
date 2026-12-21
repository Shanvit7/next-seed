/**
 * Thin fetch utility for Next.js API routes.
 * All callers get typed responses; errors throw so TanStack Query can handle them.
 */

export class ApiError extends Error {
	constructor(
		public readonly status: number,
		message: string,
	) {
		super(message);
		this.name = "ApiError";
	}

	get isNotFound() {
		return this.status === 404;
	}

	get isConflict() {
		return this.status === 409;
	}
}

type QueryParams = Record<string, string | number | boolean | null | undefined>;

/** Builds `/api/x?foo=1&bar=true`, dropping null/undefined values. */
const withQuery = (url: string, params?: QueryParams) => {
	if (!params) {
		return url;
	}
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (value !== null && value !== undefined) {
			search.set(key, String(value));
		}
	}
	const query = search.toString();
	return query ? `${url}?${query}` : url;
};

const isRawBody = (body: unknown): body is BodyInit =>
	body instanceof File ||
	body instanceof Blob ||
	body instanceof FormData ||
	body instanceof ArrayBuffer ||
	typeof body === "string";

const parseError = async (res: Response) => {
	const body = await res.text().catch(() => res.statusText);
	try {
		return (JSON.parse(body) as { message?: string }).message ?? body;
	} catch {
		return body;
	}
};

type RequestOptions = Omit<RequestInit, "body"> & {
	body?: unknown;
	/** Query string params; null/undefined entries are dropped. */
	params?: QueryParams;
};

const request = async <T>(url: string, init?: RequestOptions): Promise<T> => {
	const { body, params, ...rest } = init ?? {};
	const res = await fetch(withQuery(url, params), {
		...rest,
		// multipart/form-data sets its own boundary header; JSON sets an explicit one.
		headers: isRawBody(body)
			? { ...rest.headers }
			: { "Content-Type": "application/json", ...rest.headers },
		body:
			body === undefined
				? undefined
				: isRawBody(body)
					? body
					: JSON.stringify(body),
	});
	if (!res.ok) {
		throw new ApiError(res.status, await parseError(res));
	}
	if (res.status === 204) {
		return undefined as T;
	}
	return (await res.json()) as T;
};

export const apiClient = {
	get: <T>(url: string, init?: Omit<RequestOptions, "method">) =>
		request<T>(url, { ...init, method: "GET" }),
	post: <T>(
		url: string,
		body?: unknown,
		init?: Omit<RequestOptions, "method" | "body">,
	) => request<T>(url, { ...init, method: "POST", body }),
	patch: <T>(
		url: string,
		body?: unknown,
		init?: Omit<RequestOptions, "method" | "body">,
	) => request<T>(url, { ...init, method: "PATCH", body }),
	put: <T>(
		url: string,
		body?: unknown,
		init?: Omit<RequestOptions, "method" | "body">,
	) => request<T>(url, { ...init, method: "PUT", body }),
	delete: <T = void>(url: string, init?: Omit<RequestOptions, "method">) =>
		request<T>(url, { ...init, method: "DELETE" }),
};
