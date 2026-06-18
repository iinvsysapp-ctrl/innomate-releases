import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { apiService, elementProps } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";

// ── Static country-timezone data ──────────────────────────────────────────────
const COUNTRY_ZONES = [
 { code: "AF", name: "Afghanistan", timezone: "Asia/Kabul", utcOffset: "+4:30" },
 { code: "AL", name: "Albania", timezone: "Europe/Tirane", utcOffset: "+1:00" },
 { code: "DZ", name: "Algeria", timezone: "Africa/Algiers", utcOffset: "+1:00" },
 { code: "AD", name: "Andorra", timezone: "Europe/Andorra", utcOffset: "+1:00" },
 { code: "AO", name: "Angola", timezone: "Africa/Luanda", utcOffset: "+1:00" },
 { code: "AG", name: "Antigua and Barbuda", timezone: "America/Antigua", utcOffset: "-4:00" },
 {
  code: "AR",
  name: "Argentina",
  timezone: "America/Argentina/Buenos_Aires",
  utcOffset: "-3:00",
 },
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
 {
  code: "BA",
  name: "Bosnia and Herzegovina",
  timezone: "Europe/Sarajevo",
  utcOffset: "+1:00",
 },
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
 {
  code: "CF",
  name: "Central African Republic",
  timezone: "Africa/Bangui",
  utcOffset: "+1:00",
 },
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
 {
  code: "DO",
  name: "Dominican Republic",
  timezone: "America/Santo_Domingo",
  utcOffset: "-4:00",
 },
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
 {
  code: "PG",
  name: "Papua New Guinea",
  timezone: "Pacific/Port_Moresby",
  utcOffset: "+10:00",
 },
 { code: "PY", name: "Paraguay", timezone: "America/Asuncion", utcOffset: "-4:00" },
 { code: "PE", name: "Peru", timezone: "America/Lima", utcOffset: "-5:00" },
 { code: "PH", name: "Philippines", timezone: "Asia/Manila", utcOffset: "+8:00" },
 { code: "PL", name: "Poland", timezone: "Europe/Warsaw", utcOffset: "+1:00" },
 { code: "PT", name: "Portugal", timezone: "Europe/Lisbon", utcOffset: "+0:00" },
 { code: "QA", name: "Qatar", timezone: "Asia/Qatar", utcOffset: "+3:00" },
 { code: "RO", name: "Romania", timezone: "Europe/Bucharest", utcOffset: "+2:00" },
 { code: "RU", name: "Russia", timezone: "Europe/Moscow", utcOffset: "+3:00" },
 { code: "RW", name: "Rwanda", timezone: "Africa/Kigali", utcOffset: "+2:00" },
 {
  code: "KN",
  name: "Saint Kitts and Nevis",
  timezone: "America/St_Kitts",
  utcOffset: "-4:00",
 },
 { code: "LC", name: "Saint Lucia", timezone: "America/St_Lucia", utcOffset: "-4:00" },
 {
  code: "VC",
  name: "Saint Vincent and the Grenadines",
  timezone: "America/St_Vincent",
  utcOffset: "-4:00",
 },
 { code: "WS", name: "Samoa", timezone: "Pacific/Apia", utcOffset: "+13:00" },
 { code: "SM", name: "San Marino", timezone: "Europe/San_Marino", utcOffset: "+1:00" },
 {
  code: "ST",
  name: "Sao Tome and Principe",
  timezone: "Africa/Sao_Tome",
  utcOffset: "+0:00",
 },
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
 {
  code: "TT",
  name: "Trinidad and Tobago",
  timezone: "America/Port_of_Spain",
  utcOffset: "-4:00",
 },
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

// ── Small SVG icons ────────────────────────────────────────────────────────────

const ClockSvg = ({ size = 20, color = "currentColor" }) => (
 <svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  strokeWidth="1.8"
  strokeLinecap="round"
  strokeLinejoin="round"
 >
  <circle cx="12" cy="12" r="9" />
  <polyline points="12 7 12 12 15.5 15.5" />
 </svg>
);

const EditSvg = ({ size = 15, color = "currentColor" }) => (
 <svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  strokeWidth="2"
  strokeLinecap="round"
  strokeLinejoin="round"
 >
  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
 </svg>
);

const CheckCircleSvg = ({ size = 36, color = "#22C55E" }) => (
 <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
  <circle cx="18" cy="18" r="18" fill="#DCFCE7" />
  <circle cx="18" cy="18" r="12" stroke={color} strokeWidth="2" fill="none" />
  <path
   d="M13 18l3.5 3.5L23 14"
   stroke={color}
   strokeWidth="2.2"
   strokeLinecap="round"
   strokeLinejoin="round"
  />
 </svg>
);

const XCircleSvg = ({ size = 36, color = "#EF4444" }) => (
 <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
  <circle cx="18" cy="18" r="18" fill="#FEE2E2" />
  <circle cx="18" cy="18" r="12" stroke={color} strokeWidth="2" fill="none" />
  <path d="M14 14l8 8M22 14l-8 8" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
 </svg>
);

const ChevronSvg = ({ open = false, color = "currentColor" }) => (
 <svg
  width="16"
  height="16"
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  strokeWidth="2.2"
  strokeLinecap="round"
  style={{
   transform: open ? "rotate(180deg)" : "rotate(0deg)",
   transition: "transform 0.25s",
  }}
 >
  <polyline points="6 9 12 15 18 9" />
 </svg>
);

const GlobeSvg = ({ size = 22, color = "currentColor" }) => (
 <svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  strokeWidth="1.8"
  strokeLinecap="round"
 >
  <circle cx="12" cy="12" r="9" />
  <path d="M12 3a15.3 15.3 0 0 1 0 18M12 3a15.3 15.3 0 0 0 0 18M3 12h18" />
 </svg>
);

const SearchSvg = ({ size = 16, color = "currentColor" }) => (
 <svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  strokeWidth="2"
  strokeLinecap="round"
 >
  <circle cx="11" cy="11" r="7" />
  <line x1="17" y1="17" x2="22" y2="22" />
 </svg>
);

const WifiOffSvg = ({ size = 22, color = "#EF4444" }) => (
 <svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  strokeWidth="2"
  strokeLinecap="round"
 >
  <line x1="1" y1="1" x2="23" y2="23" />
  <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
  <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
  <path d="M10.71 5.05A16 16 0 0 1 22.56 9" />
  <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
  <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
  <circle cx="12" cy="20" r="1" fill={color} stroke="none" />
 </svg>
);

const SyncSvg = ({ size = 44, color = "currentColor" }) => (
 <svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  strokeWidth="2"
  strokeLinecap="round"
  strokeLinejoin="round"
 >
  <polyline points="1 4 1 10 7 10" />
  <polyline points="23 20 23 14 17 14" />
  <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
 </svg>
);

const ArrowLeftSvg = ({ size = 18, color = "currentColor" }) => (
 <svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  strokeWidth="2.2"
  strokeLinecap="round"
  strokeLinejoin="round"
 >
  <line x1="19" y1="12" x2="5" y2="12" />
  <polyline points="12 19 5 12 12 5" />
 </svg>
);

const WarningSvg = ({ size = 16, color = "#D97706" }) => (
 <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
  <path
   d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
   fill={color}
  />
  <line x1="12" y1="9" x2="12" y2="13" stroke="white" strokeWidth="2" strokeLinecap="round" />
  <line
   x1="12"
   y1="17"
   x2="12.01"
   y2="17"
   stroke="white"
   strokeWidth="2"
   strokeLinecap="round"
  />
 </svg>
);

const CloseSvg = ({ size = 16, color = "currentColor" }) => (
 <svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  strokeWidth="2.2"
  strokeLinecap="round"
 >
  <line x1="18" y1="6" x2="6" y2="18" />
  <line x1="6" y1="6" x2="18" y2="18" />
 </svg>
);

const GreenDotSvg = () => (
 <span className="flex-shrink-0 w-2 h-2 rounded-full bg-green-500 mt-1" />
);

// ── Helpers ───────────────────────────────────────────────────────────────────

const groupByLetter = (list) => {
 const map = {};
 list.forEach((item) => {
  const letter = item.name[0].toUpperCase();
  if (!map[letter]) map[letter] = [];
  map[letter].push(item);
 });
 return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
};

// ── Sub-components ────────────────────────────────────────────────────────────

const StatCard = ({ icon, value, label, theme }) => (
 <div
  className="flex-1 rounded-[20px] flex items-center gap-4 px-5 py-4"
  style={{ backgroundColor: theme.colors.card1, border: `1px solid ${theme.colors.divider1}` }}
 >
  {icon}
  <div>
   <p
    className="text-[26px] font-bold leading-tight"
    style={{ color: theme.colors.textPrimary }}
   >
    {value ?? "—"}
   </p>
   <p className="text-[13px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
    {label}
   </p>
  </div>
 </div>
);

const DeviceRow = ({ device, type, theme }) => {
 const isFailed = type === "failed";
 return (
  <div
   className="flex items-center justify-between px-4 py-3 border-b last:border-0"
   style={{ borderColor: theme.colors.divider1 }}
  >
   <div className="flex items-center gap-3">
    {isFailed ? <WifiOffSvg size={20} color="#EF4444" /> : <GreenDotSvg />}
    <div>
     <p className="text-[14px] font-semibold" style={{ color: theme.colors.textPrimary }}>
      {device.name ?? "Smart Device"}
     </p>
     <p className="text-[12px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
      {device.location ?? "—"}
     </p>
    </div>
   </div>
   <span
    className="text-[13px] font-semibold"
    style={{ color: isFailed ? "#EF4444" : "#16A34A" }}
   >
    {isFailed ? "Device Offline" : "Synced"}
   </span>
  </div>
 );
};

const Accordion = ({ title, count, type, devices, theme }) => {
 const [open, setOpen] = useState(false);
 const isFailed = type === "failed";

 return (
  <div
   className="rounded-[20px] overflow-hidden"
   style={{
    backgroundColor: theme.colors.card1,
    border: `1px solid ${theme.colors.divider1}`,
   }}
  >
   <button
    {...elementProps(`TimeZone_Accordion_${type}`)}
    className="w-full flex items-center justify-between px-5 py-4 cursor-pointer"
    onClick={() => setOpen((p) => !p)}
   >
    <div className="flex items-center gap-2.5">
     {isFailed ? (
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-100">
       <CloseSvg size={10} color="#EF4444" />
      </span>
     ) : (
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-green-100">
       <svg
        width="10"
        height="10"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#16A34A"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
       >
        <polyline points="20 6 9 17 4 12" />
       </svg>
      </span>
     )}
     <span className="text-[14px] font-semibold" style={{ color: theme.colors.textPrimary }}>
      {title}
     </span>
     <span
      className="text-[12px] font-bold px-2 py-0.5 rounded-full"
      style={{
       backgroundColor: isFailed ? "#FEE2E2" : "#DCFCE7",
       color: isFailed ? "#EF4444" : "#16A34A",
      }}
     >
      {count}
     </span>
    </div>
    <ChevronSvg open={open} color={theme.colors.textSecondary} />
   </button>

   <AnimatePresence initial={false}>
    {open && (
     <motion.div
      key="content"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{ overflow: "hidden" }}
     >
      <div style={{ borderTop: `1px solid ${theme.colors.divider1}` }}>
       {devices.map((device, idx) => (
        <DeviceRow key={device._id ?? idx} device={device} type={type} theme={theme} />
       ))}
      </div>

      {isFailed && devices.length > 0 && (
       <div className="px-4 py-3" style={{ borderTop: `1px solid ${theme.colors.divider1}` }}>
        <button
         {...elementProps("TimeZone_RetrySync_Button")}
         className="flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-[13px] font-semibold cursor-pointer hover:opacity-85 transition-opacity"
         style={{ backgroundColor: "#1C1A18" }}
        >
         <SyncSvg size={14} color="#fff" />
         Retry Sync For Failed Devices
        </button>
       </div>
      )}
     </motion.div>
    )}
   </AnimatePresence>
  </div>
 );
};

