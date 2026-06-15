// computeInsights.js
// Derives dynamic insights for a single device given all devices (for fleet-wide context)

import { TimerIcon, TrendUpIcon } from "../../../commonAssets";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Parse "168h 12m" or "6m 0s" or "Inactive" → total minutes (null if inactive) */
export function parseRuntimeMinutes(str) {
	if (!str || str === "Inactive") return null;
	const h = parseInt(str.match(/(\d+)h/)?.[1] ?? 0);
	const m = parseInt(str.match(/(\d+)m/)?.[1] ?? 0);
	return h * 60 + m;
}

/** Parse "168h 12m" → { hours, minutes } */
export function parseRuntimeParts(str) {
	if (!str || str === "Inactive") return null;
	const h = parseInt(str.match(/(\d+)h/)?.[1] ?? 0);
	const m = parseInt(str.match(/(\d+)m/)?.[1] ?? 0);
	return { hours: h, minutes: m };
}

/**
 * Format minutes into a human-readable duration.
 * Preserves sub-hour precision: "6m", "1h 6m", "24h"
 */
function fmtMins(totalMins) {
	if (totalMins === null || totalMins === undefined) return "—";
	const h = Math.floor(totalMins / 60);
	const m = Math.round(totalMins % 60);
	if (h === 0) return `${m}m`;
	if (m === 0) return `${h}h`;
	return `${h}h ${m}m`;
}

// ─── Main function ─────────────────────────────────────────────────────────────

/**
 * @param {object} device      – single device object
 * @param {object[]} allDevices – full fleet array (for energy context)
 * @returns {Array<{
 *   type: 'ok'|'warn'|'danger',
 *   icon: string,
 *   title: string,
 *   desc: string,
 *   meta?: string,
 *   progress?: number,  // 0–100, renders a bar inside InsightCard
 *   sub?: string,       // small secondary line below the bar
 * }>}
 */
export function computeInsights(device, allDevices = []) {
	const insights = [];
	const { energy, runtime, alert, status } = device;

	const runtimeMins = parseRuntimeMinutes(runtime);
	const parts = parseRuntimeParts(runtime);

	// ── 1. Runtime utilisation % vs current month period ─────────────────────
	if (runtimeMins !== null && parts) {
		const now = new Date();
		const dayOfMonth = now.getDate();
		const periodMins = dayOfMonth * 24 * 60; // total possible mins since 1st
		const utilizationPct = Math.min(100, Math.round((runtimeMins / periodMins) * 100));

		const isAlwaysOn = utilizationPct >= 90;
		const isHeavy = utilizationPct >= 60;

		insights.push({
			type: isAlwaysOn ? "danger" : isHeavy ? "warn" : "ok",
			icon: TimerIcon,
			title: isAlwaysOn
				? "Running almost continuously"
				: isHeavy
					? "Heavy runtime this period"
					: "Normal runtime this period",
			desc: `${fmtMins(runtimeMins)} of ${fmtMins(periodMins)} possible this period`,
			meta: `${utilizationPct}%`,
			progress: utilizationPct,
			color: "blue",
		});
	} else {
		insights.push({
			type: "ok",
			icon: TimerIcon,
			title: "Device inactive",
			desc: "No runtime recorded — device is currently off",
			meta: "—",
			color: "grey",
		});
	}

	// ── 2. Average runtime per week (this billing period) ────────────────────
	// Max possible avg = 168h/week (24 × 7). We use that as the bar ceiling.
	if (runtimeMins !== null) {
		const dayOfMonth = new Date().getDate();
		const weeksElapsed = Math.max(1, dayOfMonth / 7); // fractional weeks OK
		const avgMinsPerWeek = runtimeMins / weeksElapsed;
		const avgHrsPerWeek = avgMinsPerWeek / 60; // keep as float for percentage
		const maxPossibleHrsPerWeek = 168; // 24h × 7 days
		const avgPct = Math.min(100, Math.round((avgHrsPerWeek / maxPossibleHrsPerWeek) * 100));
		const isHigh = avgHrsPerWeek >= 100;

		insights.push({
			type: isHigh ? "warn" : "ok",
			icon: TrendUpIcon,
			title: isHigh ? "High average weekly runtime" : "Average weekly runtime",
			desc: `~${fmtMins(avgMinsPerWeek)}/week — based on ${dayOfMonth} day${dayOfMonth !== 1 ? "s" : ""} elapsed this period`,
			meta: `${fmtMins(avgMinsPerWeek)}/wk`,
			progress: avgPct,
			sub: `${avgPct}% of max 168h/week`,
			color: "primary",
		});
	}

	// ── 3. Energy % share of total fleet ─────────────────────────────────────
	const totalFleetEnergy = allDevices.reduce((sum, d) => sum + (d.energy ?? 0), 0);

	if (energy !== null && energy !== undefined && totalFleetEnergy > 0) {
		const pct = Math.min(100, Math.round((energy / totalFleetEnergy) * 100));
		const isVeryHigh = pct >= 30;
		const isHighShare = pct >= 20;

		insights.push({
			type: isVeryHigh ? "danger" : isHighShare ? "warn" : "ok",
			icon: "bolt",
			title: isVeryHigh
				? "Dominant energy consumer"
				: isHighShare
					? "Above-average energy share"
					: "Moderate energy share",
			desc: `${energy} kWh consumed — out of ${totalFleetEnergy} kWh total fleet`,
			meta: `${pct}%`,
			progress: pct,
			sub: `This device alone accounts for ${pct}% of all energy`,
			color: "green",
		});
	}

	return insights;
}
