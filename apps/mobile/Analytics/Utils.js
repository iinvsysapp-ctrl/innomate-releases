import moment from "moment-timezone";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import { getDateInTimezone } from "@packages/shared";

const DURATION_UNITS = ["sec", "min", "hr", "day", "month", "year"];
const conversionFactors = [60, 60, 24, 30, 12];
export const MAX_PAST_MONTHS_ALLOWED = 12;

const truncateTwoDecimals = (num) => {
	let [intPart, decPart = ""] = num.toString().split(".");
	decPart = decPart.slice(0, 2);

	return Number(intPart + (decPart ? "." + decPart : ""));
};

// export const displayValue = (values) => {
// 	if (!values.length) return "0s";
// 	const labels = ["sec", "min", "hr", "day", "month", "year"];
// 	const unitOrder = ["year", "month", "day", "hr", "min", "sec"];
// 	const abbrev = { year: "y", month: "m", day: "d", hr: "h", min: "m", sec: "s" };

// 	// Pair labels with values
// 	const data = labels.map((label, i) => ({ label, value: values[i] }));

// 	// Sort by largest unit first
// 	const sorted = data.sort((a, b) => unitOrder.indexOf(a.label) - unitOrder.indexOf(b.label));

// 	const result = [];

// 	for (let i = 0; i < sorted.length && result.length < 3; i++) {
// 		const unit = sorted[i];
// 		if (unit.value === 0) {
// 			// If this is after the first non-zero unit, stop
// 			if (result.length > 0) break;
// 			else continue; // skip leading zeros
// 		}
// 		result.push(`${unit.value}${abbrev[unit.label]}`);
// 	}

// 	return result.join(" ");
// };

export const displayValue = (values) => {
	if (!Array.isArray(values) || values.length === 0) return "0s";

	const units = [
		{ abbrev: "s" }, // sec
		{ abbrev: "m" }, // min
		{ abbrev: "h" }, // hr
		{ abbrev: "d" }, // day
		{ abbrev: "m" }, // month
		{ abbrev: "y" }, // year
	];

	// Pair values with units
	const paired = values.map((value, i) => ({
		value,
		unit: units[i].abbrev,
	}));

	// Keep only non-zero values
	const nonZero = paired.filter((item) => item.value !== 0);

	if (nonZero.length === 0) return "0s";

	// Take last 3 valid values (largest units)
	const lastThree = nonZero.slice(-3).reverse();

	return lastThree.map((u) => `${u.value}${u.unit}`).join(" ");
};

// export const getDateInTimezone = (timestamp, timezone) => {
// 	const date = timestamp instanceof Date ? timestamp : new Date(timestamp);

// 	if (isNaN(date.getTime())) {
// 		saveConsole(`Invalid timestamp getDateInTimezone: ${timestamp}`);
// 	}

// 	const formatter = new Intl.DateTimeFormat("en-US", {
// 		timeZone: timezone,
// 		year: "numeric",
// 		month: "2-digit",
// 		day: "2-digit",
// 		hour: "2-digit",
// 		minute: "2-digit",
// 		second: "2-digit",
// 		hour12: false,
// 	});

// 	const parts = formatter.formatToParts(date);

// 	const obj = {};

// 	parts.forEach(({ type: partType, value }) => {
// 		if (partType !== "literal") {
// 			obj[partType] = isNaN(value) ? value : parseInt(value, 10);
// 		}
// 	});

// 	const zonedDate = new Date(
// 		obj.year,
// 		obj.month - 1,
// 		obj.day,
// 		obj.hour,
// 		obj.minute,
// 		obj.second,
// 		0,
// 	);

// 	return {
// 		year: obj.year,
// 		month: obj.month - 1, // 0-indexed
// 		date: obj.day,
// 		dayName: date.toLocaleString("en-US", { weekday: "short", timeZone: timezone }),
// 		originalDate: date,
// 		zonedDate: zonedDate,
// 	};
// };

const getMonthStartInTimezone = (year, month) => {
	// Create UTC date for the first day of month
	const utcDate = new Date(Date.UTC(year, month, 1, 0, 0, 0));
	return utcDate;
};

/**
 * Helper: Add days to a timestamp accounting for timezone
 * Replaces: date.setDate() operations
 */
