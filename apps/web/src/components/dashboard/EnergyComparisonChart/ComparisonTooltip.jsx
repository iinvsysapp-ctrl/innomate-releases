// components/dashboard/EnergyComparisonChart/components/ComparisonTooltip.jsx

import React from "react";
import { useTheme } from "@innomate/theme";

const ComparisonTooltip = ({ active, payload, label }) => {
	const { theme } = useTheme();

	if (!active || !payload?.length) return null;

	return (
		<div
			className="rounded-xl px-3 py-2 shadow-lg"
			style={{
				backgroundColor: theme.colors.card1,
				border: `1px solid ${theme.colors.divider1}`,
			}}
		>
			<p
				className="text-xs font-semibold mb-1"
				style={{
					color: theme.colors.textPrimary,
				}}
			>
				{label}
			</p>

			<p
				className="text-xs"
				style={{
					color: theme.colors.textSecondary,
				}}
			>
				Consumption:{" "}
				<span
					style={{
						color: theme.colors.textPrimary,
						fontWeight: 600,
					}}
				>
					{payload[0]?.value} units
				</span>
			</p>
		</div>
	);
};

export default ComparisonTooltip;
