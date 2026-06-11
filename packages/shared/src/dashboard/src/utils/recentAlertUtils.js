// ─── Theme-aware style generators ──────────────────────────────────────────
export const getAlertStyles = (theme, isDark) => ({
	CRITICAL: {
		// card
		cardBg: isDark ? theme.colors.redSubtleBg : "#FEF2F2",
		border: theme.colors.red,
		borderLeft: theme.colors.red ?? "#DC2626",
		ring: { outline: `2px solid ${theme.colors.primaryBrand}`, outlineOffset: "1px" },
		// badge
		typeBg: theme.colors.redFade ?? "#FF6B6B",
		typeColor: theme.colors.red ?? "#DC2626",
		// icon
		iconColor: theme.colors.red ?? "#DC2626",
		iconBg: "#FEE2E2",
		// dot / title badge bg
		dot: theme.colors.red ?? "#DC2626",
		titleBadgeBg: isDark ? "rgba(220,38,38,0.12)" : "rgba(220,38,38,0.08)",
	},
	WARNING: {
		cardBg: isDark ? "#1C1800" : "#FFFDF0",
		border: theme.colors.yellow ?? "#F59E0B",
		borderLeft: theme.colors.yellow ?? "#F59E0B",
		ring: { outline: `2px solid ${theme.colors.primaryBrand}`, outlineOffset: "1px" },
		typeBg: isDark ? "#2A2000" : "#FEF3C7",
		typeColor: theme.colors.yellow ?? "#D97706",
		iconColor: theme.colors.yellow ?? "#D97706",
		iconBg: isDark ? "#2A2000" : "#FEF3C7",
		dot: theme.colors.yellow ?? "#D97706",
		titleBadgeBg: isDark ? "rgba(245,158,11,0.12)" : "rgba(245,158,11,0.08)",
	},
	RESOLVED: {
		cardBg: theme.colors.card2,
		border: theme.colors.card2,
		borderLeft: theme.colors.textSecondary ?? "#9CA3AF",
		ring: { outline: `2px solid ${theme.colors.primaryBrand}`, outlineOffset: "1px" },
		typeBg: "#F3F4F6",
		typeColor: "#6B7280",
		iconColor: "#9CA3AF",
		iconBg: "#F3F4F6",
		dot: "#9CA3AF",
		titleBadgeBg: isDark ? "rgba(156,163,175,0.12)" : "rgba(156,163,175,0.08)",
	},
});
export const getStatusPill = (status, t) => {
	return (
		{
			online: { background: `${t.green}22`, color: t.green },
			offline: { background: `${t.red}22`, color: t.red },
			warning: { background: `${t.yellow}20`, color: t.yellow },
		}[status] ?? {}
	);
};
