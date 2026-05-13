// VoltageMonitoring/VoltageChart.jsx
import {
	ComposedChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Legend,
} from "recharts";
const combinedData = [
	{ month: "Jan", highV: 6, lowV: 6, highA: 420, lowA: 300 },
	{ month: "Feb", highV: 6, lowV: 5, highA: 390, lowA: 280 },
	{ month: "Mar", highV: 7, lowV: 6, highA: 450, lowA: 310 },
	{ month: "Apr", highV: 8, lowV: 7, highA: 610, lowA: 400 },
	{ month: "May", highV: 18, lowV: 9, highA: 820, lowA: 520 },
	{ month: "Jun", highV: 14, lowV: 12, highA: 760, lowA: 490 },
	{ month: "Jul", highV: 17, lowV: 14, highA: 910, lowA: 600 },
	{ month: "Aug", highV: 15, lowV: 13, highA: 870, lowA: 570 },
	{ month: "Sep", highV: 16, lowV: 15, highA: 950, lowA: 640 },
	{ month: "Oct", highV: 18, lowV: 16, highA: 980, lowA: 660 },
	{ month: "Nov", highV: 19, lowV: 17, highA: 1020, lowA: 700 },
	{ month: "Dec", highV: 20, lowV: 18, highA: 1100, lowA: 750 },
];

// Tooltip showing all visible series
const CombinedTooltip = ({ active, payload, label }) => {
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
			{payload.map((p) => {
				const isAmp = p.dataKey === "highA" || p.dataKey === "lowA";
				const label =
					p.dataKey === "highV"
						? "High Voltage"
						: p.dataKey === "lowV"
							? "Low Voltage"
							: p.dataKey === "highA"
								? "High Current"
								: "Low Current";
				return (
					<p key={p.dataKey} style={{ color: p.color, marginBottom: 2 }}>
						{label}: {p.value}
						{isAmp ? "A" : "V"}
					</p>
				);
			})}
		</div>
	);
};

export default function VoltageChart({ theme, activeTab }) {
	// Which series are visible per tab
	const showHighV = activeTab === "both" || activeTab === "voltage";
	const showLowV = activeTab === "both" || activeTab === "voltage";
	const showHighA = activeTab === "both" || activeTab === "current";
	const showLowA = activeTab === "both" || activeTab === "current";

	// "high" tab → only high series of whichever metric
	const isHighOnly = activeTab === "high";
	const finalHighV = showHighV || isHighOnly;
	const finalLowV = showLowV && !isHighOnly;
	const finalHighA = showHighA || isHighOnly;
	const finalLowA = showLowA && !isHighOnly;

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

				{/* Left Y-axis — Voltage (V) */}
				<YAxis
					yAxisId="voltage"
					orientation="left"
					axisLine={false}
					tickLine={false}
					tick={{ fontSize: 10, fill: "#EA580C" }}
					tickCount={6}
					domain={[0, 24]}
					tickFormatter={(v) => `${v}V`}
					width={36}
				/>

				{/* Right Y-axis — Current (A) */}
				<YAxis
					yAxisId="current"
					orientation="right"
					axisLine={false}
					tickLine={false}
					tick={{ fontSize: 10, fill: "#7C3AED" }}
					tickCount={6}
					domain={[0, 1300]}
					tickFormatter={(v) => `${v}A`}
					width={46}
				/>

				<Tooltip content={<CombinedTooltip />} />

				{/* ── Voltage lines ── */}
				{finalHighV && (
					<Line
						yAxisId="voltage"
						type="monotone"
						dataKey="highV"
						name="High Voltage"
						stroke="#EA580C"
						strokeWidth={2}
						dot={{ r: 3, fill: "#EA580C", strokeWidth: 0 }}
						activeDot={{ r: 5, fill: "#EA580C" }}
					/>
				)}
				{finalLowV && (
					<Line
						yAxisId="voltage"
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

				{/* ── Current lines ── */}
				{finalHighA && (
					<Line
						yAxisId="current"
						type="monotone"
						dataKey="highA"
						name="High Current"
						stroke="#7C3AED"
						strokeWidth={2}
						dot={{ r: 3, fill: "#7C3AED", strokeWidth: 0 }}
						activeDot={{ r: 5, fill: "#7C3AED" }}
					/>
				)}
				{finalLowA && (
					<Line
						yAxisId="current"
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
