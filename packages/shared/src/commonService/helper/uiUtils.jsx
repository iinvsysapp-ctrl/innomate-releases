export function pluralise(type) {
	if (!type) return "Items";
	if (type.endsWith("s")) return type; // already plural
	return type + "s";
}
