import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import {
	View,
	Text,
	StyleSheet,
	SafeAreaView,
	ScrollView,
	TouchableOpacity,
	TextInput,
	FlatList,
	Modal,
	Animated,
	Easing,
	Platform,
	SectionList,
	ActivityIndicator,
} from "react-native";
import { useSelector } from "react-redux";
import Svg, { Circle, Path, Polyline, Line, Rect, G } from "react-native-svg";
import { apiService, elementProps } from "@packages/shared";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, FONT_FAMILY_BOLD } from "../config/theme";
import { TAB_BAR_HEIGHT } from "../Application_Configuration_Modules/common_constants";
import BackIcon_Component from "../UserControl_Management/components/back_icon";
import { useTheme } from "@innomate/theme";

// ── Brand colours ─────────────────────────────────────────────────────────────
const PRIMARY = "#CBAF87";
const PRIMARY_DARK = "#AE8E64";
const ERROR_RED = "#EF4444";
const SUCCESS_GREEN = "#22C55E";
const DARK_BTN = "#1C1A18";
const WARN_BG = "#FFFBEB";
const WARN_BORDER = "#FDE68A";
const WARN_TEXT = "#92400E";
const WARN_ICON = "#D97706";

// ── All world timezones (static) ──────────────────────────────────────────────
const COUNTRY_ZONES = [
	{ code: "AF", name: "Afghanistan", timezone: "Asia/Kabul", utcOffset: "+4:30" },
	{ code: "AL", name: "Albania", timezone: "Europe/Tirane", utcOffset: "+1:00" },
	{ code: "DZ", name: "Algeria", timezone: "Africa/Algiers", utcOffset: "+1:00" },
	{ code: "AD", name: "Andorra", timezone: "Europe/Andorra", utcOffset: "+1:00" },
	{ code: "AO", name: "Angola", timezone: "Africa/Luanda", utcOffset: "+1:00" },
	{ code: "AG", name: "Antigua and Barbuda", timezone: "America/Antigua", utcOffset: "-4:00" },
	{ code: "AR", name: "Argentina", timezone: "America/Argentina/Buenos_Aires", utcOffset: "-3:00" },
	{ code: "AM", name: "Armenia", timezone: "Asia/Yerevan", utcOffset: "+4:00" },
	{ code: "AU", name: "Australia", timezone: "Australia/Sydney", utcOffset: "+10:00" },
	{ code: "AT", name: "Austria", timezone: "Europe/Vienna", utcOffset: "+1:00" },
	{ code: "AZ", name: "Azerbaijan", timezone: "Asia/Baku", utcOffset: "+4:00" },
	{ code: "BS", name: "Bahamas", timezone: "America/Nassau", utcOffset: "-5:00" },
	{ code: "BH", name: "Bahrain", timezone: "Asia/Bahrain", utcOffset: "+3:00" },
	{ code: "BD", name: "Bangladesh", timezone: "Asia/Dhaka", utcOffset: "+6:00" },
	{ code: "BB", name: "Barbados", timezone: "America/Barbados", utcOffset: "-4:00" },
	{ code: "BY", name: "Belarus", timezone: "Europe/Minsk", utcOffset: "+3:00" },
	{ code: "BE", name: "Belgium", timezone: "Europe/Brussels", utcOffset: "+1:00" },
	{ code: "BZ", name: "Belize", timezone: "America/Belize", utcOffset: "-6:00" },
	{ code: "BJ", name: "Benin", timezone: "Africa/Porto-Novo", utcOffset: "+1:00" },
	{ code: "BT", name: "Bhutan", timezone: "Asia/Thimphu", utcOffset: "+6:00" },
	{ code: "BO", name: "Bolivia", timezone: "America/La_Paz", utcOffset: "-4:00" },
	{ code: "BA", name: "Bosnia and Herzegovina", timezone: "Europe/Sarajevo", utcOffset: "+1:00" },
	{ code: "BW", name: "Botswana", timezone: "Africa/Gaborone", utcOffset: "+2:00" },
	{ code: "BR", name: "Brazil", timezone: "America/Sao_Paulo", utcOffset: "-3:00" },
	{ code: "BN", name: "Brunei", timezone: "Asia/Brunei", utcOffset: "+8:00" },
	{ code: "BG", name: "Bulgaria", timezone: "Europe/Sofia", utcOffset: "+2:00" },
	{ code: "BF", name: "Burkina Faso", timezone: "Africa/Ouagadougou", utcOffset: "+0:00" },
	{ code: "BI", name: "Burundi", timezone: "Africa/Bujumbura", utcOffset: "+2:00" },
	{ code: "CV", name: "Cabo Verde", timezone: "Atlantic/Cape_Verde", utcOffset: "-1:00" },
	{ code: "KH", name: "Cambodia", timezone: "Asia/Phnom_Penh", utcOffset: "+7:00" },
	{ code: "CM", name: "Cameroon", timezone: "Africa/Douala", utcOffset: "+1:00" },
	{ code: "CA", name: "Canada", timezone: "America/Toronto", utcOffset: "-5:00" },
	{ code: "CF", name: "Central African Republic", timezone: "Africa/Bangui", utcOffset: "+1:00" },
	{ code: "TD", name: "Chad", timezone: "Africa/Ndjamena", utcOffset: "+1:00" },
	{ code: "CL", name: "Chile", timezone: "America/Santiago", utcOffset: "-3:00" },
	{ code: "CN", name: "China", timezone: "Asia/Shanghai", utcOffset: "+8:00" },
	{ code: "CO", name: "Colombia", timezone: "America/Bogota", utcOffset: "-5:00" },
	{ code: "KM", name: "Comoros", timezone: "Indian/Comoro", utcOffset: "+3:00" },
	{ code: "CG", name: "Congo", timezone: "Africa/Brazzaville", utcOffset: "+1:00" },
	{ code: "CR", name: "Costa Rica", timezone: "America/Costa_Rica", utcOffset: "-6:00" },
	{ code: "HR", name: "Croatia", timezone: "Europe/Zagreb", utcOffset: "+1:00" },
	{ code: "CU", name: "Cuba", timezone: "America/Havana", utcOffset: "-5:00" },
	{ code: "CY", name: "Cyprus", timezone: "Asia/Nicosia", utcOffset: "+2:00" },
	{ code: "CZ", name: "Czech Republic", timezone: "Europe/Prague", utcOffset: "+1:00" },
	{ code: "DK", name: "Denmark", timezone: "Europe/Copenhagen", utcOffset: "+1:00" },
	{ code: "DJ", name: "Djibouti", timezone: "Africa/Djibouti", utcOffset: "+3:00" },
	{ code: "DM", name: "Dominica", timezone: "America/Dominica", utcOffset: "-4:00" },
	{ code: "DO", name: "Dominican Republic", timezone: "America/Santo_Domingo", utcOffset: "-4:00" },
	{ code: "EC", name: "Ecuador", timezone: "America/Guayaquil", utcOffset: "-5:00" },
	{ code: "EG", name: "Egypt", timezone: "Africa/Cairo", utcOffset: "+2:00" },
	{ code: "SV", name: "El Salvador", timezone: "America/El_Salvador", utcOffset: "-6:00" },
	{ code: "GQ", name: "Equatorial Guinea", timezone: "Africa/Malabo", utcOffset: "+1:00" },
	{ code: "ER", name: "Eritrea", timezone: "Africa/Asmara", utcOffset: "+3:00" },
	{ code: "EE", name: "Estonia", timezone: "Europe/Tallinn", utcOffset: "+2:00" },
	{ code: "SZ", name: "Eswatini", timezone: "Africa/Mbabane", utcOffset: "+2:00" },
	{ code: "ET", name: "Ethiopia", timezone: "Africa/Addis_Ababa", utcOffset: "+3:00" },
	{ code: "FJ", name: "Fiji", timezone: "Pacific/Fiji", utcOffset: "+12:00" },
	{ code: "FI", name: "Finland", timezone: "Europe/Helsinki", utcOffset: "+2:00" },
	{ code: "FR", name: "France", timezone: "Europe/Paris", utcOffset: "+1:00" },
	{ code: "GA", name: "Gabon", timezone: "Africa/Libreville", utcOffset: "+1:00" },
	{ code: "GM", name: "Gambia", timezone: "Africa/Banjul", utcOffset: "+0:00" },
	{ code: "GE", name: "Georgia", timezone: "Asia/Tbilisi", utcOffset: "+4:00" },
	{ code: "DE", name: "Germany", timezone: "Europe/Berlin", utcOffset: "+1:00" },
	{ code: "GH", name: "Ghana", timezone: "Africa/Accra", utcOffset: "+0:00" },
	{ code: "GR", name: "Greece", timezone: "Europe/Athens", utcOffset: "+2:00" },
	{ code: "GD", name: "Grenada", timezone: "America/Grenada", utcOffset: "-4:00" },
	{ code: "GT", name: "Guatemala", timezone: "America/Guatemala", utcOffset: "-6:00" },
	{ code: "GN", name: "Guinea", timezone: "Africa/Conakry", utcOffset: "+0:00" },
	{ code: "GW", name: "Guinea-Bissau", timezone: "Africa/Bissau", utcOffset: "+0:00" },
	{ code: "GY", name: "Guyana", timezone: "America/Guyana", utcOffset: "-4:00" },
	{ code: "HT", name: "Haiti", timezone: "America/Port-au-Prince", utcOffset: "-5:00" },
	{ code: "HN", name: "Honduras", timezone: "America/Tegucigalpa", utcOffset: "-6:00" },
	{ code: "HU", name: "Hungary", timezone: "Europe/Budapest", utcOffset: "+1:00" },
	{ code: "IS", name: "Iceland", timezone: "Atlantic/Reykjavik", utcOffset: "+0:00" },
	{ code: "IN", name: "India", timezone: "Asia/Kolkata", utcOffset: "+5:30" },
	{ code: "ID", name: "Indonesia", timezone: "Asia/Jakarta", utcOffset: "+7:00" },
	{ code: "IR", name: "Iran", timezone: "Asia/Tehran", utcOffset: "+3:30" },
	{ code: "IQ", name: "Iraq", timezone: "Asia/Baghdad", utcOffset: "+3:00" },
	{ code: "IE", name: "Ireland", timezone: "Europe/Dublin", utcOffset: "+0:00" },
	{ code: "IL", name: "Israel", timezone: "Asia/Jerusalem", utcOffset: "+2:00" },
	{ code: "IT", name: "Italy", timezone: "Europe/Rome", utcOffset: "+1:00" },
	{ code: "JM", name: "Jamaica", timezone: "America/Jamaica", utcOffset: "-5:00" },
	{ code: "JP", name: "Japan", timezone: "Asia/Tokyo", utcOffset: "+9:00" },
	{ code: "JO", name: "Jordan", timezone: "Asia/Amman", utcOffset: "+3:00" },
	{ code: "KZ", name: "Kazakhstan", timezone: "Asia/Almaty", utcOffset: "+5:00" },
	{ code: "KE", name: "Kenya", timezone: "Africa/Nairobi", utcOffset: "+3:00" },
	{ code: "KI", name: "Kiribati", timezone: "Pacific/Tarawa", utcOffset: "+12:00" },
	{ code: "KW", name: "Kuwait", timezone: "Asia/Kuwait", utcOffset: "+3:00" },
	{ code: "KG", name: "Kyrgyzstan", timezone: "Asia/Bishkek", utcOffset: "+6:00" },
	{ code: "LA", name: "Laos", timezone: "Asia/Vientiane", utcOffset: "+7:00" },
	{ code: "LV", name: "Latvia", timezone: "Europe/Riga", utcOffset: "+2:00" },
	{ code: "LB", name: "Lebanon", timezone: "Asia/Beirut", utcOffset: "+2:00" },
	{ code: "LS", name: "Lesotho", timezone: "Africa/Maseru", utcOffset: "+2:00" },
	{ code: "LR", name: "Liberia", timezone: "Africa/Monrovia", utcOffset: "+0:00" },
	{ code: "LY", name: "Libya", timezone: "Africa/Tripoli", utcOffset: "+2:00" },
	{ code: "LI", name: "Liechtenstein", timezone: "Europe/Vaduz", utcOffset: "+1:00" },
	{ code: "LT", name: "Lithuania", timezone: "Europe/Vilnius", utcOffset: "+2:00" },
	{ code: "LU", name: "Luxembourg", timezone: "Europe/Luxembourg", utcOffset: "+1:00" },
	{ code: "MG", name: "Madagascar", timezone: "Indian/Antananarivo", utcOffset: "+3:00" },
	{ code: "MW", name: "Malawi", timezone: "Africa/Blantyre", utcOffset: "+2:00" },
	{ code: "MY", name: "Malaysia", timezone: "Asia/Kuala_Lumpur", utcOffset: "+8:00" },
	{ code: "MV", name: "Maldives", timezone: "Indian/Maldives", utcOffset: "+5:00" },
	{ code: "ML", name: "Mali", timezone: "Africa/Bamako", utcOffset: "+0:00" },
	{ code: "MT", name: "Malta", timezone: "Europe/Malta", utcOffset: "+1:00" },
	{ code: "MH", name: "Marshall Islands", timezone: "Pacific/Majuro", utcOffset: "+12:00" },
	{ code: "MR", name: "Mauritania", timezone: "Africa/Nouakchott", utcOffset: "+0:00" },
	{ code: "MU", name: "Mauritius", timezone: "Indian/Mauritius", utcOffset: "+4:00" },
	{ code: "MX", name: "Mexico", timezone: "America/Mexico_City", utcOffset: "-6:00" },
	{ code: "FM", name: "Micronesia", timezone: "Pacific/Pohnpei", utcOffset: "+11:00" },
	{ code: "MD", name: "Moldova", timezone: "Europe/Chisinau", utcOffset: "+2:00" },
	{ code: "MC", name: "Monaco", timezone: "Europe/Monaco", utcOffset: "+1:00" },
	{ code: "MN", name: "Mongolia", timezone: "Asia/Ulaanbaatar", utcOffset: "+8:00" },
	{ code: "ME", name: "Montenegro", timezone: "Europe/Podgorica", utcOffset: "+1:00" },
	{ code: "MA", name: "Morocco", timezone: "Africa/Casablanca", utcOffset: "+1:00" },
	{ code: "MZ", name: "Mozambique", timezone: "Africa/Maputo", utcOffset: "+2:00" },
	{ code: "MM", name: "Myanmar", timezone: "Asia/Rangoon", utcOffset: "+6:30" },
	{ code: "NA", name: "Namibia", timezone: "Africa/Windhoek", utcOffset: "+2:00" },
	{ code: "NR", name: "Nauru", timezone: "Pacific/Nauru", utcOffset: "+12:00" },
	{ code: "NP", name: "Nepal", timezone: "Asia/Kathmandu", utcOffset: "+5:45" },
	{ code: "NL", name: "Netherlands", timezone: "Europe/Amsterdam", utcOffset: "+1:00" },
	{ code: "NZ", name: "New Zealand", timezone: "Pacific/Auckland", utcOffset: "+12:00" },
	{ code: "NI", name: "Nicaragua", timezone: "America/Managua", utcOffset: "-6:00" },
	{ code: "NE", name: "Niger", timezone: "Africa/Niamey", utcOffset: "+1:00" },
	{ code: "NG", name: "Nigeria", timezone: "Africa/Lagos", utcOffset: "+1:00" },
	{ code: "NO", name: "Norway", timezone: "Europe/Oslo", utcOffset: "+1:00" },
	{ code: "OM", name: "Oman", timezone: "Asia/Muscat", utcOffset: "+4:00" },
	{ code: "PK", name: "Pakistan", timezone: "Asia/Karachi", utcOffset: "+5:00" },
	{ code: "PW", name: "Palau", timezone: "Pacific/Palau", utcOffset: "+9:00" },
	{ code: "PA", name: "Panama", timezone: "America/Panama", utcOffset: "-5:00" },
	{ code: "PG", name: "Papua New Guinea", timezone: "Pacific/Port_Moresby", utcOffset: "+10:00" },
	{ code: "PY", name: "Paraguay", timezone: "America/Asuncion", utcOffset: "-4:00" },
	{ code: "PE", name: "Peru", timezone: "America/Lima", utcOffset: "-5:00" },
	{ code: "PH", name: "Philippines", timezone: "Asia/Manila", utcOffset: "+8:00" },
	{ code: "PL", name: "Poland", timezone: "Europe/Warsaw", utcOffset: "+1:00" },
	{ code: "PT", name: "Portugal", timezone: "Europe/Lisbon", utcOffset: "+0:00" },
	{ code: "QA", name: "Qatar", timezone: "Asia/Qatar", utcOffset: "+3:00" },
	{ code: "RO", name: "Romania", timezone: "Europe/Bucharest", utcOffset: "+2:00" },
	{ code: "RU", name: "Russia", timezone: "Europe/Moscow", utcOffset: "+3:00" },
	{ code: "RW", name: "Rwanda", timezone: "Africa/Kigali", utcOffset: "+2:00" },
	{ code: "KN", name: "Saint Kitts and Nevis", timezone: "America/St_Kitts", utcOffset: "-4:00" },
	{ code: "LC", name: "Saint Lucia", timezone: "America/St_Lucia", utcOffset: "-4:00" },
	{ code: "VC", name: "Saint Vincent and the Grenadines", timezone: "America/St_Vincent", utcOffset: "-4:00" },
	{ code: "WS", name: "Samoa", timezone: "Pacific/Apia", utcOffset: "+13:00" },
	{ code: "SM", name: "San Marino", timezone: "Europe/San_Marino", utcOffset: "+1:00" },
	{ code: "ST", name: "Sao Tome and Principe", timezone: "Africa/Sao_Tome", utcOffset: "+0:00" },
	{ code: "SA", name: "Saudi Arabia", timezone: "Asia/Riyadh", utcOffset: "+3:00" },
	{ code: "SN", name: "Senegal", timezone: "Africa/Dakar", utcOffset: "+0:00" },
	{ code: "RS", name: "Serbia", timezone: "Europe/Belgrade", utcOffset: "+1:00" },
	{ code: "SC", name: "Seychelles", timezone: "Indian/Mahe", utcOffset: "+4:00" },
	{ code: "SL", name: "Sierra Leone", timezone: "Africa/Freetown", utcOffset: "+0:00" },
	{ code: "SG", name: "Singapore", timezone: "Asia/Singapore", utcOffset: "+8:00" },
	{ code: "SK", name: "Slovakia", timezone: "Europe/Bratislava", utcOffset: "+1:00" },
	{ code: "SI", name: "Slovenia", timezone: "Europe/Ljubljana", utcOffset: "+1:00" },
	{ code: "SB", name: "Solomon Islands", timezone: "Pacific/Guadalcanal", utcOffset: "+11:00" },
	{ code: "SO", name: "Somalia", timezone: "Africa/Mogadishu", utcOffset: "+3:00" },
	{ code: "ZA", name: "South Africa", timezone: "Africa/Johannesburg", utcOffset: "+2:00" },
	{ code: "SS", name: "South Sudan", timezone: "Africa/Juba", utcOffset: "+3:00" },
	{ code: "ES", name: "Spain", timezone: "Europe/Madrid", utcOffset: "+1:00" },
	{ code: "LK", name: "Sri Lanka", timezone: "Asia/Colombo", utcOffset: "+5:30" },
	{ code: "SD", name: "Sudan", timezone: "Africa/Khartoum", utcOffset: "+3:00" },
	{ code: "SR", name: "Suriname", timezone: "America/Paramaribo", utcOffset: "-3:00" },
	{ code: "SE", name: "Sweden", timezone: "Europe/Stockholm", utcOffset: "+1:00" },
	{ code: "CH", name: "Switzerland", timezone: "Europe/Zurich", utcOffset: "+1:00" },
	{ code: "SY", name: "Syria", timezone: "Asia/Damascus", utcOffset: "+3:00" },
	{ code: "TW", name: "Taiwan", timezone: "Asia/Taipei", utcOffset: "+8:00" },
	{ code: "TJ", name: "Tajikistan", timezone: "Asia/Dushanbe", utcOffset: "+5:00" },
	{ code: "TZ", name: "Tanzania", timezone: "Africa/Dar_es_Salaam", utcOffset: "+3:00" },
	{ code: "TH", name: "Thailand", timezone: "Asia/Bangkok", utcOffset: "+7:00" },
	{ code: "TL", name: "Timor-Leste", timezone: "Asia/Dili", utcOffset: "+9:00" },
	{ code: "TG", name: "Togo", timezone: "Africa/Lome", utcOffset: "+0:00" },
	{ code: "TO", name: "Tonga", timezone: "Pacific/Tongatapu", utcOffset: "+13:00" },
	{ code: "TT", name: "Trinidad and Tobago", timezone: "America/Port_of_Spain", utcOffset: "-4:00" },
	{ code: "TN", name: "Tunisia", timezone: "Africa/Tunis", utcOffset: "+1:00" },
	{ code: "TR", name: "Turkey", timezone: "Europe/Istanbul", utcOffset: "+3:00" },
	{ code: "TM", name: "Turkmenistan", timezone: "Asia/Ashgabat", utcOffset: "+5:00" },
	{ code: "TV", name: "Tuvalu", timezone: "Pacific/Funafuti", utcOffset: "+12:00" },
	{ code: "UG", name: "Uganda", timezone: "Africa/Kampala", utcOffset: "+3:00" },
	{ code: "UA", name: "Ukraine", timezone: "Europe/Kiev", utcOffset: "+2:00" },
	{ code: "AE", name: "United Arab Emirates", timezone: "Asia/Dubai", utcOffset: "+4:00" },
	{ code: "GB", name: "United Kingdom", timezone: "Europe/London", utcOffset: "+0:00" },
	{ code: "US", name: "United States", timezone: "America/New_York", utcOffset: "-5:00" },
	{ code: "UY", name: "Uruguay", timezone: "America/Montevideo", utcOffset: "-3:00" },
	{ code: "UZ", name: "Uzbekistan", timezone: "Asia/Tashkent", utcOffset: "+5:00" },
	{ code: "VU", name: "Vanuatu", timezone: "Pacific/Efate", utcOffset: "+11:00" },
	{ code: "VE", name: "Venezuela", timezone: "America/Caracas", utcOffset: "-4:00" },
	{ code: "VN", name: "Vietnam", timezone: "Asia/Ho_Chi_Minh", utcOffset: "+7:00" },
	{ code: "YE", name: "Yemen", timezone: "Asia/Aden", utcOffset: "+3:00" },
	{ code: "ZM", name: "Zambia", timezone: "Africa/Lusaka", utcOffset: "+2:00" },
	{ code: "ZW", name: "Zimbabwe", timezone: "Africa/Harare", utcOffset: "+2:00" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const groupByLetter = (list) => {
	const map = {};
	list.forEach((item) => {
		const letter = item.name[0].toUpperCase();
		if (!map[letter]) map[letter] = [];
		map[letter].push(item);
	});
	return Object.entries(map)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([letter, data]) => ({ title: letter, data }));
};

// ── SVG Icon Components ───────────────────────────────────────────────────────
const ClockIcon = ({ size = 20, color = PRIMARY }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
		<Path d="M12 7v5l3.5 3.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
	</Svg>
);

const EditIcon = ({ size = 14, color = PRIMARY }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

const GlobeIcon = ({ size = 22, color = PRIMARY }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
		<Path d="M12 3a15.3 15.3 0 0 1 0 18M12 3a15.3 15.3 0 0 0 0 18M3 12h18" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
	</Svg>
);

const SearchIcon = ({ size = 16, color = "#8E8E93" }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Circle cx="11" cy="11" r="7" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Line x1="17" y1="17" x2="22" y2="22" stroke={color} strokeWidth="2" strokeLinecap="round" />
	</Svg>
);

const ChevronIcon = ({ size = 16, color = "#797979", open = false }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
	>
		<Path d="M6 9l6 6 6-6" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
	</Svg>
);

const SyncIcon = ({ size = 24, color = PRIMARY }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Polyline points="1,4 1,10 7,10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
		<Polyline points="23,20 23,14 17,14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
		<Path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
	</Svg>
);

const CloseIcon = ({ size = 14, color = "#797979" }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
		<Line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
	</Svg>
);

const WarningIcon = ({ size = 16, color = WARN_ICON }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" fill={color} />
		<Line x1="12" y1="9" x2="12" y2="13" stroke="white" strokeWidth="2" strokeLinecap="round" />
		<Line x1="12" y1="17" x2="12.01" y2="17" stroke="white" strokeWidth="2" strokeLinecap="round" />
	</Svg>
);

const WifiOffIcon = ({ size = 20, color = ERROR_RED }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Line x1="1" y1="1" x2="23" y2="23" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Path d="M10.71 5.05A16 16 0 0 1 22.56 9" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Path d="M8.53 16.11a6 6 0 0 1 6.95 0" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Circle cx="12" cy="20" r="1" fill={color} />
	</Svg>
);

const CheckIcon = ({ size = 12, color = SUCCESS_GREEN }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path d="M20 6L9 17l-5-5" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
	</Svg>
);

// ── Accordion for failed/synced devices ──────────────────────────────────────
const DeviceAccordion = ({ title, count, type, devices, cardBg, textPrimary, textSecondary, dividerColor, onRetry }) => {
	const [open, setOpen] = useState(false);
	const isFailed = type === "failed";

	return (
		<View style={[s.card, { backgroundColor: cardBg }]}>
			<TouchableOpacity
				{...elementProps(`GlobalTZ_Accordion_${type}`)}
				style={s.accordionHeader}
				onPress={() => setOpen((v) => !v)}
				activeOpacity={0.7}
			>
				<View style={s.accordionLeft}>
					<View style={[s.accordionDot, { backgroundColor: isFailed ? "#FEE2E2" : "#DCFCE7" }]}>
						{isFailed ? (
							<CloseIcon size={10} color={ERROR_RED} />
						) : (
							<CheckIcon size={10} color={SUCCESS_GREEN} />
						)}
					</View>
					<Text style={[s.accordionTitle, { color: textPrimary }]}>{title}</Text>
					<View style={[s.countBadge, { backgroundColor: isFailed ? "#FEE2E2" : "#DCFCE7" }]}>
						<Text style={[s.countBadgeText, { color: isFailed ? ERROR_RED : SUCCESS_GREEN }]}>
							{count}
						</Text>
					</View>
				</View>
				<ChevronIcon open={open} color={textSecondary} />
			</TouchableOpacity>

			{open && (
				<View style={{ borderTopWidth: 1, borderTopColor: dividerColor }}>
					{devices.map((device, idx) => (
						<View
							key={device._id ?? idx}
							style={[
								s.deviceRow,
								{ borderBottomColor: dividerColor, borderBottomWidth: idx < devices.length - 1 ? 1 : 0 },
							]}
						>
							<View style={s.deviceLeft}>
								{isFailed ? (
									<WifiOffIcon size={20} color={ERROR_RED} />
								) : (
									<View style={s.greenDot} />
								)}
								<View style={{ marginLeft: 10 }}>
									<Text style={[s.deviceName, { color: textPrimary }]}>
										{device.name ?? "Smart Device"}
									</Text>
									{device.location ? (
										<Text style={[s.deviceLocation, { color: textSecondary }]}>
											{device.location}
										</Text>
									) : null}
								</View>
							</View>
							<Text style={[s.deviceStatus, { color: isFailed ? ERROR_RED : SUCCESS_GREEN }]}>
								{isFailed ? "Device Offline" : "Synced"}
							</Text>
						</View>
					))}
					{isFailed && devices.length > 0 && (
						<View style={[s.retryContainer, { borderTopColor: dividerColor }]}>
							<TouchableOpacity
								{...elementProps("GlobalTZ_RetrySync_Button")}
								style={s.retryBtn}
								onPress={onRetry}
								activeOpacity={0.8}
							>
								<SyncIcon size={14} color="#fff" />
								<Text style={s.retryBtnText}>Retru Sync For Failed Devices</Text>
							</TouchableOpacity>
						</View>
					)}
				</View>
			)}
		</View>
	);
};

// ── Main View ─────────────────────────────────────────────────────────────────
const MainView = ({ status, loading, onChangeTimezone, onRetry, cardBg, textPrimary, textSecondary, dividerColor }) => {
	const configured = status?.configured_timezone ?? "—";
	const syncedCount = status?.synced_count ?? 0;
	const failedCount = status?.failed_count ?? 0;
	const allSynced = failedCount === 0 && syncedCount > 0;
	const totalDevices = syncedCount + failedCount;
	const syncedDevices = status?.synced_devices ?? [];
	const failedDevices = status?.failed_devices ?? [];

	return (
		<ScrollView
			showsVerticalScrollIndicator={false}
			contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 16, paddingTop: 8 }}
		>
			{/* Configured Timezone Card */}
			<View style={[s.card, { backgroundColor: cardBg, marginBottom: 12 }]}>
				<View style={s.configuredRow}>
					<View style={s.configuredLeft}>
						<View style={s.iconCircle}>
							<ClockIcon size={20} color={PRIMARY} />
						</View>
						<View style={{ marginLeft: 12 }}>
							<Text style={[s.configuredLabel, { color: textSecondary }]}>Configured Timezone</Text>
							<Text style={[s.configuredValue, { color: textPrimary }]}>
								{loading ? "Loading…" : configured}
							</Text>
						</View>
					</View>
				</View>
				<TouchableOpacity
					{...elementProps("GlobalTZ_ChangeTimezone_Button")}
					style={s.changeTimezoneBtn}
					onPress={onChangeTimezone}
					activeOpacity={0.7}
				>
					<EditIcon size={14} color={PRIMARY} />
					<Text style={s.changeTimezoneBtnText}>Change Timezone</Text>
				</TouchableOpacity>
			</View>

			{/* Sync Status Card */}
			<View style={[s.card, { backgroundColor: cardBg, marginBottom: 16 }]}>
				<View style={s.syncStatusRow}>
					<View style={[s.iconCircle, { backgroundColor: allSynced ? "#DCFCE7" : "#FEE2E2" }]}>
						<ClockIcon size={20} color={allSynced ? SUCCESS_GREEN : ERROR_RED} />
					</View>
					<View style={{ marginLeft: 12, flex: 1 }}>
						<Text style={[s.syncStatusTitle, { color: textPrimary }]}>
							{loading ? "Loading…" : allSynced ? "All devices are synced" : `${failedCount} device(s) failed to sync`}
						</Text>
						{!loading && (
							<Text style={[s.syncStatusDesc, { color: textSecondary }]}>
								{allSynced
									? `All ${totalDevices} devices are configured to ${configured} and running in sync.`
									: `${syncedCount} of ${totalDevices} devices are configured to ${configured}.`}
							</Text>
						)}
					</View>
				</View>
			</View>

			{/* Failed Devices Accordion */}
			{!loading && (
				<>
					<View style={{ marginBottom: 8 }}>
						<DeviceAccordion
							title="Failed Devices"
							count={failedCount}
							type="failed"
							devices={failedDevices}
							cardBg={cardBg}
							textPrimary={textPrimary}
							textSecondary={textSecondary}
							dividerColor={dividerColor}
							onRetry={onRetry}
						/>
					</View>
					<View style={{ marginBottom: 8 }}>
						<DeviceAccordion
							title="Synced Devices"
							count={syncedCount}
							type="synced"
							devices={syncedDevices}
							cardBg={cardBg}
							textPrimary={textPrimary}
							textSecondary={textSecondary}
							dividerColor={dividerColor}
							onRetry={() => {}}
						/>
					</View>
				</>
			)}

			{loading && (
				<>
					<View style={[s.shimmer, { backgroundColor: cardBg, marginBottom: 8 }]} />
					<View style={[s.shimmer, { backgroundColor: cardBg }]} />
				</>
			)}
		</ScrollView>
	);
};

