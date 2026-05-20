// components/dashboard/VoltageMonitoring/VoltageChart.jsx

import {
	ComposedChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
} from "recharts";

const SERIES_LABELS = {
	highV: "High Voltage",
	lowV: "Low Voltage",
	highA: "High Current",
	lowA: "Low Current",
};

const CountTooltip = ({ active, payload, label }) => {
	if (!active || !payload?.length) return null;
	return (
		<div
			style={{
				background: "#fff",
				border: "1px solid #f0ece6",
				borderRadius: 8,
				padding: "8px 12px",
				fontSize: 12,
				boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
			}}
		>
			<p style={{ fontWeight: 600, marginBottom: 4, color: "#1A1A1A" }}>{label}</p>
			{payload.map((p) => (
				<p key={p.dataKey} style={{ color: p.color, marginBottom: 2 }}>
					{SERIES_LABELS[p.dataKey]}: <strong>{p.value}</strong>{" "}
					<span style={{ color: "#9CA3AF", fontWeight: 400 }}>event{p.value === 1 ? "" : "s"}</span>
				</p>
			))}
		</div>
	);
};

/**
 * Accepts the normalized powerChart shape from dashboardDomain:
 * {
 *   series: [{ label, monthIndex, year, highVoltage, lowVoltage, highCurrent, lowCurrent, totalEvents }],
 *   year, hasData, totalEvents
 * }
 *
 * Also falls back gracefully to the legacy monthly_data shape:
 * [{ month_name, high_voltage_count, low_voltage_count, high_current_count }]
 */
const normalizeVoltageData = (data) => {
	if (data?.series && Array.isArray(data.series)) {
		return data.series.map((m) => ({
			month: m.label,
			highV: m.highVoltage ?? 0,
			lowV: m.lowVoltage ?? 0,
			highA: m.highCurrent ?? 0,
			lowA: m.lowCurrent ?? 0,
		}));
	}

	if (Array.isArray(data)) {
		return data.map((m) => ({
			month: m.month_name ?? m.label ?? "",
			highV: m.high_voltage_count ?? m.highVoltage ?? 0,
			lowV: m.low_voltage_count ?? m.lowVoltage ?? 0,
			highA: m.high_current_count ?? m.highCurrent ?? 0,
			lowA: m.low_current_count ?? m.lowCurrent ?? 0,
		}));
	}

	return [];
};

// ─── Empty state ──────────────────────────────────────────────────────────────
const EmptyState = ({ theme }) => {
	const isDark = theme.mode === "dark";

	// Four ghost line paths — one per series, each with a distinct wave rhythm
	// viewBox 0 0 400 130 — lines wander through the mid-zone
	const lines = [
		{
			// highV — orange, solid
			d: "M0,65 C50,50 100,80 150,60 C200,40 250,70 300,55 C340,44 370,58 400,52",
			stroke: "#EA580C",
			dasharray: "none",
		},
		{
			// lowV — blue, dashed
			d: "M0,80 C60,95 110,60 160,78 C210,96 260,55 310,72 C350,84 380,68 400,75",
			stroke: "#0EA5E9",
			dasharray: "5 4",
		},
		{
			// highA — purple, solid
			d: "M0,50 C45,68 90,42 140,55 C190,68 235,38 285,50 C330,60 370,44 400,48",
			stroke: "#7C3AED",
			dasharray: "none",
		},
		{
			// lowA — pink, dashed
			d: "M0,90 C55,75 105,100 155,85 C205,70 255,95 305,80 C345,68 378,84 400,82",
			stroke: "#EC4899",
			dasharray: "5 4",
		},
	];

	// Legend items matching the real chart
	const legend = [
		{ label: "High Voltage", color: "#EA580C", dashed: false },
		{ label: "Low Voltage", color: "#0EA5E9", dashed: true },
		{ label: "High Current", color: "#7C3AED", dashed: false },
		{ label: "Low Current", color: "#EC4899", dashed: true },
	];

	return (
		<div
			style={{
				position: "relative",
				height: 260,
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				overflow: "hidden",
			}}
		>
			{/* Ghost multi-line SVG background */}
			<svg
				viewBox="0 0 400 130"
				preserveAspectRatio="none"
				style={{
					position: "absolute",
					inset: 0,
					width: "100%",
					height: "100%",
					pointerEvents: "none",
				}}
				aria-hidden="true"
			>
				{/* Faint horizontal grid lines */}
				{[30, 55, 80, 105].map((y) => (
					<line
						key={y}
						x1="0"
						y1={y}
						x2="400"
						y2={y}
						stroke={isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}
						strokeWidth="1"
					/>
				))}

				{/* Ghost lines */}
				{lines.map((l, i) => (
					<g key={i}>
						<path
							d={l.d}
							fill="none"
							stroke={l.stroke}
							strokeWidth="1.8"
							strokeOpacity={isDark ? 0.18 : 0.13}
							strokeDasharray={l.dasharray === "none" ? undefined : l.dasharray}
						/>
						{/* Dots at midpoint of each line */}
						<circle
							cx="200"
							cy={[60, 78, 50, 85][i]}
							r="3"
							fill={l.stroke}
							fillOpacity={isDark ? 0.22 : 0.16}
						/>
					</g>
				))}
			</svg>

			{/* Center card */}
			<div
				style={{
					position: "relative",
					zIndex: 1,
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					gap: 0,
				}}
			>
				{/* Lightning icon in a pill */}
				<div
					style={{
						width: 48,
						height: 48,
						borderRadius: "50%",
						background: isDark ? "rgba(124,58,237,0.12)" : "rgba(124,58,237,0.08)",
						border: `1px solid ${isDark ? "rgba(124,58,237,0.25)" : "rgba(124,58,237,0.18)"}`,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						marginBottom: 12,
					}}
				>
					<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
						<path
							d="M13 2L4.5 13.5H11L10 22L20.5 10H14L13 2Z"
							stroke="#7C3AED"
							strokeWidth="1.6"
							strokeLinejoin="round"
						/>
					</svg>
				</div>

				<p
					style={{
						fontSize: 13,
						fontWeight: 600,
						color: theme.colors.textPrimary,
						margin: "0 0 4px",
						letterSpacing: "-0.1px",
					}}
				>
					No Power Fluctuations Detected
				</p>
				<p
					style={{
						fontSize: 11,
						color: theme.colors.textSecondary,
						margin: "0 0 16px",
						maxWidth: 220,
						lineHeight: 1.6,
						textAlign: "center",
					}}
				>
					All voltage and current levels are within normal range
				</p>
			</div>
		</div>
	);
};

