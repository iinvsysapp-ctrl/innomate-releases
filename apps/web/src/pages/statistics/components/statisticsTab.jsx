import { DURATION, ENERGY, ThunderIcon, WATER, WaterIcon, elementProps } from "@packages/shared";
import { useState } from "react";

const StatisticsTab = ({ tab, theme, onClick, selectedType }) => {
	const [statistiscsType, setStatisticsType] = useState(selectedType || ENERGY);

	return (
		<>
			<div
				style={{
					borderRadius: 36,
					padding: 4,
					backgroundColor: theme.colors.card2,
					boxShadow: "0 1px 8px rgba(0,0,0,0.09)",
					display: "flex",
					gap: 4,
					width: "100%",
				}}
			>
				{tab.map((type) => (
					<button
						{...elementProps("StatisticsTab_Button")}
						key={type.key}
						onClick={() => {
							// dispatch(setAnalyticsCard({ cardData: type?.key }));
							setStatisticsType(type.key);
							onClick && onClick(type.key);
						}}
						style={{
							flex: 1,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: 6,
							padding: "10px 8px",
							borderRadius: 36,
							border: "none",
							fontSize: 13,
							fontWeight: 500,
							cursor: "pointer",
							transition: "all 0.2s",
							backgroundColor:
								statistiscsType === type.key ? theme.colors.primaryBrand : "transparent",
							color: statistiscsType === type.key ? "#fff" : theme.colors.textSecondary,
							whiteSpace: "nowrap",
							minWidth: 0,
						}}
					>
						{type.key === ENERGY ? (
							<ThunderIcon color={statistiscsType === ENERGY ? "white" : theme.colors.primaryBrand} />
						) : type.key === WATER ? (
							<WaterIcon color={statistiscsType === WATER ? "white" : theme.colors.primaryBrand} />
						) : (
							<ThunderIcon
								color={statistiscsType === DURATION ? "white" : theme.colors.primaryBrand}
							/>
						)}
						<span className="stats-tab-label">
							{type.key === ENERGY
								? "Energy Used"
								: type.key === WATER
									? "Water Used"
									: "Active Duration"}
						</span>
					</button>
				))}
			</div>

			<style>{`
				.stats-tab-label {
					display: inline;
				}
				@media (max-width: 360px) {
					.stats-tab-label {
						display: none;
					}
				}
			`}</style>
		</>
	);
};

export default StatisticsTab;
