import { TrendDownIcon, TrendUpIcon } from "@packages/shared";

// ─── Token map — uses primary brand (#C9A35F amber) throughout ───────────────
const getTokens = (state, isDark) => {
	if (state === "first") return {
		bg:     isDark ? "rgba(201,163,95,0.08)"  : "rgba(201,163,95,0.06)",
		border: isDark ? "rgba(201,163,95,0.22)"  : "rgba(201,163,95,0.2)",
		bar:    "#C9A35F",
		month:  isDark ? "#E2C27D"                : "#92620A",
		amount: isDark ? "rgba(255,255,255,0.88)" : "#1C1208",
		kwh:    isDark ? "rgba(226,194,125,0.55)" : "rgba(146,98,10,0.55)",
		pillBg: isDark ? "rgba(201,163,95,0.15)"  : "rgba(201,163,95,0.12)",
		pillFg: isDark ? "#E2C27D"                : "#92620A",
		sub:    isDark ? "rgba(255,255,255,0.28)" : "rgba(146,98,10,0.45)",
		statusBg:     isDark ? "rgba(201,163,95,0.1)"  : "rgba(201,163,95,0.08)",
		statusBorder: isDark ? "rgba(201,163,95,0.22)" : "rgba(201,163,95,0.22)",
		statusFg:     isDark ? "#E2C27D"               : "#92620A",
		statusText:   "Baseline month",
	};
	if (state === "up") return {
		bg:     isDark ? "rgba(16,185,129,0.08)"  : "rgba(16,185,129,0.05)",
		border: isDark ? "rgba(16,185,129,0.22)"  : "rgba(16,185,129,0.18)",
		bar:    isDark ? "#10b981"                : "#059669",
		month:  isDark ? "#6ee7b7"                : "#047857",
		amount: isDark ? "rgba(255,255,255,0.88)" : "#064e3b",
		kwh:    isDark ? "rgba(110,231,183,0.6)"  : "rgba(16,185,129,0.55)",
		pillBg: isDark ? "rgba(16,185,129,0.15)"  : "rgba(16,185,129,0.1)",
		pillFg: isDark ? "#6ee7b7"                : "#047857",
		sub:    isDark ? "rgba(255,255,255,0.3)"  : "rgba(16,185,129,0.5)",
		statusBg:     isDark ? "rgba(16,185,129,0.08)" : "rgba(16,185,129,0.07)",
		statusBorder: isDark ? "rgba(16,185,129,0.2)"  : "rgba(16,185,129,0.2)",
		statusFg:     isDark ? "#6ee7b7"               : "#047857",
		statusText:   "Lower than previous",
	};
	return {
		bg:     isDark ? "rgba(239,68,68,0.08)"   : "rgba(239,68,68,0.04)",
		border: isDark ? "rgba(239,68,68,0.22)"   : "rgba(239,68,68,0.16)",
		bar:    isDark ? "#ef4444"                : "#dc2626",
		month:  isDark ? "#fca5a5"                : "#991b1b",
		amount: isDark ? "rgba(255,255,255,0.88)" : "#450a0a",
		kwh:    isDark ? "rgba(252,165,165,0.6)"  : "rgba(239,68,68,0.5)",
		pillBg: isDark ? "rgba(239,68,68,0.15)"   : "rgba(239,68,68,0.08)",
		pillFg: isDark ? "#fca5a5"                : "#dc2626",
		sub:    isDark ? "rgba(255,255,255,0.3)"  : "rgba(239,68,68,0.45)",
		statusBg:     isDark ? "rgba(239,68,68,0.08)"  : "rgba(239,68,68,0.05)",
		statusBorder: isDark ? "rgba(239,68,68,0.2)"   : "rgba(239,68,68,0.18)",
		statusFg:     isDark ? "#fca5a5"               : "#dc2626",
		statusText:   "Higher than previous",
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
				position: "relative",
				borderRadius: 14,
				padding: "12px 14px 12px 17px",
				background: t.bg,
				border: `1px solid ${t.border}`,
				overflow: "hidden",
				transition: "transform 0.15s ease, box-shadow 0.15s ease",
			}}
			onMouseEnter={(e) => {
				e.currentTarget.style.transform = "translateY(-1px)";
				e.currentTarget.style.boxShadow = "0 4px 14px rgba(0,0,0,0.08)";
			}}
			onMouseLeave={(e) => {
				e.currentTarget.style.transform = "";
				e.currentTarget.style.boxShadow = "";
			}}
		>
			{/* Left colour bar */}
			<div style={{
				position: "absolute", left: 0, top: 6, bottom: 6,
				width: 3, borderRadius: 99, background: t.bar,
			}} />

			{/* Row 1 — month label + pill */}
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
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
						{item.trendUp ? <TrendUpIcon size={10} color={t.pillFg} /> : <TrendDownIcon size={10} color={t.pillFg} />}
						{item.trend}
					</span>
				)}
			</div>

			{/* Row 2 — amount + kWh */}
			<div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 8 }}>
				<div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
					<span style={{
						fontSize: 22, fontWeight: 900, letterSpacing: "-0.6px",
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

			{/* Row 3 — status strip */}
			<div style={{
				paddingTop: 7, borderTop: `1px solid ${t.border}`,
				display: "flex", alignItems: "center", gap: 5,
			}}>
				<span style={{ width: 6, height: 6, borderRadius: "50%", background: t.bar, flexShrink: 0 }} />
				<span style={{ fontSize: 10, fontWeight: 600, color: t.statusFg }}>{t.statusText}</span>
			</div>
		</div>
	);
}