// ── Country Picker View ───────────────────────────────────────────────────────
const CountryPickerView = ({ onSelect, cardBg, textPrimary, textSecondary, dividerColor, bgColor }) => {
	const [search, setSearch] = useState("");

	const filtered = useMemo(() => {
		if (!search.trim()) return COUNTRY_ZONES;
		const q = search.toLowerCase();
		return COUNTRY_ZONES.filter(
			(c) =>
				c.name.toLowerCase().includes(q) ||
				c.code.toLowerCase().includes(q) ||
				c.timezone.toLowerCase().includes(q),
		);
	}, [search]);

	const sections = useMemo(() => groupByLetter(filtered), [filtered]);

	const renderSectionHeader = useCallback(({ section }) => (
		<View style={[s.sectionHeader, { backgroundColor: bgColor }]}>
			<Text style={[s.sectionHeaderText, { color: textSecondary }]}>{section.title}</Text>
		</View>
	), [bgColor, textSecondary]);

	const renderItem = useCallback(({ item, index, section }) => {
		const isLast = index === section.data.length - 1;
		return (
			<TouchableOpacity
				{...elementProps("GlobalTZ_CountryRow")}
				style={[
					s.countryRow,
					{ borderBottomColor: dividerColor, borderBottomWidth: isLast ? 0 : 1, backgroundColor: cardBg },
				]}
				onPress={() => onSelect(item)}
				activeOpacity={0.7}
			>
				<View style={s.countryCodeBadge}>
					<Text style={s.countryCodeText}>{item.code}</Text>
				</View>
				<View style={{ flex: 1, marginLeft: 12 }}>
					<Text style={[s.countryName, { color: textPrimary }]}>{item.name}</Text>
					<Text style={[s.countryTimezone, { color: textSecondary }]}>{item.timezone}</Text>
				</View>
			</TouchableOpacity>
		);
	}, [dividerColor, cardBg, textPrimary, textSecondary, onSelect]);

	return (
		<View style={{ flex: 1, paddingHorizontal: 16 }}>
			{/* Info Card */}
			<View style={[s.card, { backgroundColor: cardBg, marginBottom: 12 }]}>
				<View style={s.syncStatusRow}>
					<View style={[s.iconCircle]}>
						<GlobeIcon size={20} color={PRIMARY} />
					</View>
					<View style={{ marginLeft: 12, flex: 1 }}>
						<Text style={[s.syncStatusTitle, { color: textPrimary }]}>
							Select a country to change timezone
						</Text>
						<Text style={[s.syncStatusDesc, { color: textSecondary }]}>
							Countries with multiple timezone will show a timezone list. This change will apply to all devices.
						</Text>
					</View>
				</View>
			</View>

			{/* Search Bar */}
			<View style={[s.searchBar, { backgroundColor: cardBg }]}>
				<SearchIcon size={16} color={textSecondary} />
				<TextInput
					{...elementProps("GlobalTZ_SearchInput")}
					style={[s.searchInput, { color: textPrimary }]}
					placeholder="Search Countries"
					placeholderTextColor={textSecondary}
					value={search}
					onChangeText={setSearch}
					autoCorrect={false}
					autoCapitalize="none"
					returnKeyType="search"
				/>
				{!!search && (
					<TouchableOpacity onPress={() => setSearch("")} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
						<CloseIcon size={12} color={textSecondary} />
					</TouchableOpacity>
				)}
			</View>

			{/* Country List */}
			<SectionList
				sections={sections}
				keyExtractor={(item) => item.code}
				renderItem={renderItem}
				renderSectionHeader={renderSectionHeader}
				showsVerticalScrollIndicator={false}
				keyboardShouldPersistTaps="handled"
				keyboardDismissMode="on-drag"
				stickySectionHeadersEnabled
				ListEmptyComponent={() => (
					<View style={s.emptyContainer}>
						<GlobeIcon size={32} color={textSecondary} />
						<Text style={[s.emptyText, { color: textSecondary }]}>No countries found</Text>
					</View>
				)}
				contentContainerStyle={{ paddingBottom: 20 }}
				style={{ borderRadius: 14, overflow: "hidden" }}
			/>
		</View>
	);
};

