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
					}}
				>
					Date Range
				</div>
			)}

			{/* ── Desktop: vertical pill list ── */}
			<div
				className="chart-tab-desktop"
				style={{
					borderRadius: 16,
					overflow: "hidden",
					backgroundColor: bg,
					boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
				}}
			>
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
								display: "block",
							}}
						>
							{m.label}
						</button>
					);
				})}
			</div>

			{/* ── Mobile/Tablet: horizontal scrollable row ── */}
			<div
				className="chart-tab-mobile"
				style={{
					overflowX: "auto",
					WebkitOverflowScrolling: "touch",
					/* hide scrollbar but keep functionality */
					scrollbarWidth: "none",
					msOverflowStyle: "none",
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
								key={i}
								onClick={() => onTabChange(m.key)}
								style={{
									flexShrink: 0,
									padding: "8px 18px",
									fontSize: 13,
									fontWeight: isAct ? 600 : 400,
									color: isAct ? "#fff" : inactiveTxt,
									backgroundColor: isAct ? PRIMARY_COLOR : bg,
									border: `1px solid ${isAct ? PRIMARY_COLOR : borderColor}`,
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
				/* hide webkit scrollbar on mobile strip */
				.chart-tab-mobile::-webkit-scrollbar { display: none; }

				/* desktop (≥ 768px): show vertical list, hide horizontal row */
				@media (min-width: 768px) {
					.chart-tab-desktop { display: block; }
					.chart-tab-mobile  { display: none;  }
				}

				/* mobile/tablet (< 768px): hide vertical list, show horizontal row */
				@media (max-width: 768px) {
					.chart-tab-desktop { display: none;  }
					.chart-tab-mobile  { display: block; }
				}
			`}</style>
		</>
	);
};

export default ChartTab;