// ── Confirm Modal ─────────────────────────────────────────────────────────────

const ConfirmTimezoneModal = ({
 timezone,
 utcOffset,
 totalDevices,
 onConfirm,
 onCancel,
 theme,
 syncing,
}) => (
 <motion.div
  {...elementProps("TimeZone_ConfirmModal_Overlay")}
  className="fixed inset-0 z-50 flex items-center justify-center"
  style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  onClick={onCancel}
 >
  <motion.div
   className="relative rounded-[28px] w-[480px] max-w-[92vw] p-8 shadow-2xl flex flex-col gap-5"
   style={{ backgroundColor: theme.colors.card1 }}
   initial={{ scale: 0.88, opacity: 0, y: 16 }}
   animate={{ scale: 1, opacity: 1, y: 0 }}
   exit={{ scale: 0.88, opacity: 0, y: 16 }}
   transition={{ type: "spring", stiffness: 340, damping: 26 }}
   onClick={(e) => e.stopPropagation()}
  >
   {/* Close */}
   <button
    {...elementProps("TimeZone_ConfirmModal_Close")}
    className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-full cursor-pointer hover:opacity-70 transition-opacity"
    style={{ backgroundColor: theme.colors.card2 }}
    onClick={onCancel}
   >
    <CloseSvg size={14} color={theme.colors.textSecondary} />
   </button>

   {/* Header */}
   <div className="flex items-start gap-4">
    <div
     className="flex items-center justify-center w-11 h-11 rounded-full flex-shrink-0"
     style={{ backgroundColor: "rgba(174,142,100,0.12)" }}
    >
     <ClockSvg size={20} color={theme.colors.primaryBrand} />
    </div>
    <div>
     <h3 className="text-[18px] font-bold" style={{ color: theme.colors.textPrimary }}>
      Confirm Timezone Change
     </h3>
     <p className="text-[13px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
      This action affects all connected devices
     </p>
    </div>
   </div>

   {/* New timezone box */}
   <div
    className="rounded-[14px] px-4 pt-2 pb-3"
    style={{ backgroundColor: theme.colors.card2 }}
   >
    <p
     className="text-[10px] font-bold tracking-widest mb-1.5"
     style={{ color: theme.colors.primaryBrand }}
    >
     NEW TIMEZONE
    </p>
    <div className="flex items-center gap-2 flex-wrap">
     <p className="text-[18px] font-semibold" style={{ color: theme.colors.textPrimary }}>
      {timezone}
     </p>
     {utcOffset && (
      <span
       className="text-[12px] font-bold px-2.5 py-0.5 rounded-full"
       style={{ backgroundColor: "rgba(174,142,100,0.15)", color: theme.colors.primaryBrand }}
      >
       UTC{utcOffset}
      </span>
     )}
    </div>
   </div>

   {/* Warning */}
   <div
    className="flex items-start gap-3 rounded-[14px] px-4 py-3"
    style={{ backgroundColor: "#FFFBEB", border: "1px solid #FDE68A" }}
   >
    <div className="flex-shrink-0 mt-0.5">
     <WarningSvg size={15} color="#D97706" />
    </div>
    <p className="text-[12.5px] leading-relaxed" style={{ color: "#92400E" }}>
     This will sync the new timezone to{" "}
     <span className="font-bold" style={{ color: "#78350F" }}>
      all {totalDevices} devices
     </span>
     . Devices that are offline may not sync immediately and will be flagged for retry.
    </p>
   </div>

   {/* Buttons */}
   <div className="flex gap-3 mt-1">
    <button
     {...elementProps("TimeZone_ConfirmModal_Cancel")}
     onClick={onCancel}
     className="flex-1 h-12 rounded-full text-[14px] font-medium cursor-pointer hover:opacity-70 transition-opacity border"
     style={{
      backgroundColor: "transparent",
      borderColor: theme.colors.textSecondary,
      color: theme.colors.textSecondary,
     }}
    >
     Cancel
    </button>
    <button
     {...elementProps("TimeZone_ConfirmModal_Confirm")}
     onClick={onConfirm}
     disabled={syncing}
     className="flex-1 h-12 rounded-full text-white text-[14px] font-semibold border-none cursor-pointer hover:opacity-85 transition-opacity disabled:opacity-50"
     style={{ backgroundColor: "#1C1A18" }}
    >
     {syncing ? "Applying…" : "Set & Sync Timezone"}
    </button>
   </div>
  </motion.div>
 </motion.div>
);