// ── Syncing View ──────────────────────────────────────────────────────────────
const SyncingView = ({ progress, cardBg, textPrimary, textSecondary }) => {
	const spinAnim = useRef(new Animated.Value(0)).current;
	const progressAnim = useRef(new Animated.Value(0)).current;
	const pct = progress.total > 0 ? progress.current / progress.total : 0;

	useEffect(() => {
		Animated.loop(
			Animated.timing(spinAnim, {
				toValue: 1,
				duration: 1400,
				easing: Easing.linear,
				useNativeDriver: true,
			}),
		).start();
	}, []);

	useEffect(() => {
		Animated.timing(progressAnim, {
			toValue: pct,
			duration: 400,
			useNativeDriver: false,
		}).start();
	}, [pct]);

	const rotate = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
	const barWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

	return (
		<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 24 }}>
			<View style={[s.card, { backgroundColor: cardBg, alignItems: "center", paddingVertical: 40 }]}>
				{/* Spinner */}
				<View style={s.spinnerContainer}>
					<Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
						<Svg width="80" height="80" viewBox="0 0 80 80" fill="none">
							<Circle cx="40" cy="40" r="34" stroke="#E5DDD2" strokeWidth="5" />
							<Path
								d="M74 40A34 34 0 0 1 40 74"
								stroke={PRIMARY}
								strokeWidth="5"
								strokeLinecap="round"
							/>
						</Svg>
					</Animated.View>
					<SyncIcon size={26} color={PRIMARY} />
				</View>

				<Text style={[s.syncTitle, { color: textPrimary, marginTop: 20 }]}>Syncing Timezone</Text>
				<Text style={[s.syncDesc, { color: textSecondary }]}>
					Sending timezone configuration to all devices. This may take up to 40 seconds.
				</Text>

				{/* Progress Bar */}
				<View style={s.progressBarOuter}>
					<Animated.View style={[s.progressBarInner, { width: barWidth }]} />
				</View>
				<Text style={[s.syncProcessing, { color: textSecondary }]}>
					Processing {progress.current} of {progress.total} devices…
				</Text>
			</View>
		</View>
	);
};

