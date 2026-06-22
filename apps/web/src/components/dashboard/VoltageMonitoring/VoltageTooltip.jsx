const tooltipWrapStyle = {
	background: "#fff",
	border: "1px solid #f0ece6",
	borderRadius: 8,
	padding: "8px 12px",
	fontSize: 12,
	boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
};
const VoltageTooltip = ({ active, payload, label }) => {
	if (!active || !payload?.length) return null;
	return (
		<div style={tooltipWrapStyle}>
			<p style={{ fontWeight: 600, marginBottom: 4, color: "#1A1A1A" }}>Month: {label}</p>
			{payload.map((p) => (
				<p key={p.dataKey} style={{ color: p.color, marginBottom: 2 }}>
					{p.dataKey === "high" ? "High Voltage" : "Low Voltage"}: {p.value}kWh
					{p.dataKey === "high" && (
						<span style={{ color: "#9CA3AF", fontSize: 10, marginLeft: 4 }}>· Total Events: 14</span>
					)}
				</p>
			))}
		</div>
	);
};
export default VoltageTooltip;
