import moment from "moment-timezone";
import { getDeviceTimeZone } from "../../commonPojo";

export const splitBit = async (a, b) => {
	var c;
	switch (b) {
		case 1:
			c = 0x01;
			break;
		case 2:
			c = 0x03;
			break;
		case 3:
			c = 0x07;
			break;
		case 4:
			c = 0x0f;
			break;
		case 5:
			c = 0x1f;
			break;
		case 6:
			c = 0x3f;
			break;
		case 7:
			c = 0x7f;
			break;
		case 8:
			c = 0xff;
			break;
		case 10:
			c = 0x03ff;
			break;
		case 11:
			c = 0x07ff;
			break;
		case 12:
			c = 0x0fff;
			break;
		case 13:
			c = 0x1fff;
			break;
		case 14:
			c = 0x3fff;
			break;
		case 15:
			c = 0x7fff;
			break;
		case 16:
			c = 0xffff;
			break;
	}
	var z2 = a & c;
	var z1 = a >> b;
	return [z1, z2];
};
export const mergeBit = async (a, b, c) => {
	// a bit_value, b prev_data, c bit_position
	var e = (a << c) | b;
	return e;
};

export const mergeBit8 = async (a, b, c, d, e, f, g, h) => {
	var e = (a << 0) | (b << 1) | (c << 2) | (d << 3) | (e << 4) | (f << 5) | (g << 6) | (h << 7);
	return e;
};
// exports.bin2String = async (array) => {

//     return String.fromCharCode.apply(String, array);
//   }

export const scheduleSingleBit = async (a, bit_pos) => {
	var z3 = (a >> bit_pos) & 0x01;
	return z3;
};

const hour24 = (timeInminutes) => {
	var h = Math.floor(timeInminutes / 60);
	h = h < 10 ? 0 + h : h;
	return h;
};
const convertH2M = (timeInHour) => {
	var timeParts = timeInHour.split(":");
	return Number(timeParts[0]) * 60 + Number(timeParts[1]);
};

export const splitSingleBit = async (a, bit_pos) => {
	var z4;
	var z3 = (a >> bit_pos) & 0x01;
	if (z3 == 1) {
		z4 = true;
		return z4;
	} else if (z3 == 0) {
		z4 = false;
		return z4;
	}
};
export const M2H = (temp) => {
	var h = Math.floor(temp / 60);
	h = h < 10 ? 0 + h : h;
	const hours = ((h + 11) % 12) + 1;
	return hours;
};

export const Meridian = (hour) => {
	return hour >= 12 ? "PM" : "AM";
};

export const M2M = (temp) => {
	var m = temp % 60;
	m = m < 10 ? "0" + m : m;
	return m;
};

export const convertEpochTimeToEpochDays = (date) => {
	let epoch_time = new Date(
		new Date(new Date(date).getTime() - new Date(date).getTimezoneOffset() * 60000),
	).getTime();

	let epochDays = Math.ceil(epoch_time / 86400000);

	return epochDays;
};
export const M2UTCZone = async (hh, mm, week, dateConvert, repeat = true) => {
	try {
		const ZONE = getDeviceTimeZone()?.timezone || "Asia/Kolkata";
		console.error("M2UTCZone ZONE", ZONE);
		const now = moment.tz(ZONE);

		const targetMomentDay = week;

		const convertEpochDaysToDateTime = (epochDays, hh = 0, mm = 0) => {
			return moment
				.tz(epochDays * 86400000, ZONE)
				.hour(hh)
				.minute(mm)
				.second(0)
				.millisecond(0)
				.utc()
				.toISOString();
		};

		if (dateConvert !== undefined && dateConvert !== null) {
			return convertEpochDaysToDateTime(dateConvert, hh, mm);
		}
		const current_day = now.day();
		let target = moment.tz(ZONE).hour(hh).minute(mm).second(0).millisecond(0);

		let dayDiff = (targetMomentDay - current_day + 7) % 7;

		if (dayDiff === 0 && target.isSameOrBefore(now)) {
			dayDiff = 7;
		}
		if (dayDiff > 0) {
			target.add(dayDiff, "days");
		}
		return target.utc().toISOString();
	} catch (e) {
		console.error("Error in M2UTCZone convert", e);
		return null;
	}
};
export const M2UTC = async (hh, mm, week, dateConvert) => {
	var date = new Date();
	var curernt_hh = date.getHours();
	var current_mm = date.getMinutes();
	var current_day = date.getDay();
	var current_mins = await convertH2M(curernt_hh + ":" + current_mm);
	var timeInminutes = await convertH2M(hh + ":" + mm);

	function convertEpochDaysToDateTime(epochDays, hh = 0, mm = 0) {
		const epochMilliseconds = epochDays * 86400000;
		const date = new Date(epochMilliseconds);

		date.setHours(hh);
		date.setMinutes(mm);
		date.setSeconds(0);

		return date;
	}

	//  saveConsole("M2UTC timeInminutes", timeInminutes);
	//  saveConsole("input date..........", date);
	if (dateConvert) {
		date = convertEpochDaysToDateTime(dateConvert, hh, mm);
		return date;
	} else if (timeInminutes >= current_mins && current_day == week) {
		date.setHours(hh);
		date.setMinutes(mm);
		date.setSeconds(0);

		return date;
	} else if (timeInminutes <= current_mins) {
		var tmr = new Date();
		date.setHours(hh);
		date.setMinutes(mm);
		date.setSeconds(0);
		tmr.setTime(date.getTime() + 86400 * 1000);
		return tmr;
	} else if (timeInminutes >= current_mins && current_day != week) {
		var today_date = new Date().getDate();
		date.setHours(hh);
		date.setMinutes(mm);
		date.setSeconds(0);
		date.setDate(today_date + 7);
		return date;
	} else {
		// saveConsole("Error in M2UTC", hh, mm, week);
	}
};

