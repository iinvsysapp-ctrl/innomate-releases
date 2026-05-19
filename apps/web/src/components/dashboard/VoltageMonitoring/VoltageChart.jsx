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
	// Normalized shape: { series: [...] }
	if (data?.series && Array.isArray(data.series)) {
		return data.series.map((m) => ({
			month: m.label,
			highV: m.highVoltage ?? 0,
			lowV: m.lowVoltage ?? 0,
			highA: m.highCurrent ?? 0,
			lowA: m.lowCurrent ?? 0,
		}));
	}

	// Legacy shape: raw array with snake_case keys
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

	if (isEmpty) {
		return (
			<div
				style={{
					height: 260,
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
					gap: 8,
				}}
			>
				<svg width="40" height="40" viewBox="0 0 24 24" fill="none">
					<path
						d="M13 2L4.5 13.5H11L10 22L20.5 10H14L13 2Z"
						stroke={theme.colors.textSecondary}
						strokeWidth="1.5"
						strokeLinejoin="round"
					/>
				</svg>
				<p
					style={{
						fontSize: 13,
						fontWeight: 600,
						color: theme.colors.textPrimary,
						margin: 0,
					}}
				>
					No Power Fluctuations Detected
				</p>
				<p style={{ fontSize: 11, color: theme.colors.textSecondary, margin: 0 }}>
					All voltage and current levels are within normal range
				</p>
			</div>
		);
	}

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
