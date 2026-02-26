/**
 * Popular countries with their details for phone validation and display.
 * Includes country name, ISO code, dial code, flag emoji, and phone number length.
 */

// Temp country data, can be replaced with API or library in the future

export const COUNTRIES = {
	US: {
		name: "United States",
		code: "US",
		dialCode: "+1",
		flag: "🇺🇸",
		phoneLength: 10,
	},
	GB: {
		name: "United Kingdom",
		code: "GB",
		dialCode: "+44",
		flag: "🇬🇧",
		phoneLength: 10,
	},
	IN: {
		name: "India",
		code: "IN",
		dialCode: "+91",
		flag: "🇮🇳",
		phoneLength: 10,
	},
	CA: {
		name: "Canada",
		code: "CA",
		dialCode: "+1",
		flag: "🇨🇦",
		phoneLength: 10,
	},
	AU: {
		name: "Australia",
		code: "AU",
		dialCode: "+61",
		flag: "🇦🇺",
		phoneLength: 9,
	},
	DE: {
		name: "Germany",
		code: "DE",
		dialCode: "+49",
		flag: "🇩🇪",
		phoneLength: [10, 11],
	},
	FR: {
		name: "France",
		code: "FR",
		dialCode: "+33",
		flag: "🇫🇷",
		phoneLength: 9,
	},
	JP: {
		name: "Japan",
		code: "JP",
		dialCode: "+81",
		flag: "🇯🇵",
		phoneLength: 10,
	},
	CN: {
		name: "China",
		code: "CN",
		dialCode: "+86",
		flag: "🇨🇳",
		phoneLength: 11,
	},
	BR: {
		name: "Brazil",
		code: "BR",
		dialCode: "+55",
		flag: "🇧🇷",
		phoneLength: [10, 11],
	},
	MX: {
		name: "Mexico",
		code: "MX",
		dialCode: "+52",
		flag: "🇲🇽",
		phoneLength: 10,
	},
	ES: {
		name: "Spain",
		code: "ES",
		dialCode: "+34",
		flag: "🇪🇸",
		phoneLength: 9,
	},
	IT: {
		name: "Italy",
		code: "IT",
		dialCode: "+39",
		flag: "🇮🇹",
		phoneLength: [9, 10],
	},
	RU: {
		name: "Russia",
		code: "RU",
		dialCode: "+7",
		flag: "🇷🇺",
		phoneLength: 10,
	},
	KR: {
		name: "South Korea",
		code: "KR",
		dialCode: "+82",
		flag: "🇰🇷",
		phoneLength: [9, 10],
	},
	NL: {
		name: "Netherlands",
		code: "NL",
		dialCode: "+31",
		flag: "🇳🇱",
		phoneLength: 9,
	},
	SE: {
		name: "Sweden",
		code: "SE",
		dialCode: "+46",
		flag: "🇸🇪",
		phoneLength: [7, 10],
	},
	CH: {
		name: "Switzerland",
		code: "CH",
		dialCode: "+41",
		flag: "🇨🇭",
		phoneLength: 9,
	},
	SG: {
		name: "Singapore",
		code: "SG",
		dialCode: "+65",
		flag: "🇸🇬",
		phoneLength: 8,
	},
	AE: {
		name: "United Arab Emirates",
		code: "AE",
		dialCode: "+971",
		flag: "🇦🇪",
		phoneLength: 9,
	},
	SA: {
		name: "Saudi Arabia",
		code: "SA",
		dialCode: "+966",
		flag: "🇸🇦",
		phoneLength: 9,
	},
	ZA: {
		name: "South Africa",
		code: "ZA",
		dialCode: "+27",
		flag: "🇿🇦",
		phoneLength: 9,
	},
	NZ: {
		name: "New Zealand",
		code: "NZ",
		dialCode: "+64",
		flag: "🇳🇿",
		phoneLength: [8, 9],
	},
	IE: {
		name: "Ireland",
		code: "IE",
		dialCode: "+353",
		flag: "🇮🇪",
		phoneLength: [9, 10],
	},
	PH: {
		name: "Philippines",
		code: "PH",
		dialCode: "+63",
		flag: "🇵🇭",
		phoneLength: 10,
	},
	ID: {
		name: "Indonesia",
		code: "ID",
		dialCode: "+62",
		flag: "🇮🇩",
		phoneLength: [9, 12],
	},
	MY: {
		name: "Malaysia",
		code: "MY",
		dialCode: "+60",
		flag: "🇲🇾",
		phoneLength: [9, 10],
	},
	TH: {
		name: "Thailand",
		code: "TH",
		dialCode: "+66",
		flag: "🇹🇭",
		phoneLength: 9,
	},
	VN: {
		name: "Vietnam",
		code: "VN",
		dialCode: "+84",
		flag: "🇻🇳",
		phoneLength: [9, 10],
	},
	PK: {
		name: "Pakistan",
		code: "PK",
		dialCode: "+92",
		flag: "🇵🇰",
		phoneLength: 10,
	},
	BD: {
		name: "Bangladesh",
		code: "BD",
		dialCode: "+880",
		flag: "🇧🇩",
		phoneLength: 10,
	},
	NG: {
		name: "Nigeria",
		code: "NG",
		dialCode: "+234",
		flag: "🇳🇬",
		phoneLength: 10,
	},
	EG: {
		name: "Egypt",
		code: "EG",
		dialCode: "+20",
		flag: "🇪🇬",
		phoneLength: 10,
	},
	PL: {
		name: "Poland",
		code: "PL",
		dialCode: "+48",
		flag: "🇵🇱",
		phoneLength: 9,
	},
	TR: {
		name: "Turkey",
		code: "TR",
		dialCode: "+90",
		flag: "🇹🇷",
		phoneLength: 10,
	},
	AR: {
		name: "Argentina",
		code: "AR",
		dialCode: "+54",
		flag: "🇦🇷",
		phoneLength: [10, 11],
	},
	CO: {
		name: "Colombia",
		code: "CO",
		dialCode: "+57",
		flag: "🇨🇴",
		phoneLength: 10,
	},
	CL: {
		name: "Chile",
		code: "CL",
		dialCode: "+56",
		flag: "🇨🇱",
		phoneLength: 9,
	},
	PE: {
		name: "Peru",
		code: "PE",
		dialCode: "+51",
		flag: "🇵🇪",
		phoneLength: 9,
	},
	AT: {
		name: "Austria",
		code: "AT",
		dialCode: "+43",
		flag: "🇦🇹",
		phoneLength: [10, 11],
	},
	BE: {
		name: "Belgium",
		code: "BE",
		dialCode: "+32",
		flag: "🇧🇪",
		phoneLength: 9,
	},
	PT: {
		name: "Portugal",
		code: "PT",
		dialCode: "+351",
		flag: "🇵🇹",
		phoneLength: 9,
	},
	NO: {
		name: "Norway",
		code: "NO",
		dialCode: "+47",
		flag: "🇳🇴",
		phoneLength: 8,
	},
	DK: {
		name: "Denmark",
		code: "DK",
		dialCode: "+45",
		flag: "🇩🇰",
		phoneLength: 8,
	},
	FI: {
		name: "Finland",
		code: "FI",
		dialCode: "+358",
		flag: "🇫🇮",
		phoneLength: [9, 10],
	},
	IL: {
		name: "Israel",
		code: "IL",
		dialCode: "+972",
		flag: "🇮🇱",
		phoneLength: 9,
	},
	HK: {
		name: "Hong Kong",
		code: "HK",
		dialCode: "+852",
		flag: "🇭🇰",
		phoneLength: 8,
	},
	TW: {
		name: "Taiwan",
		code: "TW",
		dialCode: "+886",
		flag: "🇹🇼",
		phoneLength: 9,
	},
};

/**
 * Array of countries sorted alphabetically by name.
 */
export const COUNTRIES_LIST = Object.values(COUNTRIES).sort((a, b) =>
	a.name.localeCompare(b.name),
);

/**
 * Get country data by country code.
 * @param {string} code - ISO country code (e.g., "US", "IN")
 * @returns {object|undefined} - Country data or undefined if not found
 */
export const getCountryByCode = (code) => COUNTRIES[code?.toUpperCase()];

/**
 * Get country data by dial code.
 * @param {string} dialCode - Dial code including + (e.g., "+1", "+91")
 * @returns {object|undefined} - Country data or undefined if not found
 */
export const getCountryByDialCode = (dialCode) =>
	Object.values(COUNTRIES).find((country) => country.dialCode === dialCode);

/**
 * Default country (India).
 */
export const DEFAULT_COUNTRY = COUNTRIES.IN;
