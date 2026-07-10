const mergeGroupedNotifications = (existingSections, newSections) => {
	const merged = { ...existingSections };

	Object.entries(newSections).forEach(([label, items]) => {
		if (!merged[label]) {
			merged[label] = [...items];
		} else {
			// avoid duplicates by id
			const existingIds = new Set(merged[label].map((i) => i.id));
			const filtered = items.filter((i) => !existingIds.has(i.id));
			merged[label] = [...merged[label], ...filtered];
		}
	});

	return merged;
};

const flattenSections = (sections) => {
	const flatListData = [];

	Object.entries(sections).forEach(([label, items]) => {
		if (items.length > 0) {
			flatListData.push({ id: `header-${label}`, itemType: "header", label });
			flatListData.push(...items.map((i) => ({ ...i, itemType: "notification" })));
		}
	});
	return flatListData;
};
const getRegionDateTime = (type = "all", timezone = null, time = null) => {
	const now = time || new Date();

	const optionsMap = {
		year: { year: "numeric" },
		month: { month: "2-digit" },
		date: { day: "2-digit" },
		hours: { hour: "2-digit", hour12: true },
		minutes: { minute: "2-digit" },
		all: {
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			hour12: true,
			minute: "2-digit",
		},
	};

	const options = {
		...optionsMap[type],
		timeZone: timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
	};
	const formatter = new Intl.DateTimeFormat("en-US", options);
	const parts = formatter.formatToParts(now);

	if (type === "all") {
		return {
			year: parseInt(parts.find((p) => p.type === "year")?.value || 0),
			month: parseInt(parts.find((p) => p.type === "month")?.value || 0),
			date: parseInt(parts.find((p) => p.type === "day")?.value || 0),
			hours: parseInt(parts.find((p) => p.type === "hour")?.value || 0),
			minutes: parseInt(parts.find((p) => p.type === "minute")?.value || 0),
		};
	}

	return parseInt(parts[0].value);
};

const getTimeDisplay = (messageTime, timezone = null) => {
	const now = new Date();
	const msgDate = new Date(messageTime);
	const diffMs = now - msgDate;
	const diffSecs = Math.floor(diffMs / 1000);
	const diffMins = Math.floor(diffSecs / 60);

	// If less than 60 minutes, show relative time
	if (diffMins < 60) {
		if (diffSecs < 10) return "just now";
		if (diffSecs < 60) return `${diffSecs} sec ago`;
		if (diffMins === 1) return "1 min ago";
		return `${diffMins} mins ago`;
	}

	const timeshown = getRegionDateTime("all", timezone, msgDate);
	const currentDate = getRegionDateTime("all", timezone, now);

	// Check if it's today
	const isToday =
		timeshown.date === currentDate.date &&
		timeshown.month === currentDate.month &&
		timeshown.year === currentDate.year;

	// Check if it's yesterday
	const yesterday = new Date(now);
	yesterday.setDate(yesterday.getDate() - 1);
	const yesterdayDate = getRegionDateTime("all", timezone, yesterday);

	const isYesterday =
		timeshown.date === yesterdayDate.date &&
		timeshown.month === yesterdayDate.month &&
		timeshown.year === yesterdayDate.year;

	// Get the actual hours from msgDate for AM/PM determination
	const hours24 = msgDate.getHours();
	const hours12 = hours24 % 12 || 12;
	const ampm = hours24 >= 12 ? "PM" : "AM";

	const timeStr = `${hours12}:${
		timeshown.minutes < 10 ? `0${timeshown.minutes}` : timeshown.minutes
	} ${ampm}`;

	// Show only time for today and yesterday
	if (isToday || isYesterday) {
		return timeStr;
	}

	// Show full date for older messages
	return `${timeshown.date}/${timeshown.month}/${timeshown.year}, ${timeStr}`;
};

const OWNER_NOTIFY_TYPES = new Set([30, 31, 32, 40, 60, 61, 62, 63]);
const DEVICE_NOTIFY_TYPES = new Set([3, 5, 8, 9, 10, 11, 12]);

const tabForNotifyType = (type) => {
	const tab = Number(type);
	if (OWNER_NOTIFY_TYPES.has(tab)) return "Users";
	if (DEVICE_NOTIFY_TYPES.has(tab)) return "Devices";
	return null;
};

export {
	mergeGroupedNotifications,
	flattenSections,
	getTimeDisplay,
	getRegionDateTime,
	tabForNotifyType,
};
