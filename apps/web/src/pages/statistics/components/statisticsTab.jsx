import {
	DURATION,
	ENERGY,
	setAnalyticsCard,
	ThunderIcon,
	useTheme,
	WATER,
	WaterIcon,
} from "@packages/shared";
import { useDispatch, useSelector } from "react-redux";

const StatisticsTab = ({ tab, theme, onClick }) => {
	const dispatch = useDispatch();
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const { mode } = useTheme();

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
						key={type.key}
						onClick={() => {
							dispatch(setAnalyticsCard({ cardData: type?.key }));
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
								analytics_card_update?.cardData === type.key
									? theme.colors.primaryBrand
									: "transparent",
							color:
								analytics_card_update?.cardData === type.key ? "#fff" : theme.colors.textSecondary,
							whiteSpace: "nowrap",
							minWidth: 0,
						}}
					>
						{type.key === ENERGY ? (
							<ThunderIcon
								color={
									analytics_card_update?.cardData === ENERGY ? "white" : theme.colors.primaryBrand
								}
							/>
						) : type.key === WATER ? (
							<WaterIcon
								color={analytics_card_update?.cardData === WATER ? "white" : theme.colors.primaryBrand}
							/>
						) : (
							<ThunderIcon
								color={
									analytics_card_update?.cardData === DURATION ? "white" : theme.colors.primaryBrand
								}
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
