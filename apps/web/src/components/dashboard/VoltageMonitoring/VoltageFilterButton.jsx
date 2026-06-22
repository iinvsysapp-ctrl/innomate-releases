// VoltageMonitoring/VoltageFilterButton.jsx
export default function VoltageFilterButton({ theme }) {
	return (
		<button
			className="px-3 py-1.5 rounded-full border text-[11px] font-medium"
			style={{
				borderColor: theme.colors.primaryBrand,
				color: theme.colors.primaryBrand,
				backgroundColor: "transparent",
			}}
		>
			This Month ▾
		</button>
	);
}
