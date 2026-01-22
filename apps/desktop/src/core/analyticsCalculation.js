const getDateAndMonthFromEpoch = async (epochValue, shouldFormat = true) => {
	try {
		if (!shouldFormat) return epochValue;

		// Detect ms vs sec
		const isMs = epochValue.toString().length === 13; // ms usually 13 digits
		const date = new Date(isMs ? epochValue : epochValue * 1000);

		if (isNaN(date)) return "Invalid Date";

		return date.toLocaleDateString("en-IN", {
			day: "2-digit",
			month: "short",
		});
	} catch (err) {
		console.error("Date formatting error:", err);
		return "Invalid Date";
	}
};

const AlldailyAnalytics = async (data) => {
	console.warn("data in all analytics", data);
	return Promise.all(
		data.map(async (point) => {
			const formattedX = await getDateAndMonthFromEpoch(point.x);
			return {
				...point,
				x: formattedX,
			};
		})
	);
};

const dailyAnalytics = async (data) => {
	data.sort((a, b) => b.x - a.x);

	const updatedData = await Promise.all(
		data.map(async (item) => {
			const formattedDate = await getDateAndMonthFromEpoch(item.x); // e.g., "30-Jun"
			return {
				...item,
				x: formattedDate,
			};
		})
	);

	return updatedData;
};

const getMonthFromEpoch = (epoch) => {
	const date = new Date(epoch * 1000); // Convert seconds to milliseconds
	const options = { month: "short" }; // Short month name (e.g., Jan, Feb, Mar)
	return date.toLocaleDateString("en-IN", options); // Use 'en-IN' for Indian locale
};

const get_Month_From_Epoch = (epoch) => {
	const isMs = epoch.toString().length === 13;
	const date = new Date(isMs ? epoch : epoch * 1000);
	return date.toLocaleDateString("en-IN", { month: "short" });
};
const monthAnalytics = (data) => {
	return [...data]
		.sort((a, b) => b.x - a.x)
		.map((item) => ({
			...item,
			x: get_Month_From_Epoch(item.x),
		}));
};

const AllmonthAnalytics = async (data) => {
	return Promise.all(
		data.map(async (point) => {
			const month = getMonthFromEpoch(point.x);
			return {
				...point,
				x: month,
			};
		})
	);
};

// Function to convert watts to appropriate units (kW, MW, or GW)
const convertWatts = (watts) => {
	if (watts >= 1000000000) {
		return (watts / 1000000000).toFixed(2) + " GW"; // Convert to GW
	} else if (watts >= 1000000) {
		return (watts / 1000000).toFixed(2) + " MW"; // Convert to MW
	} else if (watts >= 1000) {
		return (watts / 1000).toFixed(2) + " kW"; // Convert to kW
	} else {
		return watts + " W"; // Keep in watts
	}
};
const getWeekNumberFromEpoch = (epoch) => {
	// Detect if epoch is in seconds or milliseconds
	const isMs = epoch.toString().length === 13;
	const date = new Date(isMs ? epoch : epoch * 1000);

	// Start of the year
	const startDate = new Date(date.getFullYear(), 0, 1);

	// Difference in days
	const days = Math.floor((date - startDate) / (24 * 60 * 60 * 1000));

	// Week number (1-based)
	const weekNumber = Math.ceil((days + 1) / 7);

	return `W ${weekNumber}`;
};

// Example usage
const epoch = 1702588800; // Example epoch timestamp
// console.log(getWeekNumberFromEpoch(epoch)); // Output: W 51 (for example)
const AllweeklyAnalytics = async (data) => {
	return Promise.all(
		data.map(async (point) => {
			const weekNumber = getWeekNumberFromEpoch(point.x);
			return {
				...point,
				x: weekNumber,
			};
		})
	);
};
const weeklyAnalytics = async (data) => {
	// Sort descending by x
	data.sort((a, b) => b.x - a.x);

	const updatedData = await Promise.all(
		data.map(async (item) => {
			const weekNumber = getWeekNumberFromEpoch(item.x);
			return {
				...item,
				x: weekNumber, // replace date with week number
			};
		})
	);

	return updatedData;
};
export {
	dailyAnalytics,
	monthAnalytics,
	convertWatts,
	weeklyAnalytics,
	AlldailyAnalytics,
	AllweeklyAnalytics,
	AllmonthAnalytics,
};
