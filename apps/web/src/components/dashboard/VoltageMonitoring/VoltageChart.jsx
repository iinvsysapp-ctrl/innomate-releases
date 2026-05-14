// VoltageMonitoring/VoltageChart.jsx
import {
	ComposedChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
} from "recharts";

// Event-count data (number of fluctuation events per month per series)
const combinedData = [
	{ month: "Jan", highV: 6, lowV: 4, highA: 5, lowA: 3 },
	{ month: "Feb", highV: 6, lowV: 5, highA: 4, lowA: 3 },
	{ month: "Mar", highV: 7, lowV: 6, highA: 6, lowA: 4 },
	{ month: "Apr", highV: 8, lowV: 7, highA: 9, lowA: 6 },
	{ month: "May", highV: 18, lowV: 9, highA: 12, lowA: 8 },
	{ month: "Jun", highV: 14, lowV: 12, highA: 11, lowA: 7 },
	{ month: "Jul", highV: 17, lowV: 14, highA: 14, lowA: 9 },
	{ month: "Aug", highV: 15, lowV: 13, highA: 13, lowA: 8 },
	{ month: "Sep", highV: 16, lowV: 15, highA: 15, lowA: 10 },
	{ month: "Oct", highV: 18, lowV: 16, highA: 16, lowA: 11 },
	{ month: "Nov", highV: 19, lowV: 17, highA: 18, lowA: 12 },
	{ month: "Dec", highV: 20, lowV: 18, highA: 20, lowA: 13 },
];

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

export default function VoltageChart({ theme, activeTab }) {
	const showVoltage = activeTab === "both" || activeTab === "voltage";
	const showCurrent = activeTab === "both" || activeTab === "current";

	// Compute domain based on visible series for a tight scale
	const maxValue = combinedData.reduce((max, row) => {
		const vals = [];
		if (showVoltage) vals.push(row.highV, row.lowV);
		if (showCurrent) vals.push(row.highA, row.lowA);
		return Math.max(max, ...vals);
	}, 0);
	const yMax = Math.ceil((maxValue + 2) / 5) * 5;

	return (
		<ResponsiveContainer width="100%" height={260}>
			<ComposedChart data={combinedData} margin={{ top: 8, right: 16, left: -4, bottom: 0 }}>
				<CartesianGrid vertical={false} stroke={theme.colors.divider1} />

				<XAxis
					dataKey="month"
					axisLine={false}
					tickLine={false}
					tick={{ fontSize: 10, fill: theme.colors.textSecondary }}
				/>

				{/* Single Y-axis — event counts */}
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
						name="High Voltage"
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
						name="Low Voltage"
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
						name="High Current"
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
						name="Low Current"
						stroke="#A78BFA"
						strokeWidth={2}
						strokeDasharray="5 3"
						dot={{ r: 3, fill: "#A78BFA", strokeWidth: 0 }}
						activeDot={{ r: 5, fill: "#A78BFA" }}
					/>
				)}
			</ComposedChart>
		</ResponsiveContainer>
	);
}
