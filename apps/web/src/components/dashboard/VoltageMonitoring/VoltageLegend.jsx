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
		tabs: ["both", "current"],
	},
	{
		key: "lowA",
		color: "#EC4899",
		label: "Low Current",
		dashed: true,
		tabs: ["both", "current"],
	},
];

const LegendSwatch = ({ color, dashed }) =>
	dashed ? (
		<span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
			<span style={{ width: 6, height: 2, borderRadius: 1, backgroundColor: color }} />
			<span style={{ width: 6, height: 2, borderRadius: 1, backgroundColor: color }} />
		</span>
	) : (
		<span
			style={{
				display: "inline-block",
				width: 16,
				height: 2,
				borderRadius: 2,
				backgroundColor: color,
			}}
		/>
	);

export default function VoltageLegend({ theme, activeTab }) {
	const visible = SERIES.filter((s) => s.tabs.includes(activeTab));

	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				flexWrap: "wrap",
				gap: "6px 16px",
				paddingTop: 10,
				borderTop: `1px solid ${theme.colors.divider1}`,
			}}
		>
			{/* Series items */}
			<div
				style={{
					display: "flex",
					alignItems: "center",
					flexWrap: "wrap",
					gap: "6px 14px",
					flex: 1,
				}}
			>
				{visible.map((s) => (
					<div key={s.key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
						<LegendSwatch color={s.color} dashed={s.dashed} />
						<span style={{ fontSize: 11, color: theme.colors.textSecondary, whiteSpace: "nowrap" }}>
							{s.label}
						</span>
					</div>
				))}
			</div>

			{/* Y-axis hints */}
			<div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
				{(activeTab === "both" || activeTab === "voltage") && (
					<span
						style={{
							fontSize: 10,
							color: "#EA580C",
							opacity: 0.75,
							whiteSpace: "nowrap",
						}}
					>
						← V axis
					</span>
				)}
				{(activeTab === "both" || activeTab === "current") && (
					<span
						style={{
							fontSize: 10,
							color: "#7C3AED",
							opacity: 0.75,
							whiteSpace: "nowrap",
						}}
					>
						A axis →
					</span>
				)}
			</div>
		</div>
	);
}
