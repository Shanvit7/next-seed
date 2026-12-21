import { publicEnv } from "@/lib/constants";

/**
 * Base service for all client/server HTTP calls.
 * Domain services extend ApiService (or reuse `apiService`) instead of calling fetch.
 * Errors throw as ApiError so TanStack Query / route handlers can branch on status.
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

export type RequestOptions = Omit<RequestInit, "body"> & {
	body?: unknown;
	/** Query string params; null/undefined entries are dropped. */
	params?: QueryParams;
};

export class ApiService {
	private readonly baseURL: string;

	/** @param baseURL Prefix for relative endpoints (e.g. an external API origin). Empty = same origin. */
	constructor(baseURL = "") {
		this.baseURL = baseURL.replace(/\/+$/, "");
	}

	private resolveURL = (endpoint: string, params?: QueryParams) => {
		const isAbsolute =
			endpoint.startsWith("http://") || endpoint.startsWith("https://");
		const path =
			isAbsolute || this.baseURL === ""
				? endpoint
				: `${this.baseURL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
		return withQuery(path, params);
	};

	private request = async <T>(
		endpoint: string,
		init?: RequestOptions,
	): Promise<T> => {
		const { body, params, ...rest } = init ?? {};
		const res = await fetch(this.resolveURL(endpoint, params), {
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

	get = <T>(endpoint: string, init?: Omit<RequestOptions, "method">) =>
		this.request<T>(endpoint, { ...init, method: "GET" });

	post = <T>(
		endpoint: string,
		body?: unknown,
		init?: Omit<RequestOptions, "method" | "body">,
	) => this.request<T>(endpoint, { ...init, method: "POST", body });

	patch = <T>(
		endpoint: string,
		body?: unknown,
		init?: Omit<RequestOptions, "method" | "body">,
	) => this.request<T>(endpoint, { ...init, method: "PATCH", body });

	put = <T>(
		endpoint: string,
		body?: unknown,
		init?: Omit<RequestOptions, "method" | "body">,
	) => this.request<T>(endpoint, { ...init, method: "PUT", body });

	delete = <T = void>(
		endpoint: string,
		init?: Omit<RequestOptions, "method">,
	) => this.request<T>(endpoint, { ...init, method: "DELETE" });
}

/** Default same-origin instance; set NEXT_PUBLIC_API_URL to point at an external API. */
export const apiService = new ApiService(publicEnv.NEXT_PUBLIC_API_URL);
