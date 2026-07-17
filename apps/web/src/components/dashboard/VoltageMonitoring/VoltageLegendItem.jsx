// VoltageMonitoring/VoltageLegendItem.jsx
export default function VoltageLegendItem({ color, label, theme }) {
	return (
		<div className="flex items-center gap-1.5">
			<span
				style={{
					display: "inline-block",
					width: 20,
					height: 2,
					borderRadius: 2,
					backgroundColor: color,
				}}
			/>

			<span className="text-[11px]" style={{ color: theme.colors.textSecondary }}>
				{label}
			</span>
		</div>
	);
}
