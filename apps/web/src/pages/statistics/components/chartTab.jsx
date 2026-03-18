import { useTheme } from "@innomate/theme";

const PRIMARY_COLOR = "#CBAF87";

const ChartTab = ({ tabs, selectedTab, onTabChange }) => {
	const { theme, mode } = useTheme();

	const darkMode = !mode;
	const bg = darkMode ? "#23262A" : "#FFFFFF";
	const headerTxt = darkMode ? "#9b9b9b" : "#797979";
	const borderColor = darkMode ? "#3a3d41" : "#f0f0f0";
	const inactiveTxt = darkMode ? "#9b9b9b" : "#23262A";

	return (
		<div
			style={{
				borderRadius: 16,
				overflow: "hidden",
				backgroundColor: bg,
				boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
			}}
		>
			{tabs.length > 0 && (
				<div
					style={{
						padding: "10px 16px",
						fontSize: 11,
						fontWeight: 600,
						textTransform: "uppercase",
						letterSpacing: "0.06em",
						color: headerTxt,
						borderBottom: `1px solid ${borderColor}`,
					}}
				>
					Date Range
				</div>
			)}
			{tabs.map((m, i) => {
				const isAct = selectedTab === m.key;
				return (
					<button
						key={i}
						onClick={() => onTabChange(m.key)}
						style={{
							width: "100%",
							textAlign: "center",
							padding: "11px 16px",
							fontSize: 13,
							fontWeight: isAct ? 600 : 400,
							color: isAct ? "#fff" : inactiveTxt,
							backgroundColor: isAct ? PRIMARY_COLOR : "transparent",
							border: "none",
							borderBottom: i < tabs.length - 1 ? `1px solid ${borderColor}` : "none",
							cursor: "pointer",
							transition: "background 0.15s",
						}}
					>
						{m.label}
					</button>
				);
			})}
		</div>
	);
};

export default ChartTab;
