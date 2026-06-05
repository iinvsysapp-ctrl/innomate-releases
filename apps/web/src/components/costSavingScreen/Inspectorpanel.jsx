import {
	AiEfficiencyicon,
	CostIcon,
	PeakEnergyIcon,
	TrendDownIcon,
	TrendIcon,
	TrendUpIcon,
	useTheme,
} from "@packages/shared";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fmt = (n) => {
	if (n == null || isNaN(n)) return "—";
	return (
		"₹" +
		Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
	);
};

// ─── Rich tooltip showing amount + kWh + % change ──────────────────────────
function CustomTooltip({ active, payload }) {
	if (!active || !payload?.length) return null;
	const d = payload[0].payload; // full chart data item
	const pct = d.percentage_change ?? 0;
	return (
		<div
			style={{
				background: "#2A2200",
				borderRadius: 10,
				padding: "10px 14px",
				color: "#fff",
				fontSize: 12,
				boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
				minWidth: 160,
			}}
		>
			<div
				style={{
					color: "rgba(255,255,255,0.55)",
					marginBottom: 6,
					fontSize: 10,
					fontWeight: 700,
					letterSpacing: "0.05em",
				}}
			>
				{d.fullLabel}
			</div>
			<div style={{ fontWeight: 800, fontSize: 15, marginBottom: 3 }}>{fmt(d.value)}</div>
			<div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", marginBottom: 3 }}>
				{Number(d.kwh ?? 0).toFixed(3)} kWh
			</div>
			{pct !== 0 && (
				<div style={{ fontSize: 10, color: pct > 0 ? "#f87171" : "#4ade80", fontWeight: 600 }}>
					{pct > 0 ? "↑" : "↓"} {Math.abs(pct)}% vs prev week
				</div>
			)}
		</div>
	);
}

// ─── Insights derived from week objects ────────────────────────────────────
function getInsights(m) {
	const weeks = m.weeks;
	const peakWeek = weeks.reduce((a, b) => (a.amount >= b.amount ? a : b));
	const lowWeek = weeks.reduce((a, b) => (a.amount <= b.amount ? a : b));
	const spread =
		peakWeek.amount > 0
			? Math.round(((peakWeek.amount - lowWeek.amount) / peakWeek.amount) * 100)
			: 0;
	const midIdx = Math.floor(weeks.length / 2);
	const lastAmt = weeks[weeks.length - 1]?.amount ?? 0;
	const midAmt = weeks[midIdx]?.amount ?? 0;
	const trend =
		lastAmt < midAmt ? "eased toward month-end" : "stayed elevated through month-end";

	const insights = [];

	// Peak week — always show
	insights.push({
		type: "warn",
		title: `Peak — ${peakWeek.shortLabel}`,
		icon: PeakEnergyIcon,
		text: `${fmt(peakWeek.amount)} was highest (${Number(peakWeek.total_kwh).toFixed(2)} kWh), ${Math.round((peakWeek.amount / m.amount) * 100)}% of monthly spend.`,
	});

	// Efficient week — skip if it's Week 1 (no prior week context to make it meaningful)
	// and skip if it's the same week as the peak (all weeks equal)
	const isFirstWeek = lowWeek.shortLabel === "Week 1";
	const isSameAsPeak = lowWeek.shortLabel === peakWeek.shortLabel;
	if (!isFirstWeek && !isSameAsPeak) {
		insights.push({
			type: "ok",
			title: `Efficient — ${lowWeek.shortLabel}`,
			icon: AiEfficiencyicon,
			text: `${fmt(lowWeek.amount)} lowest (${Number(lowWeek.total_kwh).toFixed(2)} kWh). ${spread}% gap vs peak week shows scheduling room.`,
		});
	}

	// Trend — only for non-first months (first month has no prior comparison)
	if (!m.isFirstMonth) {
		insights.push({
			type: "info",
			title: "Trend",
			icon: TrendUpIcon,
			text: `Costs ${trend}. ${m.saved ? `Lower than previous by ${m.delta}% vs ${m.vs}.` : `Higher than previous by ${Math.abs(m.delta)}% vs ${m.vs}.`}`,
		});
	}

	return insights;
}

const NoWeeklyData = ({ theme }) => (
	<div
		style={{
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			height: 170,
			background: theme.colors.background,
			borderRadius: 12,
		}}
	>
		<svg
			width="32"
			height="32"
			viewBox="0 0 24 24"
			fill="none"
			stroke={theme.colors.textSecondary}
			strokeWidth="1.4"
			strokeLinecap="round"
		>
			<rect x="3" y="12" width="4" height="8" rx="1" opacity="0.3" />
			<rect x="10" y="8" width="4" height="12" rx="1" opacity="0.3" />
			<rect x="17" y="4" width="4" height="16" rx="1" opacity="0.3" />
			<line x1="2" y1="22" x2="22" y2="22" />
		</svg>
		<p
			style={{ fontSize: 11, color: theme.colors.textSecondary, margin: 0, textAlign: "center" }}
		>
			Weekly breakdown not available
		</p>
		<p
			style={{
				fontSize: 10,
				color: theme.colors.textSecondary,
				margin: 0,
				opacity: 0.6,
				textAlign: "center",
				maxWidth: 180,
				lineHeight: 1.5,
			}}
		>
			Weekly data will appear here once it is reported by the API.
		</p>
	</div>
);

