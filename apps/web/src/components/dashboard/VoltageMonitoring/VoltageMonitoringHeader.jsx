// VoltageMonitoring/VoltageMonitoringHeader.jsx
import { FONT } from "../../../config/fontConfig";

const tabs = [
	{ key: "both", label: "All" },
	{ key: "voltage", label: "Voltage" },
	{ key: "current", label: "Current" },
];

export default function VoltageMonitoringHeader({ theme, activeTab, setActiveTab, hasData }) {
	const isDark = theme.mode === "dark";

	return (
		<div
			style={{
				display: "flex",
				flexDirection: "row",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 12,
				flexWrap: "wrap",
				marginBottom: 4,
			}}
		>
			{/* Left: title + subtitle */}
			<div style={{ minWidth: 0 }}>
				<h3
					style={{
						fontSize: FONT.LARGE,
						fontWeight: 700,
						color: theme.colors.textPrimary,
						margin: "0 0 2px",
						lineHeight: 1.3,
						whiteSpace: "nowrap",
					}}
				>
					Voltage & Current Monitoring
				</h3>
				<p
					style={{
						color: theme.colors.primaryBrand,
						fontSize: FONT.SMALL,
						margin: 0,
						lineHeight: 1.4,
					}}
				>
					(+5) more events in 2024
				</p>
			</div>

			{/* Right: tab switcher */}
			{hasData && (
				<div
					style={{
						display: "inline-flex",
						alignItems: "center",
						gap: 2,
						padding: 3,
						borderRadius: 999,
						backgroundColor: theme.colors.cardPassive,
						border: `1px solid ${theme.colors.divider1}`,
						flexShrink: 0,
					}}
				>
					{tabs.map((tab) => {
						const isActive = activeTab === tab.key;
						return (
							<button
								key={tab.key}
								onClick={() => setActiveTab(tab.key)}
								style={{
									padding: "5px 12px",
									borderRadius: 999,
									fontSize: 11,
									fontWeight: 500,
									cursor: "pointer",
									border: "none",
									transition: "all 0.15s ease",
									backgroundColor: isActive ? theme.colors.primaryBrand : "transparent",
									color: isActive
										? "#fff"
										: isDark
											? theme.colors.textPrimary
											: theme.colors.textSecondary,
									boxShadow: isActive
										? "0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(160,110,30,0.18)"
										: "none",
									lineHeight: 1,
								}}
							>
								{tab.label}
							</button>
						);
					})}
				</div>
			)}
		</div>
	);
}