export const week_day = async (week) => {
	var a = [];
	var repeat = true;
	for (var z = 0; z < 8; z++) {
		var b = week;
		var c = await scheduleSingleBit(b, z);
		if (c == 1) {
			a.push(z);
		}
	}
	if (a.includes(7)) {
		var ind = a?.findIndex((el) => el == 7);
		a.pop(ind);
		repeat = true;
		return { repeat, a };
	} else {
		repeat = false;
		return { repeat, a };
	}
};

export const bin2String = async (array) => {
	return String.fromCharCode.apply(String, array);
};
export const bin2String_Version2 = async (array) => {
	let i;
	for (i = 0; i < array.length; i++) {
		if (array[i] == 0) {
			break;
		}
	}
	return String.fromCharCode.apply(String, array.slice(0, i));
};
export const wifi_ble_Decode = async (array) => {
	let arrayTemp = [];
	array.map((arr) =>
		arrayTemp.push(arr.toString(16).length == 1 ? "0" + arr.toString(16) : arr.toString(16)),
	);
	return arrayTemp.join(":");
};
export const ip_decode = async (array) => {
	return array.map((arr) => Number(arr).toString()).join(".");
};

export const get_byte_nbits = async (value, bit_posi, len) => {
	var byte = (value >> bit_posi) & (0xff >> (8 - len));

	return byte;
};

export const getSetBitPositions = async (num) => {
	const positions = [];
	let position = 1;

	while (num > 0) {
		if (num & 1) {
			positions.push(position);
		}
		num >>= 1;
		position++;
	}

	return positions;
};

export const twoByteBitSet = async (byte2, byte1) => {
	let combined = (byte2 << 8) | byte1;
	let value = combined & ((1 << 11) - 1);
	return value || 0;
};

export const getSetBitPositionOrArray = async (num) => {
	const positions = [];
	let position = 1;

	while (num > 0) {
		if (num & 1) {
			positions.push(position);
		}
		num >>= 1;
		position++;
	}

	return positions.length == 1 ? positions[0] : positions;
};

export const mergeTwoBit = async (value, from, to) => {
	// Create mask of required length
	const mask = (1 << (to - from + 1)) - 1;

	// Shift right and apply mask
	return (value >> from) & mask;
};

export const build16BitArray = (index) => {
	let arr = new Array(16).fill(0);

	if (index >= 0 && index < 16) {
		arr[index] = 1; // 0-based
	}

	return arr;
};

export const bitArrayToNumber = (arr) => {
	let num = 0;

	arr.forEach((bit, i) => {
		if (bit) {
			num |= 1 << i;
		}
	});

	return num;
};

export const numberToTwoBytes = (num) => {
	let byte1 = num & 0xff; // low byte
	let byte2 = (num >> 8) & 0xff; // high byte

	return [byte2, byte1];
};

// Build a paramId bitmask from a single bit position or a list of them.
// Each position sets its bit, so multiple parameters can be flagged at once
// (e.g. a scene applying hvac + fan + setpoint + eco together).
export const paramIdToBitmask = (paramId) => {
	const bitPositions = Array.isArray(paramId) ? paramId : [paramId];
	return bitPositions.reduce((mask, pos) => mask | (1 << pos), 0);
};

export const splitUint64 = async (value) => {
	let bytes = [];
	let temp = Number(value);

	for (let i = 0; i < 8; i++) {
		bytes.push(temp % 256); // LSB first (little endian)
		temp = Math.floor(temp / 256);
	}

	return bytes; // returns [b0, b1, b2, b3, b4, b5, b6, b7]
};

export const mergeUint64FromBytes = async (b0, b1, b2, b3, b4, b5, b6, b7) => {
	let low32 = await mergeBit(await mergeBit(b3, b2, 8), await mergeBit(b1, b0, 8), 16);

	let high32 = await mergeBit(await mergeBit(b7, b6, 8), await mergeBit(b5, b4, 8), 16);

	return await mergeBit(high32, low32, 32);
};

export const getSignedSignalValue = async (sign, value) => {
	if (sign == 0) {
		return -value;
	}
	return value;
};

// /**
//  * @param {number|number[]|null|undefined|string} msgId
//  * @returns {boolean}
//  */
// export const isMsgIdEmpty = (msgId) =>
// 	msgId === null ||
// 	msgId === undefined ||
// 	msgId === "" ||
// 	(Array.isArray(msgId) && msgId.length === 0);

// /**
//  * @param {number[]} frame
//  * @returns {number|number[]|null}
//  */
// export const extractMsgIdFromFrame = (frame) => {
// 	if (!Array.isArray(frame) || frame.length < 5 || frame[0] !== 170) {
// 		return null;
// 	}
// 	const messageCount = frame[2] & 0x0f;
// 	const ids = [];
// 	for (let i = 0; i < messageCount; i++) {
// 		const metaByte = frame[4 + i * 2];
// 		if (metaByte === undefined) break;
// 		ids.push(metaByte & 0x7f);
// 	}
// 	if (ids.length === 0) return null;
// 	return ids.length === 1 ? ids[0] : ids;
// };