// ── Syncing View ──────────────────────────────────────────────────────────────

const SyncingView = ({ progress, theme }) => {
 const pct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

 return (
  <div className="flex flex-col h-full" {...elementProps("TimeZone_SyncingView")}>
   {/* Page header */}
   <div
    className="flex items-center gap-3 pb-5 mb-5"
    style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
   >
    <h2 className="text-[20px] font-bold" style={{ color: theme.colors.textPrimary }}>
     Timezone Sync
    </h2>
    <span
     className="px-2.5 py-1 rounded-full text-[12px] font-semibold"
     style={{ backgroundColor: "rgba(174,142,100,0.15)", color: theme.colors.primaryBrand }}
    >
     Syncing…
    </span>
   </div>

   {/* Card */}
   <div
    className="rounded-[24px] p-10 flex flex-col items-center gap-5"
    style={{
     backgroundColor: theme.colors.card1,
     border: `1px solid ${theme.colors.divider1}`,
    }}
   >
    {/* Spinning ring + sync icon */}
    <div className="relative w-20 h-20 flex items-center justify-center">
     <svg
      className="absolute inset-0 w-full h-full animate-spin"
      viewBox="0 0 80 80"
      fill="none"
      style={{ animationDuration: "1.4s" }}
     >
      <circle cx="40" cy="40" r="34" stroke="#E5DDD2" strokeWidth="5" />
      <path
       d="M74 40A34 34 0 0 1 40 74"
       stroke={theme.colors.primaryBrand}
       strokeWidth="5"
       strokeLinecap="round"
      />
     </svg>
     <div style={{ color: theme.colors.primaryBrand }}>
      <SyncSvg size={26} color={theme.colors.primaryBrand} />
     </div>
    </div>

    <div className="text-center">
     <h3 className="text-[17px] font-bold mb-1.5" style={{ color: theme.colors.textPrimary }}>
      Syncing Timezone
     </h3>
     <p
      className="text-[13px] leading-relaxed max-w-[320px]"
      style={{ color: theme.colors.textSecondary }}
     >
      Sending timezone configuration to all devices. This may take up to 40 seconds.
     </p>
    </div>

    {/* Progress bar */}
    <div className="w-full max-w-[320px]">
     <div
      className="h-2 rounded-full overflow-hidden"
      style={{ backgroundColor: theme.colors.card2 }}
     >
      <motion.div
       className="h-full rounded-full"
       style={{ backgroundColor: theme.colors.primaryBrand }}
       initial={{ width: "0%" }}
       animate={{ width: `${pct}%` }}
       transition={{ duration: 0.4 }}
      />
     </div>
     <p className="text-[12px] mt-2 text-center" style={{ color: theme.colors.textSecondary }}>
      Processing {progress.current} of {progress.total} devices…
     </p>
    </div>
   </div>
  </div>
 );
};

