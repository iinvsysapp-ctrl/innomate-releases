import { TrendDownIcon, TrendUpIcon } from "@packages/shared";

// ─── Token map ────────────────────────────────────────────────────────────────
const getTokens = (state, isDark) => {
	if (state === "first") return {
		bg:     isDark ? "rgba(201,163,95,0.08)"  : "rgba(201,163,95,0.06)",
		border: isDark ? "rgba(201,163,95,0.22)"  : "rgba(201,163,95,0.2)",
		month:  isDark ? "#E2C27D"                : "#92620A",
		amount: isDark ? "rgba(255,255,255,0.88)" : "#1C1208",
		kwh:    isDark ? "rgba(226,194,125,0.55)" : "rgba(146,98,10,0.55)",
		pillBg: isDark ? "rgba(201,163,95,0.15)"  : "rgba(201,163,95,0.12)",
		pillFg: isDark ? "#E2C27D"                : "#92620A",
		sub:    isDark ? "rgba(255,255,255,0.28)" : "rgba(146,98,10,0.45)",
		statusFg:   isDark ? "#E2C27D"            : "#92620A",
		statusText: "Baseline month",
	};
	if (state === "up") return {
		bg:     isDark ? "rgba(16,185,129,0.08)"  : "#F0FDF4",
		border: isDark ? "rgba(16,185,129,0.22)"  : "#BBF7D0",
		month:  isDark ? "#6ee7b7"                : "#047857",
		amount: isDark ? "rgba(255,255,255,0.88)" : "#064e3b",
		kwh:    isDark ? "rgba(110,231,183,0.6)"  : "rgba(16,185,129,0.55)",
		pillBg: isDark ? "rgba(16,185,129,0.15)"  : "rgba(16,185,129,0.1)",
		pillFg: isDark ? "#6ee7b7"                : "#047857",
		sub:    isDark ? "rgba(255,255,255,0.3)"  : "rgba(16,185,129,0.5)",
		statusFg:   isDark ? "#6ee7b7"            : "#047857",
		statusText: "Lower than previous",
	};
	return {
		bg:     isDark ? "rgba(239,68,68,0.08)"   : "#FFF5F5",
		border: isDark ? "rgba(239,68,68,0.22)"   : "#FECACA",
		month:  isDark ? "#fca5a5"                : "#991b1b",
		amount: isDark ? "rgba(255,255,255,0.88)" : "#450a0a",
		kwh:    isDark ? "rgba(252,165,165,0.6)"  : "rgba(239,68,68,0.5)",
		pillBg: isDark ? "rgba(239,68,68,0.15)"   : "rgba(239,68,68,0.08)",
		pillFg: isDark ? "#fca5a5"                : "#dc2626",
		sub:    isDark ? "rgba(255,255,255,0.3)"  : "rgba(239,68,68,0.45)",
		statusFg:   isDark ? "#fca5a5"            : "#dc2626",
		statusText: "Higher than previous",
	};
};

export default function SavingsRow({ item, theme }) {
	const isFirst = item.isFirstMonth === true;
	const isDark  = theme.mode === "dark";
	const state   = isFirst ? "first" : item.trendUp ? "up" : "down";
	const t       = getTokens(state, isDark);

	return (
		<div
			style={{
				borderRadius: 12,
				padding: "11px 13px",
				background: t.bg,
				border: `1px solid ${t.border}`,
				transition: "transform 0.15s ease, box-shadow 0.15s ease",
			}}
			onMouseEnter={(e) => {
				e.currentTarget.style.transform = "translateY(-1px)";
				e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.07)";
			}}
			onMouseLeave={(e) => {
				e.currentTarget.style.transform = "";
				e.currentTarget.style.boxShadow = "";
			}}
		>
			{/* Row 1 — month label + pill */}
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7 }}>
				<span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: t.month }}>
					{item.month} {item.year}
				</span>

				{isFirst ? (
					<span style={{
						display: "inline-flex", alignItems: "center", gap: 4,
						fontSize: 9, fontWeight: 700, padding: "3px 8px", borderRadius: 99,
						background: t.pillBg, color: t.pillFg,
						letterSpacing: "0.05em", textTransform: "uppercase",
					}}>
						<span style={{ width: 5, height: 5, borderRadius: "50%", background: t.pillFg }} />
						Baseline
					</span>
				) : (
					<span style={{
						display: "inline-flex", alignItems: "center", gap: 4,
						fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 99,
						background: t.pillBg, color: t.pillFg,
					}}>
						{item.trendUp
							? <TrendUpIcon size={10} color={t.pillFg} />
							: <TrendDownIcon size={10} color={t.pillFg} />}
						{item.trend}
					</span>
				)}
			</div>

			{/* Row 2 — amount + kWh + vs */}
			<div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
				<div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
					<span style={{
						fontSize: 20, fontWeight: 900, letterSpacing: "-0.5px",
						lineHeight: 1, color: t.amount, fontVariantNumeric: "tabular-nums",
					}}>
						{item.amount}
					</span>
					<span style={{ fontSize: 10, fontWeight: 500, color: t.kwh }}>{item.label}</span>
				</div>
				{!isFirst && (
					<span style={{ fontSize: 9, color: t.sub, fontWeight: 500 }}>{item.vs}</span>
				)}
			</div>
		</div>
	);
}
