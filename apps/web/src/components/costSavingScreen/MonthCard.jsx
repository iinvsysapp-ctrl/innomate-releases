import { useTheme } from "@innomate/theme";
import { TrendDownIcon, TrendUpIcon } from "@packages/shared";
import OpenIcon from "@packages/shared/src/commonAssets/icons/OpenIcon";

const fmt = (n) => {
	if (n == null || isNaN(n)) return "—";
	return "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const getTokens = (state, selected, theme) => {
	const isDark = theme.mode === "dark";

	if (state === "first") return {
		// First / baseline → white neutral
		cardBg:     selected ? (isDark ? "rgba(201,163,95,0.1)" : "rgba(201,163,95,0.06)") : (isDark ? theme.colors.card1 : "#fff"),
		cardBorder: selected ? theme.colors.primaryBrand : (isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"),
		labelColor: selected ? theme.colors.primaryBrand : (isDark ? "#E2C27D" : "#92620A"),
		amountColor:isDark ? "rgba(255,255,255,0.9)" : "#1C1208",
		pillBg:     isDark ? "rgba(201,163,95,0.15)" : "rgba(201,163,95,0.1)",
		pillFg:     isDark ? "#E2C27D"               : "#92620A",
		subColor:   theme.colors.textSecondary,
	};

	if (state === "up") return {
		// Lower than previous → green tinted bg
		cardBg:     selected
			? (isDark ? "rgba(201,163,95,0.1)" : "rgba(201,163,95,0.06)")
			: (isDark ? "rgba(16,185,129,0.08)" : "#F0FDF4"),
		cardBorder: selected
			? theme.colors.primaryBrand
			: (isDark ? "rgba(16,185,129,0.25)" : "#BBF7D0"),
		labelColor: selected ? theme.colors.primaryBrand : (isDark ? "#6ee7b7" : "#047857"),
		amountColor:isDark ? "rgba(255,255,255,0.9)" : "#064e3b",
		pillBg:     isDark ? "rgba(16,185,129,0.15)" : "rgba(16,185,129,0.1)",
		pillFg:     isDark ? "#6ee7b7"               : "#047857",
		subColor:   theme.colors.textSecondary,
	};

	// Higher than previous → red tinted bg
	return {
		cardBg:     selected
			? (isDark ? "rgba(201,163,95,0.1)" : "rgba(201,163,95,0.06)")
			: (isDark ? "rgba(239,68,68,0.08)" : "#FFF5F5"),
		cardBorder: selected
			? theme.colors.primaryBrand
			: (isDark ? "rgba(239,68,68,0.25)" : "#FECACA"),
		labelColor: selected ? theme.colors.primaryBrand : (isDark ? "#fca5a5" : "#991b1b"),
		amountColor:isDark ? "rgba(255,255,255,0.9)" : "#450a0a",
		pillBg:     isDark ? "rgba(239,68,68,0.15)"  : "rgba(239,68,68,0.08)",
		pillFg:     isDark ? "#fca5a5"               : "#dc2626",
		subColor:   theme.colors.textSecondary,
	};
};

const MonthCard = ({ month, selected, onClick }) => {
	const { theme } = useTheme();
	const isDark  = theme.mode === "dark";
	const isFirst = month.isFirstMonth === true;
	const state   = isFirst ? "first" : month.saved ? "up" : "down";
	const t       = getTokens(state, selected, theme);

	return (
		<div
			onClick={(e) => {
				if (window.innerWidth <= 1024) e.stopPropagation();
				else onClick();
			}}
			style={{
				position: "relative",
				borderRadius: 12,
				padding: "10px 12px",
				cursor: "pointer",
				background: t.cardBg,
				border: `1px solid ${t.cardBorder}`,
				boxShadow: selected ? "0 2px 12px rgba(196,154,26,0.12)" : "0 1px 4px rgba(0,0,0,0.05)",
				transition: "all 0.15s ease",
				overflow: "hidden",
				display: "flex",
				alignItems: "center",
				gap: 10,
			}}
		>
			{/* Content */}
			<div style={{ flex: 1, minWidth: 0 }}>

				{/* Row 1 — label + pill */}
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 4 }}>
					<span style={{
						fontSize: 10, fontWeight: 700,
						letterSpacing: "0.08em", textTransform: "uppercase",
						color: t.labelColor, transition: "color 0.15s ease",
					}}>
						{month.label}
					</span>

					{isFirst ? (
						<span style={{
							display: "inline-flex", alignItems: "center", gap: 3,
							fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 99,
							background: t.pillBg, color: t.pillFg,
							letterSpacing: "0.05em", textTransform: "uppercase", flexShrink: 0,
						}}>
							<span style={{ width: 4, height: 4, borderRadius: "50%", background: t.pillFg }} />
							Baseline
						</span>
					) : (
						<span style={{
							display: "inline-flex", alignItems: "center", gap: 3,
							fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 99,
							background: t.pillBg, color: t.pillFg, flexShrink: 0,
						}}>
							{month.delta >= 0
								? <TrendUpIcon size={9} color={t.pillFg} />
								: <TrendDownIcon size={9} color={t.pillFg} />}
							{month.delta >= 0 ? "+" : ""}{month.delta}%
						</span>
					)}
				</div>

				{/* Row 2 — amount + kWh + vs */}
				<div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 6 }}>
					<div style={{ display: "flex", alignItems: "baseline", gap: 5, minWidth: 0 }}>
						<span style={{
							fontSize: 17, fontWeight: 900, letterSpacing: "-0.4px",
							lineHeight: 1, color: t.amountColor, fontVariantNumeric: "tabular-nums",
						}}>
							{fmt(month.amount)}
						</span>
						{month.total_kwh != null && (
							<span style={{ fontSize: 9.5, fontWeight: 500, color: theme.colors.textSecondary, whiteSpace: "nowrap" }}>
								{Number(month.total_kwh ?? 0).toFixed(2)} kWh
							</span>
						)}
					</div>
					{!isFirst && (
						<span style={{ fontSize: 9, color: t.subColor, fontWeight: 500, whiteSpace: "nowrap", flexShrink: 0 }}>
							vs {month.vs}
						</span>
					)}
				</div>
			</div>

			{/* Open icon — tablet/mobile only (hidden on desktop via lg:hidden) */}
			<button
				onClick={onClick}
				title="View details"
				style={{
					alignSelf: "center", flexShrink: 0,
					width: 24, height: 24, borderRadius: "50%",
					alignItems: "center", justifyContent: "center",
					border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)"}`,
					background: "transparent",
					cursor: "pointer",
				}}
				className="flex lg:hidden"
			>
				<OpenIcon color={theme.colors.textSecondary} />
			</button>
		</div>
	);
};

export default MonthCard;
