export const pluralise = (word, count) => {
	if (!word) return word;
	if (count === 1) return word;

	const lower = word.toLowerCase();

	if (lower.endsWith("y")) return word.slice(0, -1) + "ies";

	if (
		lower.endsWith("s") ||
		lower.endsWith("x") ||
		lower.endsWith("z") ||
		lower.endsWith("ch") ||
		lower.endsWith("sh")
	) {
		return word + "es";
	}

	return word + "s";
};

export const toPascalCase = (text) => text.replace(/[^a-zA-Z0-9 ]/g, "");
