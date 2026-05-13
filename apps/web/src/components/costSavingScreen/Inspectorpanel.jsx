import {
	AiEfficiencyicon,
	PeakEnergyIcon,
	TrendDownIcon,
	TrendIcon,
	TrendUpIcon,
	useTheme,
} from "@packages/shared";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fmt = (n) => "₹" + n.toLocaleString("en-IN");

function CustomTooltip({ active, payload, label }) {
	if (!active || !payload?.length) return null;
	return (
		<div
			style={{
				background: "#2A2200",
				borderRadius: 8,
				padding: "10px 14px",
				color: "#fff",
				fontSize: 12,
				boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
			}}
		>
			<div style={{ color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>{label}</div>
			<div style={{ fontWeight: 700 }}>{fmt(payload[0].value)}</div>
		</div>
	);
}

function getInsights(m) {
	const mx = Math.max(...m.weeks);
	const mn = Math.min(...m.weeks);
	const pw = m.weeks.indexOf(mx) + 1;
	const lw = m.weeks.indexOf(mn) + 1;
	const spread = Math.round(((mx - mn) / mx) * 100);
	const trend =
		m.weeks[3] < m.weeks[1] ? "eased toward month-end" : "stayed elevated through month-end";
	return [
		{
			type: "warn",
			title: `Peak — Week ${pw}`,
			icon: PeakEnergyIcon,
			text: `${fmt(mx)} was highest, ${Math.round((mx / m.amount) * 100)}% of monthly spend.`,
		},
		{
			type: "ok",
			title: `Efficient — Week ${lw}`,
			icon: AiEfficiencyicon,
			text: `${fmt(mn)} lowest. ${spread}% gap vs peak week shows scheduling room.`,
		},
		{
			type: "info",
			title: "Trend",
			icon: TrendIcon,
			text: `Costs ${trend}. ${m.saved ? `Beat target by ${m.delta}% vs ${m.vs}.` : `Over budget ${Math.abs(m.delta)}% vs ${m.vs}.`}`,
		},
	];
}

const InspectorPanel = ({ month }) => {
	const { theme } = useTheme();
	const mx = Math.max(...month.weeks);
	const avg = Math.round(month.weeks.reduce((a, b) => a + b, 0) / 4);
	const insights = getInsights(month);
	const chartData = month.weeks.map((w, i) => ({ name: `Week ${i + 1}`, value: w }));
	const insightIcon = { warn: "⚠️", ok: "⚡", info: "ℹ️" };
	const insightBg = { warn: "#FAEEDA", ok: "#EAF3DE", info: "#E6F1FB" };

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
						{ label: "Total", value: fmt(month.amount), sub: "this month" },
						{ label: "Peak week", value: fmt(mx), sub: `Week ${month.weeks.indexOf(mx) + 1}` },
						{ label: "Weekly avg", value: fmt(avg), sub: "4-week mean" },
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
									tickFormatter={(v) => "₹" + Math.round(v / 1000) + "k"}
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
												entry.value === mx ? theme.colors.primaryBrand : theme.colors.primaryBrand + "77"
											}
										/>
									))}
								</Bar>
							</BarChart>
						</ResponsiveContainer>
					</div>
				</div>

				<div style={{ height: 0.5, background: theme.colors.divider1 }} />

				{/* Insights */}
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
										<ins.icon size={16} color={insightIcon[ins.type]} />
									) : (
										insightIcon[ins.type]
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
			</div>
		</div>
	);
};

export default InspectorPanel;