// ── Confirm Modal ─────────────────────────────────────────────────────────────
const ConfirmModal = ({ visible, country, totalDevices, onConfirm, onCancel, confirming, cardBg, textPrimary, textSecondary }) => (
	<Modal
		visible={visible}
		transparent
		animationType="fade"
		onRequestClose={onCancel}
		statusBarTranslucent
	>
		<View style={s.modalOverlay}>
			<TouchableOpacity style={StyleSheet.absoluteFill} onPress={onCancel} activeOpacity={1} />
			<View style={[s.modalCard, { backgroundColor: cardBg }]}>
				{/* Close Button */}
				<TouchableOpacity
					{...elementProps("GlobalTZ_ConfirmModal_Close")}
					style={[s.modalCloseBtn, { backgroundColor: "rgba(0,0,0,0.06)" }]}
					onPress={onCancel}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
				>
					<CloseIcon size={14} color={textSecondary} />
				</TouchableOpacity>

				{/* Header */}
				<View style={s.modalHeader}>
					<View style={s.iconCircle}>
						<ClockIcon size={20} color={PRIMARY} />
					</View>
					<View style={{ marginLeft: 12, flex: 1 }}>
						<Text style={[s.modalTitle, { color: textPrimary }]}>Confirm Timezone Change</Text>
						<Text style={[s.modalSubtitle, { color: textSecondary }]}>
							This action affects all connected devices
						</Text>
					</View>
				</View>

				{/* New Timezone Box */}
				<View style={[s.newTzBox, { backgroundColor: "rgba(0,0,0,0.04)" }]}>
					<Text style={s.newTzLabel}>NEW TIMEZONE</Text>
					<Text style={[s.newTzValue, { color: textPrimary }]}>{country?.timezone ?? "—"}</Text>
					{country?.utcOffset && (
						<View style={s.utcBadge}>
							<Text style={s.utcBadgeText}>UTC{country.utcOffset}</Text>
						</View>
					)}
				</View>

				{/* Warning */}
				<View style={s.warningBox}>
					<WarningIcon size={16} color={WARN_ICON} />
					<Text style={s.warningText}>
						This will sync the new timezone to{" "}
						<Text style={{ fontFamily: FONT_FAMILY_BOLD }}>all {totalDevices} devices</Text>
						. Devices that are offline may not sync immediately and will be flagged for retry.
					</Text>
				</View>

				{/* Buttons */}
				<View style={s.modalButtons}>
					<TouchableOpacity
						{...elementProps("GlobalTZ_ConfirmModal_Cancel")}
						style={[s.modalCancelBtn, { borderColor: textSecondary }]}
						onPress={onCancel}
						activeOpacity={0.7}
					>
						<Text style={[s.modalCancelText, { color: textSecondary }]}>Cancel</Text>
					</TouchableOpacity>
					<TouchableOpacity
						{...elementProps("GlobalTZ_ConfirmModal_Confirm")}
						style={[s.modalConfirmBtn, { opacity: confirming ? 0.6 : 1 }]}
						onPress={onConfirm}
						disabled={confirming}
						activeOpacity={0.8}
					>
						{confirming ? (
							<ActivityIndicator size="small" color="#fff" />
						) : (
							<Text style={s.modalConfirmText}>Set & Sync Timezone</Text>
						)}
					</TouchableOpacity>
				</View>
			</View>
		</View>
	</Modal>
);