const InspectorPanel = ({ month }) => {
	const { theme } = useTheme();
	const isFirst = month.isFirstMonth === true;
	const hasWeekly = Array.isArray(month.weeks) && month.weeks.length > 0;

	// Derived from week objects
	const peakWeek = hasWeekly
		? month.weeks.reduce((a, b) => (a.amount >= b.amount ? a : b))
		: null;
	const avgAmt = hasWeekly
		? Math.round(month.weeks.reduce((s, w) => s + w.amount, 0) / month.weeks.length)
		: 0;
	const insights = hasWeekly ? getInsights(month) : [];

	// Chart data — each week becomes a bar: name (short), value (amount), plus extras for tooltip
	const chartData = hasWeekly
		? month.weeks.map((w) => ({
				name: w.shortLabel,
				value: w.amount,
				kwh: w.total_kwh,
				percentage_change: w.percentage_change,
				fullLabel: w.label,
			}))
		: [];

	const isDark = theme.mode === "dark";

	// Icon colour — passed to SVG components
	const insightColor = {
		warn: isDark ? "#fbbf24" : "#D97706", // amber
		ok: isDark ? "#34d399" : "#059669", // green
		info: isDark ? "#60a5fa" : "#2563EB", // blue
	};

	// Background for each insight card — theme-aware
	const insightBg = {
		warn: isDark ? "rgba(251,191,36,0.1)" : "#FEF3C7",
		ok: isDark ? "rgba(52,211,153,0.1)" : "#D1FAE5",
		info: isDark ? "rgba(96,165,250,0.1)" : "#DBEAFE",
	};

	return (
		/*
		 * Outer wrapper — rigid flex column, fills the card shell
		 * (card already has flex:1 + minHeight:0 + overflow:hidden).
		 * overflow:hidden here is belt-and-suspenders.
		 */
		<div
			style={{
				flex: 1,
				minHeight: 0,
				display: "flex",
				flexDirection: "column",
				overflow: "hidden",
			}}
		>
			{/* Sticky header — never scrolls */}
			<div
				style={{
					padding: "16px 20px 14px",
					borderBottom: `1px solid ${theme.colors.divider1}`,
					flexShrink: 0,
					background: theme.colors.card1,
				}}
			>
				<div
					style={{
						fontSize: 10,
						fontWeight: 700,
						letterSpacing: "0.1em",
						textTransform: "uppercase",
						color: theme.colors.textSecondary,
						marginBottom: 8,
					}}
				>
					{month.label} — Detail Inspector
				</div>
				<div
					style={{
						fontSize: 40,
						fontWeight: 900,
						color: theme.colors.text,
						letterSpacing: "-1.5px",
						lineHeight: 1,
					}}
				>
					{fmt(month.amount)}
				</div>
				{isFirst ? (
					<div
						style={{
							display: "inline-flex",
							alignItems: "center",
							gap: 6,
							marginTop: 10,
							padding: "5px 12px",
							borderRadius: 10,
							fontSize: 12,
							fontWeight: 600,
							background: theme.colors.cardPassive,
							color: theme.colors.textSecondary,
							border: `1px solid ${theme.colors.divider1}`,
						}}
					>
						<svg
							width="13"
							height="13"
							viewBox="0 0 24 24"
							fill="none"
							stroke={theme.colors.textSecondary}
							strokeWidth="2"
							strokeLinecap="round"
						>
							<circle cx="12" cy="12" r="10" />
							<line x1="12" y1="8" x2="12" y2="12" />
							<line x1="12" y1="16" x2="12.01" y2="16" />
						</svg>
						First recorded month — no prior data to compare
					</div>
				) : (
					<>
						<div
							style={{
								fontSize: 13,
								fontWeight: 600,
								marginTop: 9,
								display: "flex",
								alignItems: "center",
								gap: 6,
								color: month.saved ? theme.colors.green : theme.colors.red,
							}}
						>
							{month.saved ? (
								<TrendUpIcon color={theme.colors.green} />
							) : (
								<TrendDownIcon color={theme.colors.red} />
							)}
							{month.saved ? "Optimized Savings" : "Over Budget"}
						</div>
						<div
							style={{
								display: "inline-flex",
								alignItems: "center",
								gap: 5,
								padding: "5px 12px",
								borderRadius: 10,
								fontSize: 12,
								fontWeight: 700,
								marginTop: 12,
								background: month.saved ? "rgba(157,225,203,0.12)" : "rgba(240,149,149,0.12)",
								color: month.saved ? theme.colors.green : theme.colors.red,
								border: `1px solid ${month.saved ? "rgba(157,225,203,0.2)" : "rgba(240,149,149,0.2)"}`,
							}}
						>
							{month.delta >= 0 ? "↑" : "↓"} {month.delta >= 0 ? "+" : ""}
							{month.delta}% vs {month.vs}
						</div>
					</>
				)}
			</div>

			{/* Scrollable body — the ONLY thing that scrolls in the right panel */}
			<div
				style={{
					flex: 1,
					minHeight: 0,
					overflowY: "auto",
					overflowX: "hidden",
					padding: "18px 20px",
					scrollbarWidth: "thin",
					scrollbarColor: `${theme.colors.primaryBrand}33 transparent`,
					display: "flex",
					flexDirection: "column",
					gap: 16,
				}}
			>
				{/* Stats row */}
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
					{[
						{
							label: "Total",
							value: fmt(month.amount),
							sub: `${Number(month.total_kwh ?? 0).toFixed(2)} kWh`,
						},
						{
							label: "Peak week",
							value: hasWeekly ? fmt(peakWeek.amount) : "—",
							sub: hasWeekly ? peakWeek.shortLabel : "no data",
						},
						{
							label: "Weekly avg",
							value: hasWeekly ? fmt(avgAmt) : "—",
							sub: hasWeekly ? `${month.weeks.length}-week mean` : "no data",
						},
					].map((s) => (
						<div
							key={s.label}
							style={{ background: theme.colors.background, borderRadius: 12, padding: "11px 13px" }}
						>
							<div
								style={{
									fontSize: 10,
									fontWeight: 700,
									textTransform: "uppercase",
									letterSpacing: "0.07em",
									color: theme.colors.textSecondary,
									marginBottom: 4,
								}}
							>
								{s.label}
							</div>
							<div
								style={{
									fontSize: 18,
									fontWeight: 900,
									color: theme.colors.text,
									letterSpacing: "-0.5px",
								}}
							>
								{s.value}
							</div>
							<div style={{ fontSize: 10, color: theme.colors.textSecondary, marginTop: 2 }}>
								{s.sub}
							</div>
						</div>
					))}
				</div>

				<div style={{ height: 0.5, background: theme.colors.divider1 }} />

				{/* Bar chart */}
				<div>
					<div
						style={{
							fontSize: 10,
							fontWeight: 700,
							letterSpacing: "0.1em",
							textTransform: "uppercase",
							color: theme.colors.textSecondary,
							marginBottom: 12,
						}}
					>
						Weekly cost breakdown
					</div>
					{hasWeekly ? (
						<div style={{ width: "100%", height: 170 }}>
							<ResponsiveContainer width="100%" height="100%">
								<BarChart data={chartData} barCategoryGap="30%">
									<XAxis
										dataKey="name"
										tick={{ fontSize: 11, fill: theme.colors.textSecondary }}
										axisLine={false}
										tickLine={false}
									/>
									<YAxis
										tickFormatter={(v) =>
											v >= 1000 ? "₹" + (v / 1000).toFixed(1) + "k" : "₹" + Math.round(v)
										}
										tick={{ fontSize: 10, fill: theme.colors.textSecondary }}
										axisLine={false}
										tickLine={false}
									/>
									<Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(196,154,26,0.08)" }} />
									<Bar dataKey="value" radius={[8, 8, 0, 0]}>
										{chartData.map((entry, i) => (
											<Cell
												key={i}
												fill={
													entry.value === peakWeek?.amount
														? theme.colors.primaryBrand
														: theme.colors.primaryBrand + "66"
												}
											/>
										))}
									</Bar>
								</BarChart>
							</ResponsiveContainer>
						</div>
					) : (
						<NoWeeklyData theme={theme} />
					)}
				</div>

				{/* Insights — only when weekly data exists */}
				{hasWeekly && (
					<>
						<div style={{ height: 0.5, background: theme.colors.divider1 }} />
						<div>
							<div
								style={{
									fontSize: 10,
									fontWeight: 700,
									letterSpacing: "0.1em",
									textTransform: "uppercase",
									color: theme.colors.textSecondary,
									marginBottom: 12,
								}}
							>
								Key insights
							</div>
							<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
								{insights.map((ins, i) => (
									<div
										key={i}
										style={{
											display: "flex",
											alignItems: "flex-start",
											gap: 11,
											background: theme.colors.background,
											borderRadius: 12,
											padding: "11px 13px",
										}}
									>
										<div
											style={{
												width: 28,
												height: 28,
												borderRadius: 8,
												flexShrink: 0,
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
												background: insightBg[ins.type],
												fontSize: 14,
											}}
										>
											{ins.icon ? (
												<ins.icon size={16} width={16} color={insightColor[ins.type]} />
											) : (
												<span style={{ fontSize: 14 }}>
													{{ warn: "⚠️", ok: "⚡", info: "ℹ️" }[ins.type]}
												</span>
											)}
										</div>
										<div>
											<strong
												style={{
													fontSize: 12,
													fontWeight: 700,
													color: theme.colors.text,
													display: "block",
													marginBottom: 2,
												}}
											>
												{ins.title}
											</strong>
											<span style={{ fontSize: 11, color: theme.colors.textSecondary, lineHeight: 1.5 }}>
												{ins.text}
											</span>
										</div>
									</div>
								))}
							</div>
						</div>
					</>
				)}
			</div>
		</div>
	);
};

export default InspectorPanel;
