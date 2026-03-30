export * from "./payloadcreation";
export * from "./api_helper";

export const trimAllFieldsInObjectAndChildren = (data) => {
	if (typeof data === "string") return data.trim();
	if (Array.isArray(data)) return data.map(trimAllFieldsInObjectAndChildren);
	if (data !== null && typeof data === "object") {
		return Object.fromEntries(
			Object.entries(data).map(([k, v]) => [k, trimAllFieldsInObjectAndChildren(v)]),
		);
	}
	return data;
};