const addDaysInTimezone = (timestamp, daysToAdd) => {
	// const dateObj = getDateInTimezone(timestamp, timezone);
	// const newDay = dateObj.date + daysToAdd;

	// Create new date in UTC with adjusted days
	const originalUtc = new Date(timestamp);
	const newUtc = new Date(originalUtc.getTime() + daysToAdd * 24 * 60 * 60 * 1000);

	return newUtc;
};

/**
 * Helper: Get day label in timezone (e.g., "05")
 */
const getDayLabelInTimezone = (timestamp, timezone) => {
	const dateObj = getDateInTimezone(timestamp, timezone);
	return String(dateObj.date).padStart(2, "0");
};

/**
 * Helper: Get month name in timezone
 */
const getMonthNameInTimezone = (monthIndex) => {
	const monthNames = [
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
	return monthNames[monthIndex];
};

const getDropDownMonthNameInTimezone = (monthIndex) => {
	const monthNames = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December",
	];
	return monthNames[monthIndex];
};

// export const groupDataByWeek = (data, type, region = "UTC") => {
// 	// Validate inputs
// 	if (!Array.isArray(data)) {
// 		saveConsole("Data must be an array");
// 	}

// 	if (data.length === 0) {
// 		return {};
// 	}

// 	// Validate timezone
// 	try {
// 		new Intl.DateTimeFormat("en-US", { timeZone: region });
// 	} catch (e) {
// 		saveConsole(`Invalid timezone in groupDataByWeek: ${region}`);
// 	}

// 	// Validate and normalize data
// 	try {
// 		data.forEach((entry, index) => {
// 			if (typeof entry.x !== "number" && !(entry.x instanceof Date)) {
// 				saveConsole(`Invalid timestamp at index ${index}`);
// 			}
// 			if (!entry.y) {
// 				saveConsole(`Missing y value at index ${index}`);
// 			}
// 		});
// 	} catch (e) {
// 		saveConsole(e.message);
// 	}

// 	// Sort data chronologically
// 	const sortedData = [...data].sort((a, b) => {
// 		const aTime = a.x instanceof Date ? a.x.getTime() : a.x;
// 		const bTime = b.x instanceof Date ? b.x.getTime() : b.x;
// 		return aTime - bTime;
// 	});

// 	// Get first date in timezone
// 	const firstTimestamp =
// 		sortedData[0].x instanceof Date ? sortedData[0].x.getTime() : sortedData[0].x;
// 	const firstDateObj = getDateInTimezone(firstTimestamp, region);
// 	const targetMonth = firstDateObj.month;
// 	const targetYear = firstDateObj.year;

// 	// Get month start in UTC
// 	const monthStart = getMonthStartInTimezone(targetYear, targetMonth);

// 	const weekMap = new Map();

// 	// Group data by week
// 	sortedData.forEach((entry) => {
// 		try {
// 			const timestamp = entry.x instanceof Date ? entry.x.getTime() : entry.x;
// 			const dateObj = getDateInTimezone(timestamp, region);

// 			// Skip if date is outside current month (in timezone)
// 			if (dateObj.month !== targetMonth || dateObj.year !== targetYear) {
// 				return;
// 			}

// 			// Calculate day offset and week index
// 			const dayOffset = dateObj.date - 1; // 0-indexed
// 			const weekIndex = Math.floor(dayOffset / 7);

// 			// Get week key
// 			const weekKey = getSequentialWeekKey(monthStart, weekIndex * 7, region);
// 			const dayLabel = getDayLabelInTimezone(timestamp, region);

// 			// Initialize week if needed
// 			if (!weekMap.has(weekKey)) {
// 				weekMap.set(weekKey, {
// 					days: [],
// 					startTime: addDaysInTimezone(monthStart, weekIndex * 7),
// 				});
// 			}

// 			// Process entry based on type
// 			if (type === "duration") {
// 				const converted = convertToDuration(entry.y);
// 				weekMap.get(weekKey).days.push({
// 					date: new Date(timestamp),
// 					x: dayLabel,
// 					y: converted.value,
// 					unit: converted.unit,
// 					magnitude: entry.y.magnitude || "",
// 					value: entry.y,
// 				});
// 			} else {
// 				weekMap.get(weekKey).days.push({
// 					date: new Date(timestamp),
// 					x: dayLabel,
// 					y: entry.y.value || 0,
// 					unit: entry.y.unit || "",
// 					magnitude: entry.y.magnitude || "",
// 					value: entry.y,
// 				});
// 			}
// 		} catch (e) {
// 			//console.error("Error processing entry:", e.message);
// 		}
// 	});

