export const shimmerBase = {
	backgroundSize: "200% 100%",
	animation: "hz-shimmer 1.4s ease-in-out infinite",
};

export const FONT = {
	xs: "clamp(0.75rem, 0.8vw, 0.875rem)", // 12–14
	sm: "clamp(0.875rem, 1vw, 1rem)", // 14–16
	base: "clamp(1rem, 1.2vw, 1.125rem)", // 16–18
	lg: "clamp(1.125rem, 1.5vw, 1.25rem)", // 18–20
	xl: "clamp(1.25rem, 2vw, 1.5rem)", // 20–24
	"2xl": "clamp(1.5rem, 2.5vw, 2rem)", // 24–32
	"3xl": "clamp(2rem, 3vw, 2.5rem)", // 32–40
};

export const pluralise = (type) => {
	if (!type) return "Items";
	if (type.endsWith("s")) return type; // already plural
	return type + "s";
};

export const px = (fontValue, fallback) => {
	if (typeof fontValue === "number") return fontValue;
	const n = parseFloat(fontValue);
	return isNaN(n) ? fallback : n;
};
