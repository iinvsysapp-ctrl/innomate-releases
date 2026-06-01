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
		accentBar:    selected ? theme.colors.primaryBrand : "#C9A35F",
		labelColor:   selected ? theme.colors.primaryBrand : (isDark ? "#E2C27D" : "#92620A"),
		amountColor:  isDark ? "rgba(255,255,255,0.9)" : "#1C1208",
		pillBg:       isDark ? "rgba(201,163,95,0.15)" : "rgba(201,163,95,0.12)",
		pillFg:       isDark ? "#E2C27D"               : "#92620A",
		statusBg:     isDark ? "rgba(201,163,95,0.1)"  : "rgba(201,163,95,0.08)",
		statusBorder: isDark ? "rgba(201,163,95,0.2)"  : "rgba(201,163,95,0.2)",
		statusFg:     isDark ? "#E2C27D"               : "#92620A",
		statusDot:    "#C9A35F",
		statusText:   "Baseline month",
		subColor:     theme.colors.textSecondary,
	};
	if (state === "up") return {
		accentBar:    selected ? theme.colors.primaryBrand : (isDark ? "#10b981" : "#059669"),
		labelColor:   selected ? theme.colors.primaryBrand : (isDark ? "#6ee7b7" : "#047857"),
		amountColor:  isDark ? "rgba(255,255,255,0.9)" : "#064e3b",
		pillBg:       isDark ? "rgba(16,185,129,0.15)" : "rgba(16,185,129,0.1)",
		pillFg:       isDark ? "#6ee7b7"               : "#047857",
		statusBg:     isDark ? "rgba(16,185,129,0.08)" : "rgba(16,185,129,0.07)",
		statusBorder: isDark ? "rgba(16,185,129,0.2)"  : "rgba(16,185,129,0.2)",
		statusFg:     isDark ? "#6ee7b7"               : "#047857",
		statusDot:    isDark ? "#10b981" : "#059669",
		statusText:   "Lower than prev month",
		subColor:     theme.colors.textSecondary,
	};
	return {
		accentBar:    selected ? theme.colors.primaryBrand : (isDark ? "#ef4444" : "#dc2626"),
		labelColor:   selected ? theme.colors.primaryBrand : (isDark ? "#fca5a5" : "#991b1b"),
		amountColor:  isDark ? "rgba(255,255,255,0.9)" : "#450a0a",
		pillBg:       isDark ? "rgba(239,68,68,0.15)"  : "rgba(239,68,68,0.08)",
		pillFg:       isDark ? "#fca5a5"               : "#dc2626",
		statusBg:     isDark ? "rgba(239,68,68,0.08)"  : "rgba(239,68,68,0.05)",
		statusBorder: isDark ? "rgba(239,68,68,0.2)"   : "rgba(239,68,68,0.18)",
		statusFg:     isDark ? "#fca5a5"               : "#dc2626",
		statusDot:    isDark ? "#ef4444" : "#dc2626",
		statusText:   "Higher than prev month",
		subColor:     theme.colors.textSecondary,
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
				borderRadius: 14,
				padding: "13px 13px 13px 18px",
				cursor: "pointer",
				background: selected
					? (isDark ? "rgba(201,163,95,0.1)" : "rgba(201,163,95,0.06)")
					: (isDark ? theme.colors.card1 : "#fff"),
				border: `1.5px solid ${selected
					? theme.colors.primaryBrand
					: (isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)")}`,
				boxShadow: selected
					? "0 4px 18px rgba(196,154,26,0.14)"
					: "0 1px 5px rgba(0,0,0,0.05)",
				transition: "all 0.18s ease",
				overflow: "hidden",
				display: "flex",
				alignItems: "stretch",
				gap: 10,
			}}
		>
			{/* Left accent bar */}
			<div style={{
				position: "absolute", left: 0, top: 6, bottom: 6,
				width: 3, borderRadius: 99, background: t.accentBar,
				transition: "background 0.18s ease",
			}} />

			{/* Content */}
			<div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 7 }}>

				{/* Row 1 — label + pill */}
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
					<span style={{
						fontSize: 10, fontWeight: 700,
						letterSpacing: "0.09em", textTransform: "uppercase",
						color: t.labelColor, transition: "color 0.15s ease",
					}}>
						{month.label}
					</span>

					{isFirst ? (
						<span style={{
							display: "inline-flex", alignItems: "center", gap: 4,
							fontSize: 9, fontWeight: 700, padding: "3px 8px", borderRadius: 99,
							background: t.pillBg, color: t.pillFg,
							letterSpacing: "0.05em", textTransform: "uppercase", flexShrink: 0,
						}}>
							<span style={{ width: 5, height: 5, borderRadius: "50%", background: t.pillFg }} />
							Baseline
						</span>
					) : (
						<span style={{
							display: "inline-flex", alignItems: "center", gap: 3,
							fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 99,
							background: t.pillBg, color: t.pillFg, flexShrink: 0,
						}}>
							{month.delta >= 0
								? <TrendUpIcon size={10} color={t.pillFg} />
								: <TrendDownIcon size={10} color={t.pillFg} />}
							{month.delta >= 0 ? "+" : ""}{month.delta}%
						</span>
					)}
				</div>

				{/* Row 2 — amount + kWh + vs */}
				<div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 6 }}>
					<div style={{ display: "flex", alignItems: "baseline", gap: 7, minWidth: 0 }}>
						<span style={{
							fontSize: 22, fontWeight: 900, letterSpacing: "-0.6px",
							lineHeight: 1, color: t.amountColor, fontVariantNumeric: "tabular-nums",
						}}>
							{fmt(month.amount)}
						</span>
						{month.total_kwh != null && (
							<span style={{ fontSize: 10, fontWeight: 500, color: theme.colors.textSecondary, whiteSpace: "nowrap" }}>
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

				{/* Row 3 — status strip */}
				<div style={{
					display: "inline-flex", alignItems: "center", alignSelf: "flex-start",
					gap: 5, padding: "4px 9px", borderRadius: 7,
					background: t.statusBg, border: `1px solid ${t.statusBorder}`,
				}}>
					<span style={{ width: 6, height: 6, borderRadius: "50%", background: t.statusDot, flexShrink: 0 }} />
					<span style={{ fontSize: 10, fontWeight: 600, color: t.statusFg }}>{t.statusText}</span>
				</div>
			</div>

			{/* Open icon — mobile/tablet */}
			<button
				onClick={onClick}
				title="View details"
				style={{
					alignSelf: "center", flexShrink: 0,
					width: 28, height: 28, borderRadius: "50%",
					display: "flex", alignItems: "center", justifyContent: "center",
					border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
					background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
					cursor: "pointer", transition: "all 0.15s ease",
				}}
				className="lg:hidden"
			>
				<OpenIcon color={theme.colors.textSecondary} />
			</button>
		</div>
	);
};

export default MonthCard;