// 	// Convert to final structure
// 	const formatted = {};

// 	Array.from(weekMap.entries())
// 		.sort((a, b) => b[1].startTime.getTime() - a[1].startTime.getTime())
// 		.forEach(([weekKey, { days }]) => {
// 			days.sort((a, b) => a.date.getTime() - b.date.getTime());

// 			formatted[weekKey] = days.map(({ x, y, unit, magnitude, value }) => ({
// 				x,
// 				y,
// 				unit,
// 				magnitude,
// 				value,
// 			}));
// 		});

// 	return formatted;
// };

/**
 * Get formatted week key in timezone
 * e.g., "05 Dec - 11 Dec"
 */
const getSequentialWeekKey = (monthStart, offset, region) => {
	try {
		// Get week start date
		const weekStartTime = monthStart.getTime() + offset * 24 * 60 * 60 * 1000;
		const weekStartObj = getDateInTimezone(weekStartTime, region);

		// Get week end date (6 days later)
		const weekEndTime = weekStartTime + 6 * 24 * 60 * 60 * 1000;
		const weekEndObj = getDateInTimezone(weekEndTime, region);

		// Clamp end date to same month if it overflows
		let endDate = weekEndObj.date;
		if (weekEndObj.month !== weekStartObj.month) {
			// Get last day of month
			const lastDayOfMonth = new Date(Date.UTC(weekStartObj.year, weekStartObj.month + 1, 0));
			const lastDayObj = getDateInTimezone(lastDayOfMonth.getTime(), region);
			endDate = lastDayObj.date;
		}

		const format = (dateObj) =>
			`${String(dateObj.date).padStart(2, "0")} ${getMonthNameInTimezone(dateObj.month)}`;

		return `${format(weekStartObj)} - ${String(endDate).padStart(
			2,
			"0",
		)} ${getMonthNameInTimezone(weekStartObj.month)}`;
	} catch (e) {
		saveConsole("Error generating week key:", e);
		throw e;
	}
};

/**
 * Convert duration to standardized format
 */

const convertToDuration = (data) => {
	let highestIndex = data.length - 1;
	while (highestIndex > 0 && data[highestIndex] === 0) {
		highestIndex--;
	}

	let finalValue = 0;
	for (let i = highestIndex; i >= 0; i--) {
		finalValue += data[i] / Math.pow(conversionFactors[i], highestIndex - i);
	}

	return {
		value: +truncateTwoDecimals(finalValue),
		unit: DURATION_UNITS[highestIndex],
	};
};

/**
 * Utility: Check if timezone is valid
 */
export const isValidTimezone = (timezone) => {
	try {
		new Intl.DateTimeFormat("en-US", { timeZone: timezone });
		return true;
	} catch (e) {
		return false;
	}
};

/**
 * Utility: Get current date/time in timezone
 */
export const getCurrentTimeInRegion = (timezone) => {
	return getDateInTimezone(Date.now(), timezone);
};
export const getMonthsList = (region = "UTC", installationEpoch) => {
	// Validate timezone
	try {
		Intl.DateTimeFormat("en-US", { timeZone: region });
	} catch (e) {
		saveConsole(`Invalid timezone getMonthsList: ${region}`);
		region = "UTC";
	}

	const now = Date.now();
	const endMoment = moment.tz(now, region);

	// Installation month
	const installMoment = moment.tz(installationEpoch, region).startOf("month");

	// Start month = max(installation month, last 11 months)
	const last12Start = endMoment.clone().subtract(11, "months").startOf("month");
	const startMoment = moment.max(installMoment, last12Start);

	const months = [];
	let cursor = startMoment.clone();

	while (cursor.isSameOrBefore(endMoment, "month")) {
		const isCurrentMonth = cursor.isSame(endMoment, "month");

		months.push({
			label: isCurrentMonth ? "This Month" : cursor.format("MMMM"),
			year: cursor.year(),
			start_epoch: cursor.clone().startOf("month").valueOf(),
			end_epoch: isCurrentMonth ? endMoment.valueOf() : cursor.clone().endOf("month").valueOf(),
		});

		cursor.add(1, "month");
	}

	// Latest month first
	return months.reverse();
};

