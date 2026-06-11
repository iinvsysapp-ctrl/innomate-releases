// components/dashboard/OverallEnergyChart/components/ChartHeader.jsx

import React from "react";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../../config/fontConfig";

const ChartHeader = () => {
	const { theme } = useTheme();

	return (
		<div className="flex items-start justify-between mb-1">
			<div>
				<h3
					className="font-bold"
					style={{
						fontSize: FONT.LARGE,
						color: theme.colors.textPrimary,
					}}
				>
					Overall Energy Consumed
				</h3>

				<p
					style={{
						color: theme.colors.primaryBrand,
						fontSize: FONT.SMALL,
					}}
				>
					Last 12 months data
				</p>
			</div>

			{/* <button
				className="flex items-center gap-1 px-3 py-1.5 rounded-full border text-[11px] font-medium"
				style={{
					borderColor: theme.colors.divider1,
					color: theme.colors.textSecondary,
					backgroundColor: theme.colors.cardPassive,
				}}
			>
				This Month ▾
			</button> */}
		</div>
	);
};

export default ChartHeader;
