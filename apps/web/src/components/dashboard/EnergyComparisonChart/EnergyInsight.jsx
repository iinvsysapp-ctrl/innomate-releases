// components/dashboard/EnergyComparisonChart/EnergyInsight.jsx

import React from "react";
import { useTheme } from "@innomate/theme";

const EnergyInsight = () => {
	const { theme } = useTheme();

	return (
		<div className="flex items-start gap-2 bg-[#FFFBF0] border border-[#FDE68A] rounded-lg px-3 py-2 mt-3">
			<span className="text-sm shrink-0">💡</span>

			<span
				className="text-[11px] leading-relaxed"
				style={{
					color: theme.colors.textSecondary,
				}}
			>
				Apartment B consumed 35% more energy than Apartment A this month.
			</span>
		</div>
	);
};

export default EnergyInsight;
