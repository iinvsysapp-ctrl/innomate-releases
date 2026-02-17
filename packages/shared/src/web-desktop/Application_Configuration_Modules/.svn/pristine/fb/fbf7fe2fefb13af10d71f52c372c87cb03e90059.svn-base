export const formatTimeHMS = (seconds) => {
	if (!seconds || isNaN(seconds)) return "0h 0m 0s";

	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const remainingSeconds = Math.floor(seconds % 60);

	if (hours > 0) {
		return `${hours}h ${minutes}m ${remainingSeconds}s`;
	} else if (minutes > 0) {
		return `${minutes}m ${remainingSeconds}s`;
	} else {
		return `${remainingSeconds}s`;
	}
};

export const formatTimeCompact = (seconds) => {
	if (!seconds || isNaN(seconds)) return "0h";

	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);

	if (hours > 0) {
		return `${hours}h ${minutes}m`;
	} else if (minutes > 0) {
		return `${minutes}m`;
	} else {
		return `${Math.floor(seconds)}s`;
	}
};

export const displayValue = (values) => {
	if (!values.length) return "0s";
	const labels = ["sec", "min", "hr", "day", "month", "year"];
	const unitOrder = ["year", "month", "day", "hr", "min", "sec"];
	const abbrev = { year: "y", month: "m", day: "d", hr: "h", min: "m", sec: "s" };

	// Pair labels with values
	const data = labels.map((label, i) => ({ label, value: values[i] }));

	// Sort by largest unit first
	const sorted = data.sort((a, b) => unitOrder.indexOf(a.label) - unitOrder.indexOf(b.label));

	const result = [];

	for (let i = 0; i < sorted.length && result.length < 3; i++) {
		const unit = sorted[i];
		if (unit.value === 0) {
			// If this is after the first non-zero unit, stop
			if (result.length > 0) break;
			else continue; // skip leading zeros
		}
		result.push(`${unit.value}${abbrev[unit.label]}`);
	}

	return result.join(" ");
};