export const getSelectedMonth = (selectedEpoch, months, region = "UTC") => {
	// ✅ FIXED: Use timezone-aware comparison
	const selectedDateInTimezone = getDateInTimezone(selectedEpoch, region);

	const selected =
		months.find((m) => {
			// ✅ FIXED: Get month/year in timezone, not browser local
			const itemDateInTimezone = getDateInTimezone(m.end_epoch, region);

			const monthMatch = selectedDateInTimezone.month === itemDateInTimezone.month;
			const yearMatch = selectedDateInTimezone.year === itemDateInTimezone.year;

			return monthMatch && yearMatch;
		}) || months[0];

	return selected;
};

// export const convertToTimezone = (input, timezone = "Asia/Kolkata") => {
// 	const date = input instanceof Date ? input : new Date(input);
// 	console.log(date, "date");
// 	const parts = new Intl.DateTimeFormat("en-US", {
// 		timeZone: timezone,
// 		hour: "2-digit",
// 		minute: "2-digit",
// 		second: "2-digit",
// 		hour12: false,
// 	}).formatToParts(date);
// 	console.log(parts, "parts");
// 	const get = (type) => parts.find((p) => p.type === type).value;

// 	return {
// 		hour: Number(get("hour")),
// 		minute: Number(get("minute")),
// 		second: Number(get("second")),
// 	};
// };

// export const getHoursInTimezone = (date, timezone) => {
// 	const parts = new Intl.DateTimeFormat("en-US", {
// 		timeZone: timezone,
// 		hour: "2-digit",
// 		hour12: false,
// 	}).formatToParts(date);

// 	return Number(parts.find((p) => p.type === "hour").value);
// };

// export const getMinutesInTimezone = (date, timezone) => {
// 	const parts = new Intl.DateTimeFormat("en-US", {
// 		timeZone: timezone,
// 		minute: "2-digit",
// 	}).formatToParts(date);

// 	return Number(parts.find((p) => p.type === "minute").value);
// };

export const buildDateWithTime = (baseDate, hour24, minute, timezone) => {
	// No timezone → device local (fallback)
	if (!timezone) {
		return new Date(
			baseDate.getFullYear(),
			baseDate.getMonth(),
			baseDate.getDate(),
			hour24,
			minute,
			0,
			0,
		);
	}

	// Timezone-safe path
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: timezone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(baseDate);

	const get = (t) => parts.find((p) => p.type === t).value;

	return new Date(
		`${get("year")}-${get("month")}-${get("day")}T${String(hour24).padStart(2, "0")}:${String(
			minute,
		).padStart(2, "0")}:00`,
	);
};

// export const getMonthStartEpoch = (epoch, region = "UTC") => {
// 	// Validate timezone
// 	try {
// 		Intl.DateTimeFormat("en-US", { timeZone: region });
// 	} catch (e) {
// 		saveConsole(`Invalid timezone getMonthStartEpoch: ${region}`);
// 		region = "UTC";
// 	}

// 	return moment
// 		.tz(epoch, region) // convert epoch to region time
// 		.startOf("month") // move to first moment of that month
// 		.valueOf(); // return epoch in milliseconds
// };

export const getDayStartEpoch = (epoch, region = "UTC") => {
	// Validate timezone
	try {
		Intl.DateTimeFormat("en-US", { timeZone: region });
	} catch (e) {
		saveConsole(`Invalid timezone getDayStartEpoch: ${region}`);
		region = "UTC";
	}

	return moment
		.tz(epoch, region) // convert epoch to region time
		.startOf("day") // move to 00:00:00.000 of that day
		.valueOf(); // return epoch in milliseconds
};

export const getDayEndEpoch = (epoch, region = "UTC") => {
	// Validate timezone
	try {
		Intl.DateTimeFormat("en-US", { timeZone: region });
	} catch (e) {
		saveConsole(`Invalid timezone getDayEndEpoch: ${region}`);
		region = "UTC";
	}

	return moment
		.tz(epoch, region) // convert epoch to region time
		.endOf("day") // 23:59:59.999 of that day
		.valueOf(); // return epoch in milliseconds
};

export const getMinSelectableDate = (months, installationEpoch) => {
	const today = moment();

	// Last N months limit
	const lastNMonthsDate = today.clone().subtract(months, "months");

	// If device installation date exists, take the later one
	if (installationEpoch) {
		const installationDate = moment(installationEpoch);
		return installationDate.isAfter(lastNMonthsDate)
			? installationDate.toDate()
			: lastNMonthsDate.toDate();
	}

	return lastNMonthsDate.toDate();
};
