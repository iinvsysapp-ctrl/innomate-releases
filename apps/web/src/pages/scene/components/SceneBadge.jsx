function getBadge(name = "") {
	const parts = name.trim().split(/\s+/);
	if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
	return (parts[0]?.[0] || "?").toUpperCase();
}

export default function SceneBadge({ name, size = "md", theme }) {
	const badge = getBadge(name);
	const cls =
		size === "lg" ? "w-12 h-12 text-base" : size === "sm" ? "w-8 h-8 text-xs" : "w-10 h-10 text-sm";
	return (
		<div
			className={`${cls} rounded-xl flex items-center justify-center flex-shrink-0 font-semibold`}
			style={{ background: theme.colors.primaryLight, color: theme.colors.primaryBrand }}
		>
			{badge}
		</div>
	);
}
