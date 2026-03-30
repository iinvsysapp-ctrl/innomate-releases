import { saveConsole } from "../../../commonService";

export const getMinutesInTimezone = (date, timezone) => {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: timezone,
		minute: "2-digit",
	}).formatToParts(date);

	return Number(parts.find((p) => p.type === "minute").value);
};
export const convertToTimezone = (input, timezone = "Asia/Kolkata") => {
	const date = input instanceof Date ? input : new Date(input);
	console.log(date, "date");
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: timezone,
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: false,
	}).formatToParts(date);
	console.log(parts, "parts");
	const get = (type) => parts.find((p) => p.type === type).value;

	return {
		hour: Number(get("hour")),
		minute: Number(get("minute")),
		second: Number(get("second")),
	};
};

export const getHoursInTimezone = (date, timezone) => {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: timezone,
		hour: "2-digit",
		hour12: false,
	}).formatToParts(date);

	return Number(parts.find((p) => p.type === "hour").value);
};

export const getDateInTimezone = (timestamp, timezone) => {
	const date = timestamp instanceof Date ? timestamp : new Date(timestamp);

	if (isNaN(date.getTime())) {
		saveConsole(`Invalid timestamp getDateInTimezone: ${timestamp}`);
	}

	const formatter = new Intl.DateTimeFormat("en-US", {
		timeZone: timezone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: false,
	});

	const parts = formatter.formatToParts(date);

	const obj = {};

	parts.forEach(({ type: partType, value }) => {
		if (partType !== "literal") {
			obj[partType] = isNaN(value) ? value : parseInt(value, 10);
		}
	});

	const zonedDate = new Date(
		obj.year,
		obj.month - 1,
		obj.day,
		obj.hour,
		obj.minute,
		obj.second,
		0,
	);

	return {
		year: obj.year,
		month: obj.month - 1, // 0-indexed
		date: obj.day,
		dayName: date.toLocaleString("en-US", { weekday: "short", timeZone: timezone }),
		originalDate: date,
		zonedDate: zonedDate,
	};
};