// ── Country Picker View ───────────────────────────────────────────────────────

const CountryPickerView = ({ onBack, onSelect, theme }) => {
 const [search, setSearch] = useState("");
 const searchRef = useRef(null);

 const filtered = useMemo(() => {
  if (!search.trim()) return COUNTRY_ZONES;
  const q = search.toLowerCase();
  return COUNTRY_ZONES.filter(
   (c) =>
    c.name.toLowerCase().includes(q) ||
    c.code.toLowerCase().includes(q) ||
    c.timezone.toLowerCase().includes(q) ||
    c.utcOffset.toLowerCase().includes(q),
  );
 }, [search]);

 const grouped = useMemo(() => groupByLetter(filtered), [filtered]);

 return (
  <div className="flex flex-col h-full min-h-0" {...elementProps("TimeZone_PickerView")}>
   {/* Header */}
   <div
    className="flex items-center gap-3 pb-5 mb-2 flex-shrink-0"
    style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
   >
    <button
     {...elementProps("TimeZone_Picker_Back")}
     onClick={onBack}
     className="w-8 h-8 flex items-center justify-center rounded-full cursor-pointer hover:opacity-70 transition-opacity flex-shrink-0"
     style={{ backgroundColor: theme.colors.card2 }}
    >
     <ArrowLeftSvg size={16} color={theme.colors.textPrimary} />
    </button>
    <h2 className="text-[20px] font-bold" style={{ color: theme.colors.textPrimary }}>
     Change Timezone
    </h2>
   </div>

   {/* Info card */}
   <div
    className="flex items-center gap-3 rounded-[16px] px-4 py-3 mb-4 flex-shrink-0"
    style={{
     backgroundColor: theme.colors.card1,
     border: `1px solid ${theme.colors.divider1}`,
    }}
   >
    <div
     className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
     style={{ backgroundColor: "rgba(174,142,100,0.12)" }}
    >
     <GlobeSvg size={18} color={theme.colors.primaryBrand} />
    </div>
    <div>
     <p className="text-[13.5px] font-semibold" style={{ color: theme.colors.textPrimary }}>
      Select a country to change timezone
     </p>
     <p className="text-[12px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
      Countries with multiple timezone will show a timezone list. This change will apply to all
      devices.
     </p>
    </div>
   </div>

   {/* Search */}
   <div
    className="flex items-center gap-2.5 rounded-[14px] px-4 py-2.5 mb-3 flex-shrink-0"
    style={{
     backgroundColor: theme.colors.card1,
     border: `1px solid ${theme.colors.divider1}`,
    }}
   >
    <SearchSvg size={15} color={theme.colors.textSecondary} />
    <input
     {...elementProps("TimeZone_Picker_Search")}
     ref={searchRef}
     type="text"
     placeholder="Search Countries"
     value={search}
     onChange={(e) => setSearch(e.target.value)}
     className="flex-1 bg-transparent text-[13.5px] outline-none"
     style={{ color: theme.colors.textPrimary, border: "none" }}
     autoFocus
    />
    {search && (
     <button onClick={() => setSearch("")} className="hover:opacity-70 transition-opacity">
      <CloseSvg size={12} color={theme.colors.textSecondary} />
     </button>
    )}
   </div>

   {/* Country list */}
   <div
    className="flex-1 overflow-y-auto rounded-[20px] min-h-0"
    style={{
     backgroundColor: theme.colors.card1,
     border: `1px solid ${theme.colors.divider1}`,
    }}
   >
    {grouped.length === 0 ? (
     <div className="flex flex-col items-center justify-center py-16 text-center">
      <GlobeSvg size={32} color={theme.colors.textSecondary} />
      <p className="mt-3 text-[14px]" style={{ color: theme.colors.textSecondary }}>
       No countries found
      </p>
     </div>
    ) : (
     grouped.map(([letter, countries]) => (
      <div key={letter}>
       {/* Section header */}
       <div
        className="px-4 py-1.5 text-[12px] font-bold tracking-wider"
        style={{ backgroundColor: theme.colors.card2, color: theme.colors.textSecondary }}
       >
        {letter}
       </div>
       {countries.map((country) => (
        <button
         {...elementProps("TimeZone_Picker_CountryRow")}
         key={country.code}
         onClick={() => onSelect(country)}
         className="w-full flex items-center gap-3 px-4 py-3 text-left border-b cursor-pointer hover:opacity-80 transition-opacity"
         style={{ borderColor: theme.colors.divider1, backgroundColor: "transparent" }}
        >
         {/* Country code badge */}
         <div
          className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0 text-[11px] font-bold"
          style={{
           backgroundColor: "rgba(174,142,100,0.15)",
           color: theme.colors.primaryBrand,
          }}
         >
          {country.code}
         </div>
         <div className="flex-1 min-w-0">
          <p className="text-[14px] font-semibold" style={{ color: theme.colors.textPrimary }}>
           {country.name}
          </p>
          <p className="text-[12px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
           {country.timezone}
          </p>
         </div>
         <span
          className="ml-2 flex-shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full"
          style={{
           backgroundColor: "rgba(174,142,100,0.12)",
           color: theme.colors.primaryBrand,
          }}
         >
          UTC{country.utcOffset}
         </span>
        </button>
       ))}
      </div>
     ))
    )}
   </div>
  </div>
 );
};

