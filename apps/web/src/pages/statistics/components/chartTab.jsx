import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const PRIMARY_COLOR = "#CBAF87";

const ChartTab = ({ tabs, selectedTab, onTabChange }) => {
	const { theme, mode } = useTheme();

	const darkMode = mode;
	const headerTxt = darkMode ? "#9b9b9b" : "#797979";
	const borderColor = theme.colors.divider1;

	return (
		<>
			{tabs.length > 0 && (
				<div
					style={{
						fontSize: 11,
						fontWeight: 600,
						textTransform: "uppercase",
						letterSpacing: "0.06em",
						color: headerTxt,
						borderBottom: `1px solid ${borderColor}`,
						marginBottom: 8,
						paddingBottom: 6,
					}}
				>
					Date Range
				</div>
			)}

			{/* Desktop: vertical pill list (≥ 768px) */}
			<div
				className="chart-tab-desktop"
				style={{
					borderRadius: 16,
					overflow: "hidden",
					backgroundColor: theme.colors.card1,
					boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
				}}
			>
				{tabs.map((m, i) => {
					const isAct = selectedTab === m.key;
					return (
						<button
							{...elementProps("ChartTab_Button1")}
							key={i}
							onClick={() => onTabChange(m.key)}
							style={{
								width: "100%",
								textAlign: "center",
								padding: "11px 16px",
								fontSize: 13,
								fontWeight: isAct ? 600 : 400,
								color: isAct ? "#fff" : theme.colors.textPrimary,
								backgroundColor: isAct ? theme.colors.primaryBrand : "transparent",
								border: "none",
								borderBottom: i < tabs.length - 1 ? `1px solid ${borderColor}` : "none",
								cursor: "pointer",
								transition: "background 0.15s",
								display: "block",
							}}
						>
							{m.label}
						</button>
					);
				})}
			</div>

			{/* Mobile/Tablet: horizontal scrollable row (< 768px) */}
			<div
          {...elementProps("chartTab_Container")}
				className="chart-tab-mobile"
				style={{
					overflowX: "auto",
					WebkitOverflowScrolling: "touch",
					scrollbarWidth: "none",
					msOverflowStyle: "none",
					paddingBottom: 4,
				}}
			>
				<div
					style={{
						display: "inline-flex",
						flexDirection: "row",
						gap: 8,
						padding: "4px 2px 8px",
						minWidth: "100%",
					}}
				>
					{tabs.map((m, i) => {
						const isAct = selectedTab === m.key;
						return (
							<button
								{...elementProps("ChartTab_Button2")}
								key={i}
								onClick={() => onTabChange(m.key)}
								style={{
									flexShrink: 0,
									padding: "8px 18px",
									fontSize: 13,
									fontWeight: isAct ? 600 : 400,
									color: isAct ? "#fff" : theme.colors.textPrimary,
									backgroundColor: isAct ? theme.colors.primaryBrand : theme.colors.card1,
									border: `1px solid ${isAct ? theme.colors.primaryBrand : borderColor}`,
									borderRadius: 20,
									cursor: "pointer",
									transition: "background 0.15s, color 0.15s",
									whiteSpace: "nowrap",
									boxShadow: darkMode ? "none" : "0 1px 4px rgba(0,0,0,0.06)",
								}}
							>
								{m.label}
							</button>
						);
					})}
				</div>
			</div>

			<style>{`
				.chart-tab-mobile::-webkit-scrollbar { display: none; }

				@media (min-width: 768px) {
					.chart-tab-desktop { display: block; }
					.chart-tab-mobile  { display: none;  }
				}
				@media (max-width: 767px) {
					.chart-tab-desktop { display: none;  }
					.chart-tab-mobile  { display: block; }
				}
			`}</style>
		</>
	);
};

export default ChartTab;
