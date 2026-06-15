export const formatTimestamp = (date, isUTC) => {
	const pad2 = (n) => String(n).padStart(2, "0");
	const pad3 = (n) => String(n).padStart(3, "0");
	const yy = String(isUTC ? date.getUTCFullYear() : date.getFullYear()).slice(-2);
	const mo = pad2((isUTC ? date.getUTCMonth() : date.getMonth()) + 1);
	const dd = pad2(isUTC ? date.getUTCDate() : date.getDate());
	const hh = pad2(isUTC ? date.getUTCHours() : date.getHours());
	const mi = pad2(isUTC ? date.getUTCMinutes() : date.getMinutes());
	const ss = pad2(isUTC ? date.getUTCSeconds() : date.getSeconds());
	const ms = pad3(isUTC ? date.getUTCMilliseconds() : date.getMilliseconds());
	return `${yy}-${mo}-${dd}T${hh}:${mi}:${ss}.${ms}${isUTC ? "Z" : ""}`;
};
