// VoltageMonitoring/VoltageTabs.jsx
export default function VoltageTabs({ theme, tabs, activeTab, setActiveTab }) {
	return (
		<div
			className="flex items-center rounded-full p-0.5 gap-0.5"
			style={{
				backgroundColor: theme.colors.cardPassive,
				border: `1px solid ${theme.colors.divider1}`,
			}}
		>
			{tabs.map((tab) => (
				<button
					key={tab.key}
					onClick={() => setActiveTab(tab.key)}
					className="px-3 py-1 rounded-full text-[11px] font-medium transition-all"
					style={{
						backgroundColor: activeTab === tab.key ? theme.colors.primaryBrand : "transparent",
						color: activeTab === tab.key ? "#fff" : theme.colors.textSecondary,
					}}
				>
					{tab.label}
				</button>
			))}
		</div>
	);
}
