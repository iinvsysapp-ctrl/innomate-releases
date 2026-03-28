// import { APP_CONFIG } from "@packages/shared";

// const DAYS = [
// 	{ label: "Su", value: 0 },
// 	{ label: "Mo", value: 1 },
// 	{ label: "Tu", value: 2 },
// 	{ label: "We", value: 3 },
// 	{ label: "Th", value: 4 },
// 	{ label: "Fr", value: 5 },
// 	{ label: "Sa", value: 6 },
// ];

// const SCHEDULE_DURATION_HOURS = [
// 	{ label: "0 hrs", value: 0 },
// 	{ label: "1 hrs", value: 1 },
// 	{ label: "2 hrs", value: 2 },
// 	{ label: "3 hrs", value: 3 },
// 	{ label: "4 hrs", value: 4 },
// 	{ label: "5 hrs", value: 5 },
// 	{ label: "6 hrs", value: 6 },
// 	{ label: "7 hrs", value: 7 },
// 	{ label: "8 hrs", value: 8 },
// 	{ label: "9 hrs", value: 9 },
// 	{ label: "10 hrs", value: 10 },
// 	{ label: "11 hrs", value: 11 },
// ];

// const SCHEDULE_DURATION_MINUTES = [
// 	{ label: "00 min", value: 0 },
// 	APP_CONFIG.CONSOLE ? { label: "01 min", value: 1 } : null,
// 	{ label: "05 min", value: 5 },
// 	{ label: "10 min", value: 10 },
// 	{ label: "15 min", value: 15 },
// 	{ label: "20 min", value: 20 },
// 	{ label: "25 min", value: 25 },
// 	{ label: "30 min", value: 30 },
// 	{ label: "35 min", value: 35 },
// 	{ label: "40 min", value: 40 },
// 	{ label: "45 min", value: 45 },
// 	{ label: "50 min", value: 50 },
// 	{ label: "55 min", value: 55 },
// 	{ label: "59 min", value: 59 },
// ].filter(Boolean);

// export const generate_Minutes = () => {
// 	const schedule_minutes = [];
// 	for (let i = 0; i < 60; i++) {
// 		schedule_minutes.push(i.toString().length > 1 ? i.toString() : ("0" + i).toString());
// 	}
// 	return schedule_minutes;
// };

// export const generate_Hours = () => {
// 	const schedule_hours = [];
// 	for (let i = 1; i < 13; i++) {
// 		schedule_hours.push(i);
// 	}
// 	return schedule_hours;
// };

// const MAX_INDEX = 255;

// export {
// DAYS,
// SCHEDULE_DURATION_HOURS,
// SCHEDULE_DURATION_MINUTES,
// MAX_INDEX,
// };
