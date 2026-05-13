// VoltageMonitoring/VoltageLegend.jsx

const SERIES = [
	{
		key: "highV",
		color: "#EA580C",
		label: "High Voltage",
		dashed: false,
		tabs: ["both", "voltage"],
	},
	{
		key: "lowV",
		color: "#0EA5E9",
		label: "Low Voltage",
		dashed: true,
		tabs: ["both", "voltage"],
	},
	{
		key: "highA",
		color: "#7C3AED",
		label: "High Current",
		dashed: false,
		tabs: ["both", "current", "high"],
	},
	{
		key: "lowA",
		color: "#A78BFA",
		label: "Low Current",
		dashed: true,
		tabs: ["both", "current"],
	},
];

const LegendSwatch = ({ color, dashed }) =>
	dashed ? (
		<span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
			<span style={{ width: 7, height: 2, borderRadius: 1, backgroundColor: color }} />
			<span style={{ width: 7, height: 2, borderRadius: 1, backgroundColor: color }} />
		</span>
	) : (
		<span
			style={{
				display: "inline-block",
				width: 18,
				height: 2,
				borderRadius: 2,
				backgroundColor: color,
			}}
		/>
	);

export default function VoltageLegend({ theme, activeTab }) {
	const visible = SERIES.filter((s) => s.tabs.includes(activeTab));

	return (
		<div className="flex items-center flex-wrap gap-x-4 gap-y-1.5 mt-2.5">
			{visible.map((s) => (
				<div key={s.key} className="flex items-center gap-1.5">
					<LegendSwatch color={s.color} dashed={s.dashed} />
					<span style={{ fontSize: 11, color: theme.colors.textSecondary }}>{s.label}</span>
				</div>
			))}

			{/* Y-axis hint */}
			<div className="ml-auto flex items-center gap-3">
				{(activeTab === "both" || activeTab === "voltage") && (
					<span style={{ fontSize: 10, color: "#EA580C", opacity: 0.75 }}>← V axis</span>
				)}
				{(activeTab === "both" || activeTab === "current") && (
					<span style={{ fontSize: 10, color: "#7C3AED", opacity: 0.75 }}>A axis →</span>
				)}
			</div>
		</div>
	);
}
