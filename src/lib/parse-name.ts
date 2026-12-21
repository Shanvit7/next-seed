/** Narrows an untrusted JSON body to a trimmed non-empty `name` string, or `null`. */
export const parseName = (body: unknown): string | null => {
	if (typeof body !== "object" || body === null || !("name" in body)) {
		return null;
	}
	const { name } = body;
	return typeof name === "string" && name.trim() ? name.trim() : null;
};
