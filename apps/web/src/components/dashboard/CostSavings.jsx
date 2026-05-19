import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import { elementProps } from "@packages/shared";
import CostSavingsHeader from "./CostSavings/CostSavingsHeader";
import SavingsRow from "./CostSavings/SavingsRow";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { FONT } from "../../config/fontConfig";

export default function CostSavings({ data }) {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const isDark = theme.mode === "dark";

	// undefined = still loading/not passed, null = API confirmed no config
	const noConfig = data === null;
	const isLoading = data === undefined;

	return (
		<div
			className="rounded-2xl overflow-hidden mb-4"
			style={{
				border: `1px solid ${isDark ? "rgba(201,163,95,0.22)" : "rgba(201,163,95,0.38)"}`,
				background: theme.colors.primaryGradientLight,
			}}
			{...elementProps("CostSavings_Container")}
		>
			<CostSavingsHeader
				totalSaved="—"
				avgPerMonth="—"
				bestMonth="—"
				showViewMore={!noConfig}
				onViewMore={() => navigate(ROUTE_PATHS.COST_SAVINGS)}
			/>

			{isLoading ? null : noConfig ? (
				<div
					className="flex flex-col items-center justify-center gap-2 py-8 px-4"
					style={{ minHeight: 200 }}
				>
					<svg width="36" height="36" viewBox="0 0 24 24" fill="none">
						<circle cx="12" cy="12" r="9" stroke="rgba(201,163,95,0.5)" strokeWidth="1.5" />
						<path
							d="M12 7v5l3 3"
							stroke="rgba(201,163,95,0.5)"
							strokeWidth="1.5"
							strokeLinecap="round"
						/>
					</svg>
					<p
						style={{
							fontSize: FONT.MEDIUM,
							fontWeight: 600,
							color: isDark ? "rgba(255,255,255,0.7)" : "#92620a",
							margin: 0,
						}}
					>
						No Cost Configuration
					</p>
					<p
						style={{
							fontSize: FONT.SMALL,
							color: isDark ? "rgba(255,255,255,0.35)" : "rgba(146,98,10,0.6)",
							margin: 0,
							textAlign: "center",
							maxWidth: 220,
						}}
					>
						Energy cost slabs haven't been set up yet. Configure them to start tracking savings.
					</p>
				</div>
			) : (
				<div className="p-3.5 flex flex-col gap-2.5">
					{data.map((item, i) => (
						<SavingsRow key={i} item={item} theme={theme} />
					))}
				</div>
			)}
		</div>
	);
}