// ── Main View ─────────────────────────────────────────────────────────────────

const MainView = ({ status, loading, onChangeTimezone, theme }) => {
 const configured = status?.configured_timezone ?? "—";
 const syncedCount = status?.synced_count ?? 0;
 const failedCount = status?.failed_count ?? 0;
 const syncedDevices = status?.synced_devices ?? [];
 const failedDevices = status?.failed_devices ?? [];

 return (
  <div className="flex flex-col gap-4" {...elementProps("TimeZone_MainView")}>
   {/* Configured timezone bar */}
   <div
    className="flex items-center justify-between rounded-[20px] px-5 py-4"
    style={{
     backgroundColor: theme.colors.card1,
     border: `1px solid ${theme.colors.divider1}`,
    }}
   >
    <div className="flex items-center gap-3">
     <div
      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
      style={{ backgroundColor: "rgba(174,142,100,0.12)" }}
     >
      <ClockSvg size={18} color={theme.colors.primaryBrand} />
     </div>
     <div>
      <p
       className="text-[11px] font-semibold tracking-wide uppercase"
       style={{ color: theme.colors.textSecondary }}
      >
       Configured Timezone
      </p>
      <p className="text-[15px] font-bold mt-0.5" style={{ color: theme.colors.textPrimary }}>
       {loading ? "Loading…" : configured}
      </p>
     </div>
    </div>

    <button
     {...elementProps("TimeZone_ChangeTimezone_Button")}
     onClick={onChangeTimezone}
     className="flex items-center gap-2 px-4 py-2 rounded-full border text-[13px] font-semibold cursor-pointer hover:opacity-75 transition-opacity"
     style={{
      borderColor: theme.colors.primaryBrand,
      color: theme.colors.primaryBrand,
      backgroundColor: "transparent",
     }}
    >
     <EditSvg size={13} color={theme.colors.primaryBrand} />
     Change Timezone
    </button>
   </div>

   {/* Stat cards */}
   <div className="flex gap-4">
    <StatCard
     icon={<CheckCircleSvg size={40} />}
     value={loading ? "—" : syncedCount}
     label="Devices Synced"
     theme={theme}
    />
    <StatCard
     icon={<XCircleSvg size={40} />}
     value={loading ? "—" : failedCount}
     label="Devices Failed"
     theme={theme}
    />
   </div>

   {/* Accordions */}
   {!loading && (
    <>
     <Accordion
      title="Failed Devices"
      count={failedCount}
      type="failed"
      devices={failedDevices}
      theme={theme}
     />
     <Accordion
      title="Synced Devices"
      count={syncedCount}
      type="synced"
      devices={syncedDevices}
      theme={theme}
     />
    </>
   )}

   {loading && (
    <div className="flex flex-col gap-3">
     {[1, 2].map((i) => (
      <div
       key={i}
       className="h-14 rounded-[20px] animate-pulse"
       style={{ backgroundColor: theme.colors.card1 }}
      />
     ))}
    </div>
   )}
  </div>
 );
};

