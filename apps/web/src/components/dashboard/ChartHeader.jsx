// ChartHeader.jsx
import { useTheme } from "@innomate/theme";
import { FONT } from "../../../config/fontConfig";

const Stat = ({ label, value, unit, theme }) => (
	<div className="flex flex-col">
		<span style={{ fontSize: 10, color: theme.colors.textSecondary, letterSpacing: "0.04em" }}>
			{label}
		</span>
		<span
			className="font-bold"
			style={{ fontSize: 14, color: theme.colors.textPrimary, letterSpacing: "-0.3px" }}
		>
			{value} <span style={{ fontSize: 10, color: theme.colors.textSecondary }}>{unit}</span>
		</span>
	</div>
);

const ChartHeader = ({ total = 0, monthlyAvg = 0, peak = 0, unit = "Units" }) => {
	const { theme } = useTheme();
	return (
		<div className="flex items-start justify-between mb-3 flex-wrap gap-3">
			<div>
				<h3
					className="font-bold"
					style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
				>
					Overall Energy Consumption
				</h3>
				<p style={{ fontSize: FONT.SMALL, color: theme.colors.textSecondary }}>Last 12 months</p>
			</div>
			<div className="flex items-center gap-5">
				<Stat label="TOTAL" value={total} unit={unit} theme={theme} />
				<Stat label="AVG/MONTH" value={monthlyAvg} unit={unit} theme={theme} />
				<Stat label="PEAK" value={peak} unit={unit} theme={theme} />
			</div>
		</div>
	);
};

export default ChartHeader;
