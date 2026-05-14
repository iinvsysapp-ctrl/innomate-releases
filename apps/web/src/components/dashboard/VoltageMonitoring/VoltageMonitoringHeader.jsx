// VoltageMonitoring/VoltageMonitoringHeader.jsx
import { FONT } from "../../../config/fontConfig";
import VoltageFilterButton from "./VoltageFilterButton";

const tabs = [
	{ key: "both", label: "All" },
	{ key: "voltage", label: "Voltage" },
	{ key: "current", label: "Current" },
];

export default function VoltageMonitoringHeader({ theme, activeTab, setActiveTab }) {
	const isDark = theme.mode === "dark";

	return (
		<div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
			<div>
				<h3
					className="font-bold"
					style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
				>
					Voltage & Current Monitoring
				</h3>
				<p style={{ color: theme.colors.primaryBrand, fontSize: FONT.SMALL }}>
					(+5) more events in 2024
				</p>
			</div>

			<div className="flex items-center gap-2 flex-wrap">
				<div
					className="flex items-center rounded-full p-0.5 gap-0.5"
					style={{
						backgroundColor: theme.colors.cardPassive,
						border: `1px solid ${theme.colors.divider1}`,
					}}
				>
					{tabs.map((tab) => {
						const isActive = activeTab === tab.key;
						return (
							<button
								key={tab.key}
								onClick={() => setActiveTab(tab.key)}
								className="px-3 py-1 rounded-full text-[11px] cursor-pointer font-medium transition-all"
								style={{
									backgroundColor: isActive ? theme.colors.primaryBrand : "transparent",
									color: isActive
										? "#fff"
										: isDark
											? theme.colors.textPrimary
											: theme.colors.textSecondary,
									boxShadow: isActive
										? "0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(160,110,30,0.18)"
										: "none",
								}}
							>
								{tab.label}
							</button>
						);
					})}
				</div>

				{/* <VoltageFilterButton theme={theme} /> */}
			</div>
		</div>
	);
}
