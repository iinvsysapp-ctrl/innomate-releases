/**
 * exportStatisticsUtils.js
 * Shared utilities for Export Statistics feature (web + React Native).
 * Add to @packages/shared and import from there.
 */

// ─── Date Formatting ──────────────────────────────────────────────────────────

/**
 * Format a Date to "YYYY-MM-DD" — locale/timezone safe.
 * Used when building the API payload.
 */
export function toYMD(date) {
	if (!date) return "";
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, "0");
	const d = String(date.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

/**
 * Format a Date for display.
 * @param {Date} date
 * @param {"day"|"month"} mode
 * @returns {string}
 */
export function formatDisplayDate(date, mode) {
	if (!date) return "";
	if (mode === "month") {
		return date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
	}
	return date.toLocaleDateString("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
}

// ─── Duration Label ───────────────────────────────────────────────────────────

export function getDurationLabel(fromDate, toDate, intervalMode) {
	if (!fromDate || !toDate) return null;
	if (intervalMode === "month") {
		const months =
			(toDate.getFullYear() - fromDate.getFullYear()) * 12 +
			(toDate.getMonth() - fromDate.getMonth()) +
			1;
		return `${months} month${months !== 1 ? "s" : ""} selected`;
	}
	const days = Math.round((toDate - fromDate) / (1000 * 60 * 60 * 24)) + 1;
	return `${days} day${days !== 1 ? "s" : ""} selected`;
}

// ─── Device Badge ─────────────────────────────────────────────────────────────

/**
 * Returns a 2-letter badge string for a device.
 * @param {{name?: string, type?: string}} device
 * @returns {string}
 */
export function getDeviceBadge(device) {
	const name = device?.name || "";
	const parts = name.trim().split(/\s+/);
	if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
	return name.slice(0, 2).toUpperCase() || (device?.type || "??").slice(0, 2).toUpperCase();
}

// ─── Calendar Helpers ─────────────────────────────────────────────────────────

export const MONTH_NAMES = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
];

export const DAY_NAMES_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/**
 * Returns an array of cells for a given month/year.
 * null = empty cell (before first day of month).
 * @param {number} year
 * @param {number} month  0-indexed
 * @returns {(number|null)[]}
 */
export function buildCalendarCells(year, month) {
	const firstDay = new Date(year, month, 1).getDay();
	const daysInMonth = new Date(year, month + 1, 0).getDate();
	const cells = [];
	for (let i = 0; i < firstDay; i++) cells.push(null);
	for (let d = 1; d <= daysInMonth; d++) cells.push(d);
	return cells;
}

/**
 * Returns whether a given Date is disabled based on min/max boundaries.
 * @param {Date} date
 * @param {Date|undefined} minDate
 * @param {Date|undefined} maxDate
 * @returns {boolean}
 */
export function isDateDisabled(date, minDate, maxDate) {
	if (!date) return true;
	const candidate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

	const min = minDate
		? new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())
		: null;
	const max = maxDate
		? new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate())
		: null;
	console.error("isDateDisabled", { candidate, min, max });
	if (min && candidate < min) return true;
	if (max && candidate > max) return true;
	return false;
}

/**
 * Returns whether a given month (year + 0-indexed month) is disabled.
 */
export function isMonthDisabled(year, month, minDate, maxDate) {
	const date = new Date(year, month, 1);
	if (minDate && date < new Date(minDate.getFullYear(), minDate.getMonth(), 1)) return true;
	if (maxDate && date > new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)) return true;
	return false;
}

// ─── Download file helper (web only) ─────────────────────────────────────────

/**
 * Triggers a file download from a fetch Response (web only).
 * @param {Response} response
 * @param {string} filename
 */
export async function downloadFileFromResponse(response, filename) {
	if (!response.ok)
		throw new Error(`Server responded ${response.status}: ${response.statusText}`);
	const blob = await response.blob();
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
}