// ── Root Screen ───────────────────────────────────────────────────────────────
const GlobalTimeZoneScreen = ({ navigation }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { theme } = useTheme();
	const { hpFromPx, wpFromPx, rfFromPx } = useResponsive();

	const cardBg = app_theme?.mode === "dark" ? "#23262A" : "#FFFFFF";
	const textPrimary = app_theme?.mode === "dark" ? "#F2F2F2" : "#323232";
	const textSecondary = "#797979";
	const dividerColor = app_theme?.mode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";

	// view: 'main' | 'picker' | 'syncing'
	const [view, setView] = useState("main");
	const [status, setStatus] = useState(null);
	const [loading, setLoading] = useState(true);
	const [pendingCountry, setPendingCountry] = useState(null);
	const [showConfirm, setShowConfirm] = useState(false);
	const [confirming, setConfirming] = useState(false);
	const [syncProgress, setSyncProgress] = useState({ current: 0, total: 0 });
	const syncIntervalRef = useRef(null);

	const totalDevices = (status?.synced_count ?? 0) + (status?.failed_count ?? 0);

	const fetchStatus = useCallback(async () => {
		setLoading(true);
		try {
			const res = await apiService({
				method: "get",
				url: "settings/global-timezone-status",
			});
			if (res?.status >= 200 && res?.status < 300) {
				setStatus(res.data?.data ?? res.data ?? null);
			}
		} catch (_) {}
		finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchStatus();
		return () => clearInterval(syncIntervalRef.current);
	}, [fetchStatus]);

	const handleCountrySelect = (country) => {
		setPendingCountry(country);
		setShowConfirm(true);
	};

	const startFakeSyncProgress = (total) => {
		let current = 0;
		clearInterval(syncIntervalRef.current);
		syncIntervalRef.current = setInterval(() => {
			current += 1;
			setSyncProgress({ current, total });
			if (current >= total) {
				clearInterval(syncIntervalRef.current);
				setTimeout(() => {
					setView("main");
					fetchStatus();
				}, 1200);
			}
		}, 1800);
	};

	const handleConfirmSync = async () => {
		if (!pendingCountry || confirming) return;
		setConfirming(true);
		try {
			const res = await apiService({
				method: "post",
				url: "settings/global-set-timezone",
				data: { timezone: pendingCountry.timezone },
			});
			if (res?.status >= 200 && res?.status < 300) {
				setShowConfirm(false);
				setSyncProgress({ current: 0, total: totalDevices || 24 });
				setView("syncing");
				startFakeSyncProgress(totalDevices || 24);
			}
		} catch (_) {}
		finally {
			setConfirming(false);
		}
	};

	const handleRetry = async () => {
		try {
			await apiService({
				method: "post",
				url: "settings/global-retry-timezone-sync",
			});
			setSyncProgress({ current: 0, total: totalDevices || 24 });
			setView("syncing");
			startFakeSyncProgress(totalDevices || 24);
		} catch (_) {}
	};

	const handleBackPress = () => {
		if (view === "picker") {
			setView("main");
		} else {
			navigation.goBack();
		}
	};

	const title = view === "syncing" ? "Timezone" : "Timezone";

	return (
		<SafeAreaView
			{...elementProps("GlobalTimeZone_Container")}
			style={[s.root, { backgroundColor: app_theme.background }]}
		>
			<BackIcon_Component
				title={title}
				navigation={navigation}
				onPress={handleBackPress}
			/>

			{view === "main" && (
				<MainView
					status={status}
					loading={loading}
					onChangeTimezone={() => setView("picker")}
					onRetry={handleRetry}
					cardBg={cardBg}
					textPrimary={textPrimary}
					textSecondary={textSecondary}
					dividerColor={dividerColor}
				/>
			)}

			{view === "picker" && (
				<CountryPickerView
					onSelect={handleCountrySelect}
					cardBg={cardBg}
					textPrimary={textPrimary}
					textSecondary={textSecondary}
					dividerColor={dividerColor}
					bgColor={app_theme.background}
				/>
			)}

			{view === "syncing" && (
				<SyncingView
					progress={syncProgress}
					cardBg={cardBg}
					textPrimary={textPrimary}
					textSecondary={textSecondary}
				/>
			)}

			<ConfirmModal
				visible={showConfirm}
				country={pendingCountry}
				totalDevices={totalDevices}
				onConfirm={handleConfirmSync}
				onCancel={() => { setShowConfirm(false); setPendingCountry(null); }}
				confirming={confirming}
				cardBg={cardBg}
				textPrimary={textPrimary}
				textSecondary={textSecondary}
			/>
		</SafeAreaView>
	);
};