// ── Root Component ────────────────────────────────────────────────────────────

const TimeZoneSettings = () => {
 const { theme } = useTheme();

 // view: 'main' | 'picker' | 'syncing'
 const [view, setView] = useState("main");
 const [status, setStatus] = useState(null);
 const [loading, setLoading] = useState(true);

 // pending selection from picker
 const [pendingCountry, setPendingCountry] = useState(null);
 const [showConfirm, setShowConfirm] = useState(false);
 const [confirming, setConfirming] = useState(false);

 // syncing progress
 const [syncProgress, setSyncProgress] = useState({ current: 0, total: 0 });
 const syncIntervalRef = useRef(null);

 // ── Fetch current status ──
 const fetchStatus = useCallback(async () => {
  setLoading(true);
  try {
   const res = await apiService({
    method: "get",
    url: "settings/global-timezone-status",
    data: "",
   });
   if (res?.status >= 200 && res?.status < 300) {
    setStatus(res.data?.data ?? res.data ?? null);
   }
  } catch (_) {
   // silently fail — UI shows — for values
  } finally {
   setLoading(false);
  }
 }, []);

 useEffect(() => {
  fetchStatus();
  return () => clearInterval(syncIntervalRef.current);
 }, [fetchStatus]);

 // ── Handle picker selection ──
 const handleCountrySelect = (country) => {
  setPendingCountry(country);
  setShowConfirm(true);
 };

 // ── Handle confirm & start sync ──
 const handleConfirmSync = async () => {
  if (!pendingCountry || confirming) return;
  setConfirming(true);

  try {
   const totalDevices = (status?.synced_count ?? 0) + (status?.failed_count ?? 0);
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
  } catch (_) {
   // error is handled by global toast from apiService interceptor
  } finally {
   setConfirming(false);
  }
 };

 // ── Simulate progress (replace with real polling when API ready) ──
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

 // ── Cleanup ──
 useEffect(() => () => clearInterval(syncIntervalRef.current), []);

 // ── Page header ──
 const pageTitle =
  view === "syncing" ? null : (
   <div
    className="flex items-center gap-3 pb-5 mb-1 flex-shrink-0"
    style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
   >
    {view === "picker" ? null : (
     <h2 className="text-[22px] font-bold" style={{ color: theme.colors.textPrimary }}>
      Time Zone
     </h2>
    )}
   </div>
  );

 return (
  <div
   {...elementProps("TimeZoneSettings_Container")}
   className="flex flex-col h-full min-h-0 pt-4 pr-2"
   style={{ fontSize: FONT.BASE }}
  >
   {/* Confirm modal */}
   <AnimatePresence>
    {showConfirm && pendingCountry && (
     <ConfirmTimezoneModal
      timezone={pendingCountry.timezone}
      utcOffset={pendingCountry.utcOffset}
      totalDevices={(status?.synced_count ?? 0) + (status?.failed_count ?? 0)}
      onConfirm={handleConfirmSync}
      onCancel={() => {
       setShowConfirm(false);
       setPendingCountry(null);
      }}
      theme={theme}
      syncing={confirming}
     />
    )}
   </AnimatePresence>

   {/* Views */}
   <AnimatePresence mode="wait">
    {view === "syncing" && (
     <motion.div
      key="syncing"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.22 }}
      className="flex-1 min-h-0"
     >
      <SyncingView progress={syncProgress} theme={theme} />
     </motion.div>
    )}

    {view === "picker" && (
     <motion.div
      key="picker"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col flex-1 min-h-0"
      style={{ height: "calc(100vh - 120px)" }}
     >
      <CountryPickerView
       onBack={() => setView("main")}
       onSelect={handleCountrySelect}
       theme={theme}
      />
     </motion.div>
    )}

    {view === "main" && (
     <motion.div
      key="main"
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22 }}
     >
      {/* Section header shown only in main view */}
      <div
       className="flex items-center gap-3 pb-5 mb-1"
       style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
      >
       <h2 className="text-[22px] font-bold" style={{ color: theme.colors.textPrimary }}>
        Time Zone
       </h2>
      </div>
      <div className="pt-4">
       <MainView
        status={status}
        loading={loading}
        onChangeTimezone={() => setView("picker")}
        theme={theme}
       />
      </div>
     </motion.div>
    )}
   </AnimatePresence>
  </div>
 );
};

export default TimeZoneSettings;
