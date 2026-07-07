export const pluralise = (word, count) => {
	if (!word || word == "Devices") return word;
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
export const capitalizeFirstLetter = (str) => {
	if (!str) return "";
	return str.charAt(0).toUpperCase() + str.slice(1);
};
export const toPascalCase = (text) => text.replace(/[^a-zA-Z0-9 ]/g, "");

export const fmtTime = (epoch) => {
	const d = new Date(epoch);
	let h = d.getHours(),
		m = d.getMinutes();
	const mer = h >= 12 ? "PM" : "AM";
	h = ((h + 11) % 12) + 1;
	return `${h}:${m < 10 ? "0" + m : m} ${mer}`;
};

export const DAYS_FULL = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export function pad2(n) {
	return String(n).padStart(2, "0");
}

export const durLabel = (hourss, minutess) => {
	if (hourss === 0 && minutess === 0) return "0min";
	let s = "";
	if (hourss > 0) s += `${hourss}hrs `;
	if (minutess > 0) s += `${minutess}min`;
	return s.trim();
};