export default GlobalTimeZoneScreen;

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
	root: {
		flex: 1,
	},

	// Cards
	card: {
		borderRadius: 16,
		padding: 16,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.06,
		shadowRadius: 4,
		elevation: 2,
	},

	// Configured timezone row
	configuredRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 14,
	},
	configuredLeft: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
	},
	configuredLabel: {
		fontSize: 11,
		fontFamily: FONT_FAMILY_REGULAR,
		letterSpacing: 0.3,
		marginBottom: 2,
	},
	configuredValue: {
		fontSize: 16,
		fontFamily: FONT_FAMILY_BOLD,
	},

	// Icon circle
	iconCircle: {
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: "rgba(203,175,135,0.12)",
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},

	// Change timezone button
	changeTimezoneBtn: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 6,
		paddingVertical: 10,
		paddingHorizontal: 18,
		borderRadius: 24,
		borderWidth: 1.5,
		borderColor: PRIMARY,
		alignSelf: "stretch",
	},
	changeTimezoneBtnText: {
		fontSize: 13,
		fontFamily: FONT_FAMILY_BOLD,
		color: PRIMARY,
		marginLeft: 6,
	},

	// Sync status card
	syncStatusRow: {
		flexDirection: "row",
		alignItems: "flex-start",
	},
	syncStatusTitle: {
		fontSize: 14,
		fontFamily: FONT_FAMILY_BOLD,
		marginBottom: 3,
	},
	syncStatusDesc: {
		fontSize: 12,
		fontFamily: FONT_FAMILY_REGULAR,
		lineHeight: 17,
	},

	// Accordion
	accordionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 14,
	},
	accordionLeft: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	accordionDot: {
		width: 22,
		height: 22,
		borderRadius: 11,
		alignItems: "center",
		justifyContent: "center",
	},
	accordionTitle: {
		fontSize: 14,
		fontFamily: FONT_FAMILY_BOLD,
	},
	countBadge: {
		paddingHorizontal: 8,
		paddingVertical: 2,
		borderRadius: 10,
	},
	countBadgeText: {
		fontSize: 12,
		fontFamily: FONT_FAMILY_BOLD,
	},

	// Device row
	deviceRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 12,
	},
	deviceLeft: {
		flexDirection: "row",
		alignItems: "center",
	},
	greenDot: {
		width: 8,
		height: 8,
		borderRadius: 4,
		backgroundColor: SUCCESS_GREEN,
	},
	deviceName: {
		fontSize: 14,
		fontFamily: FONT_FAMILY_BOLD,
	},
	deviceLocation: {
		fontSize: 12,
		fontFamily: FONT_FAMILY_REGULAR,
		marginTop: 1,
	},
	deviceStatus: {
		fontSize: 13,
		fontFamily: FONT_FAMILY_BOLD,
	},

	// Retry button
	retryContainer: {
		paddingHorizontal: 16,
		paddingVertical: 12,
		borderTopWidth: 1,
	},
	retryBtn: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: DARK_BTN,
		borderRadius: 24,
		paddingVertical: 12,
		paddingHorizontal: 20,
		gap: 8,
	},
	retryBtnText: {
		color: "#fff",
		fontSize: 13,
		fontFamily: FONT_FAMILY_BOLD,
		marginLeft: 8,
	},

	// Shimmer placeholder
	shimmer: {
		height: 56,
		borderRadius: 16,
		opacity: 0.4,
	},

	// Country picker
	searchBar: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 14,
		paddingHorizontal: 14,
		paddingVertical: 11,
		marginBottom: 10,
		gap: 10,
	},
	searchInput: {
		flex: 1,
		fontSize: 14,
		fontFamily: FONT_FAMILY_REGULAR,
		paddingVertical: 0,
		marginLeft: 8,
	},
	sectionHeader: {
		paddingHorizontal: 16,
		paddingVertical: 6,
	},
	sectionHeaderText: {
		fontSize: 12,
		fontFamily: FONT_FAMILY_BOLD,
		letterSpacing: 0.8,
	},
	countryRow: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 14,
		paddingVertical: 13,
	},
	countryCodeBadge: {
		width: 38,
		height: 38,
		borderRadius: 10,
		backgroundColor: "rgba(203,175,135,0.15)",
		alignItems: "center",
		justifyContent: "center",
	},
	countryCodeText: {
		fontSize: 11,
		fontFamily: FONT_FAMILY_BOLD,
		color: PRIMARY,
	},
	countryName: {
		fontSize: 14,
		fontFamily: FONT_FAMILY_BOLD,
	},
	countryTimezone: {
		fontSize: 12,
		fontFamily: FONT_FAMILY_REGULAR,
		marginTop: 1,
	},
	emptyContainer: {
		alignItems: "center",
		paddingVertical: 48,
		gap: 12,
	},
	emptyText: {
		fontSize: 14,
		fontFamily: FONT_FAMILY_REGULAR,
		marginTop: 8,
	},

	// Syncing view
	spinnerContainer: {
		width: 80,
		height: 80,
		alignItems: "center",
		justifyContent: "center",
	},
	syncTitle: {
		fontSize: 17,
		fontFamily: FONT_FAMILY_BOLD,
		textAlign: "center",
	},
	syncDesc: {
		fontSize: 13,
		fontFamily: FONT_FAMILY_REGULAR,
		textAlign: "center",
		lineHeight: 19,
		marginTop: 8,
		paddingHorizontal: 16,
	},
	progressBarOuter: {
		width: "80%",
		height: 8,
		borderRadius: 4,
		backgroundColor: "#E5DDD2",
		overflow: "hidden",
		marginTop: 20,
	},
	progressBarInner: {
		height: "100%",
		borderRadius: 4,
		backgroundColor: PRIMARY,
	},
	syncProcessing: {
		fontSize: 12,
		fontFamily: FONT_FAMILY_REGULAR,
		marginTop: 8,
		textAlign: "center",
	},

	// Confirm Modal
	modalOverlay: {
		flex: 1,
		backgroundColor: "rgba(0,0,0,0.5)",
		alignItems: "center",
		justifyContent: "center",
		padding: 20,
	},
	modalCard: {
		width: "100%",
		maxWidth: 400,
		borderRadius: 24,
		padding: 24,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.2,
		shadowRadius: 16,
		elevation: 10,
	},
	modalCloseBtn: {
		position: "absolute",
		top: 16,
		right: 16,
		width: 32,
		height: 32,
		borderRadius: 16,
		alignItems: "center",
		justifyContent: "center",
	},
	modalHeader: {
		flexDirection: "row",
		alignItems: "flex-start",
		marginBottom: 16,
	},
	modalTitle: {
		fontSize: 17,
		fontFamily: FONT_FAMILY_BOLD,
		marginBottom: 2,
	},
	modalSubtitle: {
		fontSize: 13,
		fontFamily: FONT_FAMILY_REGULAR,
	},
	newTzBox: {
		borderRadius: 14,
		paddingHorizontal: 16,
		paddingTop: 10,
		paddingBottom: 14,
		marginBottom: 12,
	},
	newTzLabel: {
		fontSize: 10,
		fontFamily: FONT_FAMILY_BOLD,
		letterSpacing: 1.2,
		color: PRIMARY,
		marginBottom: 6,
	},
	newTzValue: {
		fontSize: 18,
		fontFamily: FONT_FAMILY_BOLD,
	},
	utcBadge: {
		marginTop: 6,
		alignSelf: "flex-start",
		backgroundColor: "rgba(203,175,135,0.15)",
		paddingHorizontal: 10,
		paddingVertical: 3,
		borderRadius: 10,
	},
	utcBadgeText: {
		fontSize: 11,
		fontFamily: FONT_FAMILY_BOLD,
		color: PRIMARY,
	},
	warningBox: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: 10,
		backgroundColor: WARN_BG,
		borderWidth: 1,
		borderColor: WARN_BORDER,
		borderRadius: 14,
		padding: 12,
		marginBottom: 16,
	},
	warningText: {
		flex: 1,
		fontSize: 12.5,
		fontFamily: FONT_FAMILY_REGULAR,
		color: WARN_TEXT,
		lineHeight: 18,
		marginLeft: 8,
	},
	modalButtons: {
		flexDirection: "row",
		gap: 12,
	},
	modalCancelBtn: {
		flex: 1,
		height: 48,
		borderRadius: 24,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},
	modalCancelText: {
		fontSize: 14,
		fontFamily: FONT_FAMILY_BOLD,
	},
	modalConfirmBtn: {
		flex: 1,
		height: 48,
		borderRadius: 24,
		backgroundColor: DARK_BTN,
		alignItems: "center",
		justifyContent: "center",
	},
	modalConfirmText: {
		fontSize: 14,
		fontFamily: FONT_FAMILY_BOLD,
		color: "#fff",
	},
});
