// components/dashboard/DeviceHealth/utils.js
export const getTooltipPalette = (theme) => {
	const isDark = theme.mode === "dark";

	return {
		bg: isDark ? "#0E0E10" : "#FFFFFF",
		border: isDark ? "rgba(255,255,255,0.08)" : theme.colors.divider1,
		title: isDark ? "#FFFFFF" : theme.colors.textPrimary,
		text: isDark ? "rgba(255,255,255,0.55)" : theme.colors.textSecondary,
		divider: isDark ? "rgba(255,255,255,0.08)" : theme.colors.divider1,
		caret: isDark ? "#0E0E10" : "#FFFFFF",
		statBg: isDark ? "rgba(255,255,255,0.06)" : theme.colors.cardActive,
		barTrack: isDark ? "rgba(255,255,255,0.1)" : theme.colors.cardPassive,
		mute: isDark ? "rgba(255,255,255,0.4)" : theme.colors.textSecondary,
		footnote: isDark ? "rgba(255,255,255,0.38)" : theme.colors.textSecondary,
		shadow: isDark
			? "0 12px 40px rgba(0,0,0,0.45)"
			: "0 12px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
	};
};