export default function VoltageChart({ theme, activeTab, data }) {
	const chartData = normalizeVoltageData(data);

	const showVoltage = activeTab === "both" || activeTab === "voltage";
	const showCurrent = activeTab === "both" || activeTab === "current";

	const maxValue = chartData.reduce((max, row) => {
		const vals = [];
		if (showVoltage) vals.push(row.highV, row.lowV);
		if (showCurrent) vals.push(row.highA, row.lowA);
		return Math.max(max, ...vals);
	}, 0);

	const yMax = Math.ceil((maxValue + 2) / 5) * 5 || 10;

	const isEmpty =
		chartData.length === 0 ||
		chartData.every((row) => {
			const vals = [];
			if (showVoltage) vals.push(row.highV, row.lowV);
			if (showCurrent) vals.push(row.highA, row.lowA);
			return vals.every((v) => v === 0);
		});

	if (isEmpty) return <EmptyState theme={theme} />;

	return (
		<ResponsiveContainer width="100%" height={260}>
			<ComposedChart data={chartData} margin={{ top: 8, right: 16, left: -4, bottom: 0 }}>
				<CartesianGrid vertical={false} stroke={theme.colors.divider1} />
				<XAxis
					dataKey="month"
					axisLine={false}
					tickLine={false}
					tick={{ fontSize: 10, fill: theme.colors.textSecondary }}
				/>
				<YAxis
					axisLine={false}
					tickLine={false}
					tick={{ fontSize: 10, fill: theme.colors.textSecondary }}
					tickCount={6}
					domain={[0, yMax]}
					tickFormatter={(v) => `${v}`}
					width={32}
					label={{
						value: "Events",
						angle: -90,
						position: "insideLeft",
						offset: 14,
						style: {
							fontSize: 10,
							fill: theme.colors.textSecondary,
							textAnchor: "middle",
						},
					}}
				/>
				<Tooltip content={<CountTooltip />} cursor={{ stroke: theme.colors.divider1 }} />

				{showVoltage && (
					<Line
						type="monotone"
						dataKey="highV"
						stroke="#EA580C"
						strokeWidth={2}
						dot={{ r: 3, fill: "#EA580C", strokeWidth: 0 }}
						activeDot={{ r: 5, fill: "#EA580C" }}
					/>
				)}
				{showVoltage && (
					<Line
						type="monotone"
						dataKey="lowV"
						stroke="#0EA5E9"
						strokeWidth={2}
						strokeDasharray="5 3"
						dot={{ r: 3, fill: "#0EA5E9", strokeWidth: 0 }}
						activeDot={{ r: 5, fill: "#0EA5E9" }}
					/>
				)}
				{showCurrent && (
					<Line
						type="monotone"
						dataKey="highA"
						stroke="#7C3AED"
						strokeWidth={2}
						dot={{ r: 3, fill: "#7C3AED", strokeWidth: 0 }}
						activeDot={{ r: 5, fill: "#7C3AED" }}
					/>
				)}
				{showCurrent && (
					<Line
						type="monotone"
						dataKey="lowA"
						stroke="#EC4899"
						strokeWidth={2}
						strokeDasharray="5 3"
						dot={{ r: 3, fill: "#EC4899", strokeWidth: 0 }}
						activeDot={{ r: 5, fill: "#EC4899" }}
					/>
				)}
			</ComposedChart>
		</ResponsiveContainer>
	);
}
