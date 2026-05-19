// components/dashboard/EnergyComparisonChart/EnergyInsight.jsx

import React from "react";
import { useTheme } from "@innomate/theme";

/**
 * Props
 * ─────
 * locations — the normalised locations array from energyComparison:
 *             [{ name, energy: { value, unit } }, ...]
 *
 * Renders nothing if there are fewer than 2 locations or no data.
 */
const EnergyInsight = ({ locations = [] }) => {
	const { theme } = useTheme();

	const insight = React.useMemo(() => {
		// Need at least 2 locations with actual values to compare
		const withData = locations.filter((l) => (l.energy?.value ?? 0) > 0);
		if (withData.length < 2) return null;

		// Already sorted descending by domain (normalizeEnergyComparison sorts highest first)
		// but sort defensively here too
		const sorted = [...withData].sort((a, b) => b.energy.value - a.energy.value);
		const highest = sorted[0];
		const lowest = sorted[sorted.length - 1];

		const diff = highest.energy.value - lowest.energy.value;
		const pct = lowest.energy.value > 0 ? Math.round((diff / lowest.energy.value) * 100) : null;

		const unit = highest.energy?.unit || "Units";

		if (pct !== null) {
			return `${highest.name} consumed ${pct}% more energy than ${lowest.name} this period (${highest.energy.value} vs ${lowest.energy.value} ${unit}).`;
		}

		// lowest is 0 — can't compute a meaningful percentage
		return `${highest.name} consumed ${highest.energy.value} ${unit} while ${lowest.name} recorded no usage this period.`;
	}, [locations]);

	// Nothing to show
	if (!insight) return null;

	return (
		<div className="flex items-start gap-2 bg-[#FFFBF0] border border-[#FDE68A] rounded-lg px-3 py-2 mt-3">
			<span className="text-sm shrink-0">💡</span>
			<span className="text-[11px] leading-relaxed" style={{ color: theme.colors.textSecondary }}>
				{insight}
			</span>
		</div>
	);
};

export default EnergyInsight;
