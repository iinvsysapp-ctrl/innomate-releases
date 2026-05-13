import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import { elementProps } from "@packages/shared";
import CostSavingsHeader from "./CostSavings/CostSavingsHeader";
import SavingsRow from "./CostSavings/SavingsRow";
import { ROUTE_PATHS } from "../../routes/routePaths";

const costSavings = [
	{
		month: "March 2024",
		amount: "₹45,600",
		label: "Saved",
		trend: "+12.5%",
		trendUp: true,
		vs: "vs February 2024",
	},
	{
		month: "February 2024",
		amount: "₹38,200",
		label: "Overspent",
		trend: "-12.5%",
		trendUp: false,
		vs: "vs January 2024",
	},
	{
		month: "January 2024",
		amount: "₹45,600",
		label: "Saved",
		trend: "+12.5%",
		trendUp: true,
		vs: "vs December 2023",
	},
];

const totalSaved = "₹91,200";
const avgPerMonth = "₹45,600";
const bestMonth = "March";

export default function CostSavings() {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const isDark = theme.mode === "dark";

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
				totalSaved={totalSaved}
				avgPerMonth={avgPerMonth}
				bestMonth={bestMonth}
				onViewMore={() => navigate(ROUTE_PATHS.COST_SAVINGS)}
			/>

			<div className="p-3.5 flex flex-col gap-2.5">
				{costSavings.map((item, i) => (
					<SavingsRow key={i} item={item} theme={theme} />
				))}
			</div>
		</div>
	);
}
