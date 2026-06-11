// components/dashboard/OverallEnergyChart/OverallEnergyChart/AreaTooltip.jsx
const AreaTooltip = ({ active, payload, unit = "Units" }) => {
	if (!active || !payload?.length) return null;
	const p = payload[0].payload;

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
			<p style={{ fontWeight: 600, marginBottom: 2, color: "#1A1A1A" }}>
				{p.label} {p.year}
			</p>
			<p style={{ color: "#C8922A", fontWeight: 600 }}>
				{p.value} <span style={{ fontWeight: 400, color: "#9CA3AF" }}>{unit}</span>
			</p>
			{p.daysWithData > 0 && (
				<p style={{ fontSize: 10, color: "#9CA3AF", marginTop: 2 }}>
					{p.daysWithData} day{p.daysWithData === 1 ? "" : "s"} with usage
				</p>
			)}
		</div>
	);
};

export default AreaTooltip;
