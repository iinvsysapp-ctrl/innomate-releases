// components/dashboard/OverallEnergyChart/components/AreaTooltip.jsx

import React from "react";
import { useTheme } from "@innomate/theme";

const AreaTooltip = ({ active, payload, label }) => {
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
				Energy Consumed:{" "}
				<span
					style={{
						fontWeight: 600,
						color: theme.colors.textPrimary,
					}}
				>
					{payload[0]?.value} kWh
				</span>
			</p>
		</div>
	);
};

export default AreaTooltip;
