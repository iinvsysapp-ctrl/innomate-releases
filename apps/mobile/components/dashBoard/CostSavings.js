// components/dashBoard/CostSavings.jsx
// ─── Full feature-parity port of the web version ─────────────────────────────

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	ScrollView,
	TextInput,
	Modal,
	ActivityIndicator,
	Pressable,
	Platform,
	KeyboardAvoidingView,
	Dimensions,
	Animated,
	TouchableWithoutFeedback,
} from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import {
	ArrowIcon,
	SettingsIcon,
	useTheme,
	elementProps,
	useHierarchy,
	getEnergyCost,
	CostSavingsIllustrationIcon,
} from "@packages/shared";
import { useNavigation } from "@react-navigation/native";
import PrimarySkeletonCard from "./PrimarySkeletonCard";
import SectionLabel from "../hierarchyScreen/SectionLabel";
import Svg, {
	Ellipse,
	Circle,
	Path,
	Polyline,
	Polygon,
	Rect,
	Line,
	Text as SvgText,
} from "react-native-svg";
import { useSelector } from "react-redux";
import { useCostConfig } from "@packages/shared/src/dashboard/src/hooks/useCostConfig";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// ─── Month name → number map ──────────────────────────────────────────────────
const MONTH_TO_NUM = {
	January: 1,
	February: 2,
	March: 3,
	April: 4,
	May: 5,
	June: 6,
	July: 7,
	August: 8,
	September: 9,
	October: 10,
	November: 11,
	December: 12,
};

const buildConfiguredKeys = (configs) => {
	if (!Array.isArray(configs)) return new Set();
	return new Set(configs.map((c) => `${c.year}-${c.month}`));
};

const CURRENCY_SYMBOL = { INR: "₹", USD: "$", EUR: "€", AED: "د.إ" };
const sym = (c) => CURRENCY_SYMBOL[c] ?? c;

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const CoinIcon = ({ size = 40 }) => (
	<Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
		<Ellipse cx="16" cy="24" rx="10" ry="4" fill="rgba(201,163,95,0.18)" />
		<Ellipse cx="16" cy="20" rx="10" ry="4" fill="rgba(201,163,95,0.28)" />
		<Ellipse cx="16" cy="16" rx="10" ry="4" fill="rgba(201,163,95,0.4)" />
		<Ellipse cx="16" cy="12" rx="10" ry="4" fill="rgba(201,163,95,0.55)" />
		<Ellipse cx="16" cy="8" rx="10" ry="4" fill="rgba(201,163,95,0.75)" />
		<Ellipse cx="16" cy="8" rx="10" ry="4" stroke="rgba(201,163,95,0.9)" strokeWidth="1" />
		<SvgText x="16" y="11" textAnchor="middle" fontSize="5" fill="#92620a" fontWeight="700">
			₹
		</SvgText>
	</Svg>
);

const NoDataIcon = ({ isDark }) => (
	<Svg width={32} height={32} viewBox="0 0 32 32" fill="none">
		<Circle
			cx="16"
			cy="16"
			r="12"
			stroke={isDark ? "rgba(255,255,255,0.18)" : "rgba(146,98,10,0.25)"}
			strokeWidth="1.5"
			strokeDasharray="4 3"
		/>
		<Path
			d="M12 16h8M16 12v8"
			stroke={isDark ? "rgba(255,255,255,0.22)" : "rgba(146,98,10,0.35)"}
			strokeWidth="1.5"
			strokeLinecap="round"
		/>
	</Svg>
);

const BoltIcon = ({ size = 14, color }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Polygon
			points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

const CalendarIcon = ({ size = 10, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
		<Line x1="16" y1="2" x2="16" y2="6" />
		<Line x1="8" y1="2" x2="8" y2="6" />
		<Line x1="3" y1="10" x2="21" y2="10" />
	</Svg>
);

const CheckIcon = ({ size = 10, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Polyline points="20 6 9 17 4 12" />
	</Svg>
);

const PlusIcon = ({ size = 13, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
	>
		<Line x1="12" y1="5" x2="12" y2="19" />
		<Line x1="5" y1="12" x2="19" y2="12" />
	</Svg>
);

const TrashIcon = ({ size = 12, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Polyline points="3 6 5 6 21 6" />
		<Path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
	</Svg>
);

const ChevronDownIcon = ({ size = 12, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Polyline points="6 9 12 15 18 9" />
	</Svg>
);

const ChevronUpIcon = ({ size = 12, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Polyline points="18 15 12 9 6 15" />
	</Svg>
);

const ChevronRightIcon = ({ size = 13, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Polyline points="9 18 15 12 9 6" />
	</Svg>
);

const ChevronLeftIcon = ({ size = 13, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Polyline points="15 18 9 12 15 6" />
	</Svg>
);

const XIcon = ({ size = 13, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
	>
		<Line x1="18" y1="6" x2="6" y2="18" />
		<Line x1="6" y1="6" x2="18" y2="18" />
	</Svg>
);

const EditIcon = ({ size = 11, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
		<Path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
	</Svg>
);

const AlertCircleIcon = ({ size = 13, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
	>
		<Circle cx="12" cy="12" r="10" />
		<Line x1="12" y1="8" x2="12" y2="12" />
		<Line x1="12" y1="16" x2="12.01" y2="16" />
	</Svg>
);

const RefreshIcon = ({ size = 12, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Polyline points="23 4 23 10 17 10" />
		<Polyline points="1 20 1 14 7 14" />
		<Path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
	</Svg>
);

const HomeIcon = ({ size = 14, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
		<Polyline points="9 22 9 12 15 12 15 22" />
	</Svg>
);

const GridIcon = ({ size = 16, color }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Rect x="3" y="3" width="7" height="7" />
		<Rect x="14" y="3" width="7" height="7" />
		<Rect x="3" y="14" width="7" height="7" />
		<Rect x="14" y="14" width="7" height="7" />
	</Svg>
);

// ─── Savings Row — matches web SavingsRow.jsx exactly ────────────────────────
const getSavingsTokens = (state, isDark) => {
	if (state === "first")
		return {
			bg: isDark ? "rgba(201,163,95,0.08)" : "rgba(201,163,95,0.06)",
			border: isDark ? "rgba(201,163,95,0.22)" : "rgba(201,163,95,0.2)",
			month: isDark ? "#E2C27D" : "#92620A",
			amount: isDark ? "rgba(255,255,255,0.88)" : "#1C1208",
			kwh: isDark ? "rgba(226,194,125,0.55)" : "rgba(146,98,10,0.55)",
			pillBg: isDark ? "rgba(201,163,95,0.15)" : "rgba(201,163,95,0.12)",
			pillFg: isDark ? "#E2C27D" : "#92620A",
			sub: isDark ? "rgba(255,255,255,0.28)" : "rgba(146,98,10,0.45)",
		};
	if (state === "up")
		return {
			bg: isDark ? "rgba(16,185,129,0.08)" : "#F0FDF4",
			border: isDark ? "rgba(16,185,129,0.22)" : "#BBF7D0",
			month: isDark ? "#6ee7b7" : "#047857",
			amount: isDark ? "rgba(255,255,255,0.88)" : "#064e3b",
			kwh: isDark ? "rgba(110,231,183,0.6)" : "rgba(16,185,129,0.55)",
			pillBg: isDark ? "rgba(16,185,129,0.15)" : "rgba(16,185,129,0.1)",
			pillFg: isDark ? "#6ee7b7" : "#047857",
			sub: isDark ? "rgba(255,255,255,0.3)" : "rgba(16,185,129,0.5)",
		};
	return {
		bg: isDark ? "rgba(239,68,68,0.08)" : "#FFF5F5",
		border: isDark ? "rgba(239,68,68,0.22)" : "#FECACA",
		month: isDark ? "#fca5a5" : "#991b1b",
		amount: isDark ? "rgba(255,255,255,0.88)" : "#450a0a",
		kwh: isDark ? "rgba(252,165,165,0.6)" : "rgba(239,68,68,0.5)",
		pillBg: isDark ? "rgba(239,68,68,0.15)" : "rgba(239,68,68,0.08)",
		pillFg: isDark ? "#fca5a5" : "#dc2626",
		sub: isDark ? "rgba(255,255,255,0.3)" : "rgba(239,68,68,0.45)",
	};
};

// Inline TrendUp/Down for native (matching web icons visually)
const TrendUpIconRow = ({ color }) => (
	<Svg width={10} height={10} viewBox="0 0 24 24" fill="none">
		<Path
			d="M3 17L9 11L13 15L21 7"
			stroke={color}
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M15 7H21V13"
			stroke={color}
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
const TrendDownIconRow = ({ color }) => (
	<Svg width={10} height={10} viewBox="0 0 24 24" fill="none">
		<Path
			d="M3 7L9 13L13 9L21 17"
			stroke={color}
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M15 17H21V11"
			stroke={color}
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

const SavingsRow = ({ item, theme }) => {
	const isDark = theme.mode === "dark";
	const isFirst = item.isFirstMonth === true;
	const state = isFirst ? "first" : item.trendUp ? "up" : "down";
	const t = getSavingsTokens(state, isDark);

	return (
		<View style={[rowStyles.row, { backgroundColor: t.bg, borderColor: t.border }]}>
			{/* Row 1 — month label + pill */}
			<View style={rowStyles.rowTop}>
				<Text style={[rowStyles.monthLabel, { color: t.month }]}>
					{item.month} {item.year}
				</Text>
				{isFirst ? (
					<View style={[rowStyles.pill, { backgroundColor: t.pillBg }]}>
						<View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: t.pillFg }} />
						<Text style={[rowStyles.pillText, { color: t.pillFg }]}>BASELINE</Text>
					</View>
				) : (
					<View style={[rowStyles.pill, { backgroundColor: t.pillBg }]}>
						{item.trendUp ? (
							<TrendUpIconRow color={t.pillFg} />
						) : (
							<TrendDownIconRow color={t.pillFg} />
						)}
						<Text style={[rowStyles.pillText, { color: t.pillFg }]}>{item.trend}</Text>
					</View>
				)}
			</View>

			{/* Row 2 — amount + kWh + vs */}
			<View style={rowStyles.amountRow}>
				<View style={rowStyles.amountLeft}>
					<Text style={[rowStyles.amount, { color: t.amount }]}>{item.amount}</Text>
					{!!item.label && <Text style={[rowStyles.kwh, { color: t.kwh }]}>{item.label}</Text>}
				</View>
				{!isFirst && !!item.vs && (
					<Text style={[rowStyles.vsText, { color: t.sub }]}>{item.vs}</Text>
				)}
			</View>
		</View>
	);
};

const rowStyles = StyleSheet.create({
	row: {
		borderRadius: wpFromPx(12),
		borderWidth: 1,
		padding: wpFromPx(11),
		marginBottom: hpFromPx(8),
	},
	rowTop: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: hpFromPx(7),
	},
	monthLabel: {
		fontSize: rfFromPx(10),
		fontWeight: "700",
		letterSpacing: 0.8,
		textTransform: "uppercase",
	},
	pill: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(3),
		paddingHorizontal: wpFromPx(8),
		paddingVertical: hpFromPx(3),
		borderRadius: wpFromPx(99),
	},
	pillText: { fontSize: rfFromPx(9), fontWeight: "700", letterSpacing: 0.3 },
	amountRow: {
		flexDirection: "row",
		alignItems: "flex-end",
		justifyContent: "space-between",
	},
	amountLeft: { flexDirection: "row", alignItems: "baseline", gap: wpFromPx(5) },
	amount: {
		fontSize: rfFromPx(20),
		fontWeight: "900",
		letterSpacing: -0.5,
		lineHeight: rfFromPx(24),
	},
	kwh: { fontSize: rfFromPx(10), fontWeight: "500" },
	vsText: { fontSize: rfFromPx(9), fontWeight: "500" },
});

// ─── No Config State ──────────────────────────────────────────────────────────
const NoConfigState = ({ theme, isDark, onConfigure }) => (
	<View style={emptyStyles.wrap}>
		<CoinIcon size={48} />
		<View style={{ alignItems: "center", maxWidth: wpFromPx(240) }}>
			<Text style={[emptyStyles.title, { color: isDark ? "rgba(255,255,255,0.85)" : "#92620a" }]}>
				No Cost Configuration
			</Text>
			<Text
				style={[
					emptyStyles.sub,
					{ color: isDark ? "rgba(255,255,255,0.55)" : "rgba(146,98,10,0.72)" },
				]}
			>
				Set up energy cost slabs to start tracking your monthly savings automatically.
			</Text>
		</View>
		<TouchableOpacity
			{...elementProps("CostSavings_Configure_Button")}
			onPress={onConfigure}
			activeOpacity={0.85}
			style={[
				emptyStyles.btn,
				{
					borderColor: "rgba(201,163,95,0.7)",
					backgroundColor: isDark ? "rgba(201,163,95,0.16)" : "rgba(201,163,95,0.18)",
				},
			]}
		>
			<SettingsIcon color={isDark ? "rgba(255,220,130,0.95)" : "#7a500a"} height={14} />
			<Text
				style={[emptyStyles.btnText, { color: isDark ? "rgba(255,220,130,0.95)" : "#7a500a" }]}
			>
				Configure Now
			</Text>
		</TouchableOpacity>
	</View>
);

// ─── No Data State ────────────────────────────────────────────────────────────
const NoDataState = ({ isDark, onViewConfig }) => (
	<View style={emptyStyles.wrap}>
		<NoDataIcon isDark={isDark} />
		<View style={{ alignItems: "center", maxWidth: wpFromPx(210) }}>
			<Text style={[emptyStyles.title, { color: isDark ? "rgba(255,255,255,0.6)" : "#92620a" }]}>
				No Energy Data Yet
			</Text>
			<Text
				style={[
					emptyStyles.sub,
					{ color: isDark ? "rgba(255,255,255,0.35)" : "rgba(146,98,10,0.55)" },
				]}
			>
				No energy consumption recorded for any month. Data will appear here once devices start
				reporting usage.
			</Text>
		</View>
		<TouchableOpacity
			onPress={onViewConfig}
			activeOpacity={0.85}
			style={[
				emptyStyles.btn,
				{
					borderColor: "rgba(201,163,95,0.6)",
					backgroundColor: isDark ? "rgba(201,163,95,0.12)" : "rgba(201,163,95,0.15)",
				},
			]}
		>
			<SettingsIcon color={isDark ? "rgba(255,220,130,0.9)" : "#7a500a"} height={13} />
			<Text
				style={[emptyStyles.btnText, { color: isDark ? "rgba(255,220,130,0.9)" : "#7a500a" }]}
			>
				View Config
			</Text>
		</TouchableOpacity>
	</View>
);

const emptyStyles = StyleSheet.create({
	wrap: {
		alignItems: "center",
		gap: hpFromPx(12),
		paddingVertical: hpFromPx(22),
		paddingHorizontal: wpFromPx(20),
	},
	title: {
		fontSize: rfFromPx(14),
		fontWeight: "700",
		letterSpacing: -0.2,
		marginBottom: hpFromPx(4),
		textAlign: "center",
	},
	sub: { fontSize: rfFromPx(11.5), lineHeight: rfFromPx(17), textAlign: "center" },
	btn: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
		paddingHorizontal: wpFromPx(20),
		paddingVertical: hpFromPx(9),
		borderRadius: wpFromPx(999),
		borderWidth: 1.5,
		marginTop: hpFromPx(2),
	},
	btnText: { fontSize: rfFromPx(12), fontWeight: "700", letterSpacing: 0.2 },
});

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ theme, showViewMore, onViewMore }) => (
	<View style={headerStyles.header}>
		<View style={{ flex: 1 }}>
			<Text style={[headerStyles.title, { color: theme.colors.textPrimary }]}>Cost Savings</Text>
			<Text style={[headerStyles.sub, { color: theme.colors.textSecondary }]}>
				Monthly overview
			</Text>
		</View>
		{showViewMore && (
			<TouchableOpacity
				{...elementProps("CostSavings_ViewMore_Button")}
				style={headerStyles.viewMoreBtn}
				activeOpacity={0.7}
				onPress={onViewMore}
			>
				<Text style={[headerStyles.viewMoreText, { color: theme.colors.primaryBrand }]}>
					View More
				</Text>
				<ArrowIcon height={10} color={theme.colors.primaryBrand} direction="right" />
			</TouchableOpacity>
		)}
	</View>
);

const headerStyles = StyleSheet.create({
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: hpFromPx(14),
	},
	title: { fontSize: rfFromPx(20), fontWeight: "700", letterSpacing: -0.3 },
	sub: { fontSize: rfFromPx(11), marginTop: hpFromPx(2) },
	viewMoreBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
		paddingTop: hpFromPx(2),
	},
	viewMoreText: { fontSize: rfFromPx(12), fontWeight: "600" },
});

// ═══════════════════════════════════════════════════════════════════════════════
// COST CONFIG MODAL (Bottom Sheet)
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Tariff Review Step ───────────────────────────────────────────────────────
const TariffReviewStep = ({ theme, userId, onAddNew, refreshKey, onEditTariff }) => {
	const [tariffs, setTariffs] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [expandedId, setExpandedId] = useState(null);

	const fetchTariffs = useCallback(async () => {
		if (!userId) return;
		setLoading(true);
		setError(null);
		try {
			const response = await getEnergyCost(userId);
			if (response?.success === true) {
				const raw = response?.data ?? [];
				setTariffs(Array.isArray(raw) ? raw : raw ? [raw] : []);
			} else {
				setError(response?.data?.message ?? "Failed to load tariffs.");
			}
		} catch {
			setError("Could not load tariffs. Tap refresh to try again.");
		} finally {
			setLoading(false);
		}
	}, [userId]);

	useEffect(() => {
		fetchTariffs();
	}, [fetchTariffs, refreshKey]);

	return (
		<View>
			{/* Section header */}
			<View style={modalStyles.reviewHeader}>
				<Text style={[modalStyles.sectionLabel, { color: theme.colors.textSecondary }]}>
					SAVED TARIFFS
				</Text>
				<TouchableOpacity
					onPress={fetchTariffs}
					disabled={loading}
					style={[
						modalStyles.iconBtn,
						{
							borderColor: theme.colors.divider1,
							backgroundColor: theme.colors.card2,
							opacity: loading ? 0.5 : 1,
						},
					]}
				>
					<RefreshIcon size={12} color={theme.colors.textSecondary} />
				</TouchableOpacity>
			</View>

			{/* Loading */}
			{loading && (
				<View style={{ gap: hpFromPx(8), marginBottom: hpFromPx(14) }}>
					{[1, 2].map((i) => (
						<View key={i} style={[modalStyles.skeleton, { backgroundColor: theme.colors.card2 }]} />
					))}
				</View>
			)}

			{/* Error */}
			{!loading && error && (
				<View style={[modalStyles.errorBox]}>
					<AlertCircleIcon size={13} color="#D92D20" />
					<Text style={modalStyles.errorText}>{error}</Text>
				</View>
			)}

			{/* Empty */}
			{!loading && !error && tariffs.length === 0 && (
				<View style={[modalStyles.emptyTariff, { backgroundColor: theme.colors.card2 }]}>
					<View style={[modalStyles.emptyIconWrap, { backgroundColor: "rgba(201,146,42,0.1)" }]}>
						<BoltIcon size={18} color={theme.colors.primaryBrand} />
					</View>
					<Text style={[modalStyles.emptyTariffTitle, { color: theme.colors.textPrimary }]}>
						No tariffs yet
					</Text>
					<Text style={[modalStyles.emptyTariffSub, { color: theme.colors.textSecondary }]}>
						Add your first electricity tariff below to start tracking energy costs.
					</Text>
				</View>
			)}

			{/* Tariff cards */}
			{!loading && !error && tariffs.length > 0 && (
				<View style={{ gap: hpFromPx(8), marginBottom: hpFromPx(14) }}>
					{tariffs.map((item) => {
						const isExpanded = expandedId === item._id;
						const { currency, slabs = [], createdAt, updatedAt } = item;
						const dateStr = (() => {
							const d = new Date(updatedAt ?? createdAt);
							return isNaN(d.getTime())
								? "—"
								: d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
						})();
						return (
							<View
								key={item._id}
								style={[
									modalStyles.tariffCard,
									{ backgroundColor: theme.colors.card2, borderColor: theme.colors.divider1 },
								]}
							>
								{/* Card header */}
								<View style={modalStyles.tariffCardHeader}>
									<View
										style={[modalStyles.tariffIconWrap, { backgroundColor: "rgba(201,146,42,0.12)" }]}
									>
										<BoltIcon size={14} color={theme.colors.primaryBrand} />
									</View>
									<View style={{ flex: 1, minWidth: 0 }}>
										<View style={modalStyles.tariffMeta}>
											<View
												style={[modalStyles.currencyPill, { backgroundColor: "rgba(201,146,42,0.1)" }]}
											>
												<Text style={[modalStyles.currencyPillText, { color: theme.colors.primaryBrand }]}>
													{sym(currency)} {currency}
												</Text>
											</View>
											<View style={{ flexDirection: "row", alignItems: "center", gap: wpFromPx(3) }}>
												<CalendarIcon size={10} color={theme.colors.textSecondary} />
												<Text style={[modalStyles.metaText, { color: theme.colors.textSecondary }]}>
													{dateStr}
												</Text>
											</View>
											<Text style={[modalStyles.metaText, { color: theme.colors.textSecondary }]}>
												{slabs.length} slab{slabs.length !== 1 ? "s" : ""}
											</Text>
										</View>
									</View>
									{/* Edit */}
									<TouchableOpacity
										onPress={() => onEditTariff?.(item)}
										style={[
											modalStyles.iconBtn,
											{
												borderColor: `${theme.colors.primaryBrand}55`,
												backgroundColor: `${theme.colors.primaryBrand}12`,
											},
										]}
									>
										<EditIcon size={11} color={theme.colors.primaryBrand} />
									</TouchableOpacity>
									{/* Expand */}
									<TouchableOpacity
										onPress={() => setExpandedId(isExpanded ? null : item._id)}
										style={[
											modalStyles.iconBtn,
											{ borderColor: theme.colors.divider1, backgroundColor: theme.colors.card1 },
										]}
									>
										{isExpanded ? (
											<ChevronUpIcon size={12} color={theme.colors.textSecondary} />
										) : (
											<ChevronDownIcon size={12} color={theme.colors.textSecondary} />
										)}
									</TouchableOpacity>
								</View>
								{/* Slab table */}
								{isExpanded && (
									<View style={[modalStyles.slabTable, { borderTopColor: theme.colors.divider1 }]}>
										<View style={modalStyles.slabTableHeader}>
											{[`From (kWh)`, `To (kWh)`, `Rate (${sym(currency)}/kWh)`].map((h) => (
												<Text
													key={h}
													style={[
														modalStyles.slabHeaderText,
														{ color: theme.colors.textSecondary, flex: 1 },
													]}
												>
													{h}
												</Text>
											))}
										</View>
										{slabs.map((s, idx) => (
											<View
												key={idx}
												style={[modalStyles.slabRow, { borderTopColor: theme.colors.divider1 }]}
											>
												<Text style={[modalStyles.slabCell, { color: theme.colors.textPrimary }]}>
													{s.from_kwh ?? 0}
												</Text>
												<Text style={[modalStyles.slabCell, { color: theme.colors.textPrimary }]}>
													{s.to_kwh === null ? "∞" : s.to_kwh}
												</Text>
												<Text
													style={[
														modalStyles.slabCell,
														{ color: theme.colors.primaryBrand, fontWeight: "600" },
													]}
												>
													{sym(currency)} {Number(s.cost_per_kwh).toFixed(2)}
												</Text>
											</View>
										))}
									</View>
								)}
							</View>
						);
					})}
				</View>
			)}

			{/* Divider */}
			<View style={modalStyles.dividerRow}>
				<View style={[modalStyles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
				<Text style={[modalStyles.dividerLabel, { color: theme.colors.textSecondary }]}>
					ADD NEW
				</Text>
				<View style={[modalStyles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
			</View>
			<Text style={[modalStyles.ctaHint, { color: theme.colors.textSecondary }]}>
				Tap{" "}
				<Text style={{ color: theme.colors.textPrimary, fontWeight: "700" }}>Set up tariff</Text>{" "}
				below to add a new electricity tariff.
			</Text>
		</View>
	);
};

// ─── Level Picker ─────────────────────────────────────────────────────────────
const LevelPicker = ({ theme, levels, selected, onSelect }) => (
	<View>
		<Text
			style={[
				modalStyles.sectionLabel,
				{ color: theme.colors.textSecondary, marginBottom: hpFromPx(10) },
			]}
		>
			WHICH LEVEL DO YOU GET BILLS FOR?
		</Text>
		<View style={modalStyles.levelGrid}>
			{levels.map((lvl, idx) => {
				const isSelected = selected?.index === idx;
				return (
					<TouchableOpacity
						key={lvl.value}
						onPress={() => onSelect({ index: idx, value: lvl.value })}
						activeOpacity={0.8}
						style={[
							modalStyles.levelCard,
							{
								borderColor: isSelected ? theme.colors.primaryBrand : theme.colors.divider1,
								borderWidth: isSelected ? 1.5 : 1,
								backgroundColor: isSelected ? "rgba(201,146,42,0.06)" : theme.colors.card1,
							},
						]}
					>
						<View style={modalStyles.levelCardTop}>
							<View
								style={[
									modalStyles.levelNum,
									{ backgroundColor: isSelected ? "rgba(201,146,42,0.16)" : theme.colors.card2 },
								]}
							>
								<Text
									style={[
										modalStyles.levelNumText,
										{ color: isSelected ? theme.colors.primaryBrand : theme.colors.textSecondary },
									]}
								>
									{idx + 1}
								</Text>
							</View>
							<Text style={[modalStyles.levelName, { color: theme.colors.textPrimary }]}>
								{lvl.value}
							</Text>
							{isSelected && (
								<View
									style={[modalStyles.checkCircle, { backgroundColor: theme.colors.primaryBrand }]}
								>
									<CheckIcon size={10} color="#fff" />
								</View>
							)}
						</View>
						<Text style={[modalStyles.levelDesc, { color: theme.colors.textSecondary }]}>
							{idx === 0 ? "Top of the hierarchy" : `Inside ${levels[idx - 1].value}`}
						</Text>
					</TouchableOpacity>
				);
			})}
		</View>
		<Text style={[modalStyles.levelHint, { color: theme.colors.textSecondary }]}>
			Each location at this level will get its own tariff. Children below inherit it
			automatically.
		</Text>
	</View>
);

// ─── Tree-style node styles (match ManageHierarchy TreeNode) ─────────────────
const treeStyles = StyleSheet.create({
	row: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 10,
		paddingVertical: 10,
		borderRadius: 36,
		marginBottom: 2,
	},
	toggleBtn: {
		width: 20,
		height: 20,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 4,
	},
	avatar: {
		width: 34,
		height: 34,
		borderRadius: 17,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 10,
	},
	avatarText: { fontSize: 11, fontWeight: "700" },
	nameBlock: { flex: 1, minWidth: 0 },
	name: { fontSize: 13, fontWeight: "600" },
	type: { fontSize: 11, marginTop: 1, textTransform: "capitalize" },
	childrenWrapper: {
		marginLeft: 20,
		borderLeftWidth: 1,
		paddingLeft: 4,
	},
	checkCircle: {
		width: 18,
		height: 18,
		borderRadius: 9,
		alignItems: "center",
		justifyContent: "center",
		marginLeft: 6,
	},
});

// ─── Hierarchy Picker ─────────────────────────────────────────────────────────
const HierarchyPickerForLevel = ({ theme, targetLevel, selected, onSelect }) => {
	const { hierarchy, getDescendantHierarchy } = useHierarchy();
	const [nodeMap, setNodeMap] = useState(new Map());
	const [childMap, setChildMap] = useState({});
	const [rootIds, setRootIds] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const nodes = (hierarchy ?? [])
			.filter((n) => n && typeof n === "object" && (n._id || n.id))
			.map((n) => ({ ...n, id: n._id ?? n.id }));
		if (!nodes.length) {
			getDescendantHierarchy(null).finally(() => setLoading(false));
			return;
		}
		setNodeMap((prev) => {
			const next = new Map(prev);
			nodes.forEach((n) => {
				const existing = next.get(n._id);
				next.set(n._id, {
					expanded: existing?.expanded ?? false,
					loading: existing?.loading ?? false,
					childrenLoaded: existing?.childrenLoaded ?? false,
					...n,
					children_count: Math.max(existing?.children_count ?? 0, n.children_count ?? 0),
					has_children: existing?.has_children || n.has_children || n.children_count > 0,
				});
			});
			return next;
		});
		const roots = nodes.filter((n) => !n.parent_id);
		setRootIds(roots.map((n) => n._id));
		setLoading(false);
	}, [hierarchy]);

	const updateNode = useCallback((id, patch) => {
		setNodeMap((prev) => {
			const next = new Map(prev);
			next.set(id, { ...prev.get(id), ...patch });
			return next;
		});
	}, []);

	const handleToggle = useCallback(
		async (id) => {
			const node = nodeMap.get(id);
			if (!node) return;
			if (node.expanded) {
				updateNode(id, { expanded: false });
				return;
			}
			const hasChildren = (node.children_count ?? 0) > 0;
			if (!hasChildren) {
				updateNode(id, { expanded: true });
				return;
			}
			updateNode(id, { expanded: true, loading: true });
			try {
				if (!node.childrenLoaded) {
					const res = await getDescendantHierarchy(id);
					const all = Array.isArray(res?.data?.data)
						? res.data.data
						: Array.isArray(res?.data)
						? res.data
						: [];
					const children = all.filter((n) => n.parent_id === id);
					setNodeMap((prev) => {
						const next = new Map(prev);
						children.forEach((n) => {
							const existing = next.get(n._id);
							next.set(n._id, {
								expanded: false,
								loading: false,
								...n,
								childrenLoaded: existing?.childrenLoaded ?? false,
								children_count: existing?.children_count ?? n.children_count ?? 0,
							});
						});
						const cur = next.get(id);
						next.set(id, {
							...cur,
							loading: false,
							childrenLoaded: true,
							expanded: true,
							children_count: children.length,
							has_children: children.length > 0,
						});
						return next;
					});
					setChildMap((prev) => ({ ...prev, [id]: children.map((c) => c._id) }));
				}
			} catch {
				updateNode(id, { expanded: false, loading: false });
			} finally {
				updateNode(id, { loading: false });
			}
		},
		[nodeMap, updateNode, getDescendantHierarchy],
	);

	const handleSelect = useCallback(
		(node) => {
			const id = node._id ?? node.id;
			const path = [];
			let cur = node;
			while (cur) {
				path.unshift(cur.name);
				cur = cur.parent_id ? nodeMap.get(cur.parent_id) : null;
			}
			onSelect({ id, name: node.name, type: node.type, path: path.join(" / ") });
		},
		[nodeMap, onSelect],
	);

	const isAllSelected = selected?.applyToAll === true;

	const handleSelectAll = () => {
		if (isAllSelected) {
			onSelect(null);
			return;
		}
		onSelect({
			id: "__ALL__",
			name: `All ${targetLevel.value}s`,
			type: targetLevel.value,
			path: `All ${targetLevel.value}s`,
			applyToAll: true,
			levelIndex: targetLevel.index,
			levelRootId: rootIds[0] ?? null,
		});
	};

	if (loading) {
		return (
			<View style={{ gap: hpFromPx(6) }}>
				{[1, 2, 3].map((i) => (
					<View
						key={i}
						style={[
							modalStyles.skeleton,
							{ backgroundColor: theme.colors.card2, height: hpFromPx(56) },
						]}
					/>
				))}
			</View>
		);
	}

	// Tree-style node renderer — mirrors the ManageHierarchy TreeNode UI
	// (arrow toggle, circular avatar with initials, name + type, children
	// nested under a left-border rail with a SectionLabel).
	const renderNode = (id, depth = 0) => {
		const node = nodeMap.get(id);
		if (!node) return null;
		const isSelected = !isAllSelected && selected?.id === id;
		const childIds = childMap[id] ?? [];
		const isExpandable = (node.children_count ?? 0) > 0 || node.has_children;
		const firstChildType = childIds.length > 0 ? nodeMap.get(childIds[0])?.type : null;

		const initials = (node.name ?? "")
			.split(" ")
			.map((w) => w[0])
			.join("")
			.slice(0, 2)
			.toUpperCase();

		const rowBg = isSelected ? theme.colors.primaryActive : "transparent";
		const avatarBg = isSelected ? theme.colors.primaryBrand : theme.colors.primaryHover;
		const avatarTextColor = isSelected ? theme.colors.textButton : theme.colors.textSecondary;
		const nameColor = isSelected ? theme.colors.primaryBrand : theme.colors.text;

		return (
			<View key={id}>
				<TouchableOpacity
					onPress={() => handleSelect(node)}
					activeOpacity={0.8}
					style={[treeStyles.row, { backgroundColor: rowBg }]}
				>
					{/* Expand toggle */}
					<TouchableOpacity
						onPress={() => isExpandable && handleToggle(id)}
						disabled={!isExpandable}
						hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
						style={[treeStyles.toggleBtn, { opacity: isExpandable ? 1 : 0 }]}
					>
						{node.loading ? (
							<ActivityIndicator size="small" color={theme.colors.primaryBrand} />
						) : (
							<ArrowIcon
								direction={node.expanded ? "down" : "right"}
								color={theme.colors.textSecondary}
								height={10}
							/>
						)}
					</TouchableOpacity>

					{/* Avatar */}
					<View style={[treeStyles.avatar, { backgroundColor: avatarBg }]}>
						<Text style={[treeStyles.avatarText, { color: avatarTextColor }]}>{initials}</Text>
					</View>

					{/* Name + type */}
					<View style={treeStyles.nameBlock}>
						<Text numberOfLines={1} style={[treeStyles.name, { color: nameColor }]}>
							{node.name}
						</Text>
						{!!node.type && (
							<Text style={[treeStyles.type, { color: theme.colors.textSecondary }]}>
								{node.type}
							</Text>
						)}
					</View>

					{/* Selected check */}
					{isSelected && (
						<View style={[treeStyles.checkCircle, { backgroundColor: theme.colors.primaryBrand }]}>
							<CheckIcon size={10} color="#fff" />
						</View>
					)}
				</TouchableOpacity>

				{/* Children */}
				{isExpandable && node.expanded && (
					<View style={[treeStyles.childrenWrapper, { borderLeftColor: theme.colors.divider1 }]}>
						{firstChildType && <SectionLabel type={firstChildType} count={childIds.length} />}
						{childIds.map((cid) => renderNode(cid, depth + 1))}
					</View>
				)}
			</View>
		);
	};

	return (
		<View>
			{/* Info banner */}
			<View
				style={[
					modalStyles.infoBanner,
					{ backgroundColor: "rgba(201,146,42,0.08)", borderColor: "rgba(201,146,42,0.2)" },
				]}
			>
				<Text style={[modalStyles.infoBannerText, { color: theme.colors.primaryBrand }]}>i </Text>
				<Text style={[modalStyles.infoBannerText, { color: theme.colors.textPrimary }]}>
					Pick one <Text style={{ fontWeight: "700" }}>{targetLevel.value}</Text>, or apply to all.
				</Text>
			</View>
			{/* Apply to all */}
			<TouchableOpacity
				onPress={handleSelectAll}
				activeOpacity={0.8}
				style={[
					modalStyles.applyAllBtn,
					{
						borderColor: isAllSelected ? theme.colors.primaryBrand : theme.colors.divider1,
						borderWidth: isAllSelected ? 1.5 : 1,
						backgroundColor: isAllSelected ? "rgba(201,146,42,0.06)" : theme.colors.card1,
					},
				]}
			>
				<View
					style={[
						modalStyles.applyAllIcon,
						{ backgroundColor: isAllSelected ? "rgba(201,146,42,0.18)" : theme.colors.card2 },
					]}
				>
					<GridIcon
						size={16}
						color={isAllSelected ? theme.colors.primaryBrand : theme.colors.textSecondary}
					/>
				</View>
				<View style={{ flex: 1 }}>
					<Text style={[modalStyles.applyAllTitle, { color: theme.colors.textPrimary }]}>
						Apply to all {targetLevel.value}s
					</Text>
					<Text style={[modalStyles.applyAllSub, { color: theme.colors.textSecondary }]}>
						Same tariff across every {targetLevel.value.toLowerCase()} in your hierarchy
					</Text>
				</View>
				{isAllSelected && (
					<View style={[modalStyles.checkCircle, { backgroundColor: theme.colors.primaryBrand }]}>
						<CheckIcon size={10} color="#fff" />
					</View>
				)}
			</TouchableOpacity>
			{/* OR divider */}
			<View style={[modalStyles.dividerRow, { marginVertical: hpFromPx(10) }]}>
				<View style={[modalStyles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
				<Text style={[modalStyles.dividerLabel, { color: theme.colors.textSecondary }]}>
					OR PICK A SPECIFIC ONE
				</Text>
				<View style={[modalStyles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
			</View>
			{/* Nodes */}
			<View style={{ opacity: isAllSelected ? 0.5 : 1 }}>
				{rootIds.map((id) => renderNode(id, 0))}
			</View>
		</View>
	);
};

// ─── Tariff Editor ────────────────────────────────────────────────────────────
const TariffEditor = ({
	theme,
	location,
	slabs,
	setSlabs,
	currency,
	setCurrency,
	billMonth,
	setBillMonth,
}) => {
	const updateSlab = (id, field, value) =>
		setSlabs(slabs.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
	const addSlab = () => {
		const last = slabs[slabs.length - 1];
		const nextFrom = last ? Number(last.to) + 1 : 1;
		setSlabs([...slabs, { id: Date.now(), from: nextFrom, to: nextFrom + 99, rate: "" }]);
	};
	const removeSlab = (id) => setSlabs(slabs.filter((s) => s.id !== id));

	const CURRENCIES = ["INR", "USD", "EUR", "AED"];
	const [currencyOpen, setCurrencyOpen] = useState(false);

	return (
		<View>
			{/* Location chip */}
			<View
				style={[
					editorStyles.locationChip,
					{ backgroundColor: "rgba(201,146,42,0.08)", borderColor: "rgba(201,146,42,0.25)" },
				]}
			>
				<View style={[editorStyles.locationIcon, { backgroundColor: "rgba(201,146,42,0.18)" }]}>
					<HomeIcon size={14} color={theme.colors.primaryBrand} />
				</View>
				<View style={{ flex: 1, minWidth: 0 }}>
					<Text
						style={[editorStyles.locationName, { color: theme.colors.textPrimary }]}
						numberOfLines={1}
					>
						{location?.name}
					</Text>
					<Text
						style={[editorStyles.locationPath, { color: theme.colors.textSecondary }]}
						numberOfLines={1}
					>
						{location?.path ?? location?.type}
					</Text>
				</View>
			</View>

			{/* Bill month + currency row */}
			<View style={editorStyles.row2}>
				<View style={{ flex: 1 }}>
					<Text style={[editorStyles.fieldLabel, { color: theme.colors.textSecondary }]}>
						BILL MONTH
					</Text>
					{/* Read-only — bill month is derived, not user-editable */}
					<TextInput
						value={billMonth}
						editable={false}
						placeholder="YYYY-MM"
						placeholderTextColor={theme.colors.textSecondary}
						style={[
							editorStyles.input,
							{
								backgroundColor: theme.colors.card2,
								borderColor: theme.colors.divider1,
								color: theme.colors.textPrimary,
							},
						]}
					/>
				</View>
				<View style={{ width: wpFromPx(90) }}>
					<Text style={[editorStyles.fieldLabel, { color: theme.colors.textSecondary }]}>
						CURRENCY
					</Text>
					<TouchableOpacity
						onPress={() => setCurrencyOpen(!currencyOpen)}
						style={[
							editorStyles.input,
							editorStyles.select,
							{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 },
						]}
					>
						<Text style={{ color: theme.colors.textPrimary, fontSize: rfFromPx(12) }}>
							{sym(currency)} {currency}
						</Text>
						<ChevronDownIcon size={10} color={theme.colors.textSecondary} />
					</TouchableOpacity>
					{currencyOpen && (
						<View
							style={[
								editorStyles.dropdown,
								{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 },
							]}
						>
							{CURRENCIES.map((c) => (
								<TouchableOpacity
									key={c}
									onPress={() => {
										setCurrency(c);
										setCurrencyOpen(false);
									}}
									style={editorStyles.dropdownItem}
								>
									<Text style={[editorStyles.dropdownText, { color: theme.colors.textPrimary }]}>
										{sym(c)} {c}
									</Text>
								</TouchableOpacity>
							))}
						</View>
					)}
				</View>
			</View>

			{/* Slabs */}
			<Text
				style={[
					editorStyles.fieldLabel,
					{ color: theme.colors.textSecondary, marginBottom: hpFromPx(8) },
				]}
			>
				CONSUMPTION SLABS
			</Text>
			<View style={{ gap: hpFromPx(8), marginBottom: hpFromPx(10) }}>
				{slabs.map((s, idx) => (
					<View
						key={s.id}
						style={[
							editorStyles.slabRow,
							{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 },
						]}
					>
						<View style={[editorStyles.slabNum, { backgroundColor: "rgba(201,146,42,0.1)" }]}>
							<Text style={[editorStyles.slabNumText, { color: theme.colors.primaryBrand }]}>
								{idx + 1}
							</Text>
						</View>
						<TextInput
							value={String(s.from)}
							onChangeText={(v) => updateSlab(s.id, "from", v)}
							keyboardType="numeric"
							placeholder="1"
							placeholderTextColor={theme.colors.textSecondary}
							style={[
								editorStyles.slabInput,
								{
									backgroundColor: theme.colors.card2,
									borderColor: theme.colors.divider1,
									color: theme.colors.textPrimary,
								},
							]}
						/>
						<Text style={[editorStyles.slabSep, { color: theme.colors.textSecondary }]}>to</Text>
						<TextInput
							value={String(s.to)}
							onChangeText={(v) => updateSlab(s.id, "to", v)}
							keyboardType="numeric"
							placeholder="100"
							placeholderTextColor={theme.colors.textSecondary}
							style={[
								editorStyles.slabInput,
								{
									backgroundColor: theme.colors.card2,
									borderColor: theme.colors.divider1,
									color: theme.colors.textPrimary,
								},
							]}
						/>
						<Text style={[editorStyles.slabSep, { color: theme.colors.textSecondary }]}>@</Text>
						<TextInput
							value={String(s.rate)}
							onChangeText={(v) => updateSlab(s.id, "rate", v)}
							keyboardType="decimal-pad"
							placeholder="2.25"
							placeholderTextColor={theme.colors.textSecondary}
							style={[
								editorStyles.slabInput,
								editorStyles.rateInput,
								{
									backgroundColor: theme.colors.card2,
									borderColor: theme.colors.divider1,
									color: theme.colors.textPrimary,
								},
							]}
						/>
						{slabs.length > 1 && (
							<TouchableOpacity onPress={() => removeSlab(s.id)} style={editorStyles.removeBtn}>
								<TrashIcon size={12} color="#D92D20" />
							</TouchableOpacity>
						)}
					</View>
				))}
			</View>

			<TouchableOpacity
				onPress={addSlab}
				style={[editorStyles.addSlabBtn, { borderColor: theme.colors.primaryBrand }]}
			>
				<PlusIcon size={12} color={theme.colors.primaryBrand} />
				<Text style={[editorStyles.addSlabText, { color: theme.colors.primaryBrand }]}>
					Add slab
				</Text>
			</TouchableOpacity>

			<View style={[editorStyles.hint, { backgroundColor: theme.colors.card2 }]}>
				<BoltIcon size={14} color={theme.colors.primaryBrand} />
				<Text style={[editorStyles.hintText, { color: theme.colors.textSecondary }]}>
					Enter ranges from your latest bill — units 1–100 at ₹2.25, 101–200 at ₹4.50, etc.
				</Text>
			</View>
		</View>
	);
};

const editorStyles = StyleSheet.create({
	locationChip: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(10),
		padding: wpFromPx(12),
		borderRadius: wpFromPx(10),
		borderWidth: 1,
		marginBottom: hpFromPx(14),
	},
	locationIcon: {
		width: wpFromPx(30),
		height: wpFromPx(30),
		borderRadius: wpFromPx(8),
		alignItems: "center",
		justifyContent: "center",
	},
	locationName: { fontSize: rfFromPx(12), fontWeight: "600" },
	locationPath: { fontSize: rfFromPx(10), marginTop: hpFromPx(1) },
	row2: { flexDirection: "row", gap: wpFromPx(8), marginBottom: hpFromPx(14) },
	fieldLabel: {
		fontSize: rfFromPx(10),
		fontWeight: "600",
		letterSpacing: 0.4,
		marginBottom: hpFromPx(4),
	},
	input: {
		height: hpFromPx(36),
		paddingHorizontal: wpFromPx(10),
		paddingVertical: 0,
		borderWidth: 1,
		borderRadius: wpFromPx(8),
		fontSize: rfFromPx(12),
		textAlignVertical: "center",
		includeFontPadding: false,
	},
	select: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
	dropdown: {
		position: "absolute",
		top: hpFromPx(58),
		left: 0,
		right: 0,
		borderWidth: 1,
		borderRadius: wpFromPx(8),
		zIndex: 999,
		overflow: "hidden",
	},
	dropdownItem: { paddingHorizontal: wpFromPx(10), paddingVertical: hpFromPx(8) },
	dropdownText: { fontSize: rfFromPx(12) },
	slabRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
		padding: wpFromPx(10),
		borderRadius: wpFromPx(10),
		borderWidth: 1,
	},
	slabNum: {
		width: wpFromPx(22),
		height: wpFromPx(22),
		borderRadius: wpFromPx(11),
		alignItems: "center",
		justifyContent: "center",
	},
	slabNumText: { fontSize: rfFromPx(10), fontWeight: "700" },
	slabInput: {
		flex: 1,
		minWidth: 0,
		height: hpFromPx(36),
		paddingHorizontal: wpFromPx(8),
		paddingVertical: 0,
		borderWidth: 1,
		borderRadius: wpFromPx(7),
		fontSize: rfFromPx(12),
		textAlignVertical: "center",
		includeFontPadding: false,
	},
	rateInput: { flex: 0, width: wpFromPx(64) },
	slabSep: { fontSize: rfFromPx(11) },
	removeBtn: {
		width: wpFromPx(26),
		height: wpFromPx(26),
		borderRadius: wpFromPx(7),
		backgroundColor: "rgba(217,45,32,0.08)",
		alignItems: "center",
		justifyContent: "center",
	},
	addSlabBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(5),
		paddingHorizontal: wpFromPx(12),
		paddingVertical: hpFromPx(7),
		borderRadius: wpFromPx(999),
		borderWidth: 1,
		borderStyle: "dashed",
		alignSelf: "flex-start",
	},
	addSlabText: { fontSize: rfFromPx(12), fontWeight: "600" },
	hint: {
		flexDirection: "row",
		gap: wpFromPx(8),
		alignItems: "flex-start",
		padding: wpFromPx(12),
		borderRadius: wpFromPx(10),
		marginTop: hpFromPx(14),
	},
	hintText: { flex: 1, fontSize: rfFromPx(11), lineHeight: rfFromPx(16) },
});

// ─── Cost Config Bottom Sheet ─────────────────────────────────────────────────
const CostConfigSheet = ({ open, onClose, onSave, saving = false, saveError = null }) => {
	const userId = useSelector((s) => s.user_state.user_id);
	const { theme } = useTheme();
	const { getHierarchyLevels } = useHierarchy();

	// Sheet slides; backdrop only fades — so the overlay stays put (doesn't
	// travel up with the sheet the way Modal's animationType="slide" did).
	const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
	const backdropOpacity = useRef(new Animated.Value(0)).current;

	const animateClose = useCallback(() => {
		Animated.parallel([
			Animated.timing(translateY, {
				toValue: SCREEN_HEIGHT,
				duration: 240,
				useNativeDriver: true,
			}),
			Animated.timing(backdropOpacity, {
				toValue: 0,
				duration: 240,
				useNativeDriver: true,
			}),
		]).start(() => onClose?.());
	}, [onClose, translateY, backdropOpacity]);

	const [step, setStep] = useState(0);
	const [refreshKey, setRefreshKey] = useState(0);
	const [levels, setLevels] = useState([]);
	const [selectedLevel, setSelectedLevel] = useState(null);
	const [selectedNode, setSelectedNode] = useState(null);
	const [isEditMode, setIsEditMode] = useState(false);
	const [billMonth, setBillMonth] = useState(() => {
		const d = new Date();
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
	});
	const [currency, setCurrency] = useState("INR");
	const [slabs, setSlabs] = useState([
		{ id: 1, from: 1, to: 100, rate: "" },
		{ id: 2, from: 101, to: 200, rate: "" },
	]);

	useEffect(() => {
		if (!open) return;
		// Reset + play the entrance animation each time the sheet opens.
		translateY.setValue(SCREEN_HEIGHT);
		backdropOpacity.setValue(0);
		Animated.parallel([
			Animated.timing(translateY, { toValue: 0, duration: 280, useNativeDriver: true }),
			Animated.timing(backdropOpacity, { toValue: 0.55, duration: 220, useNativeDriver: true }),
		]).start();
		setIsEditMode(false);
		setStep(0);
		setSelectedLevel(null);
		setSelectedNode(null);
		setSlabs([
			{ id: 1, from: 1, to: 100, rate: "" },
			{ id: 2, from: 101, to: 200, rate: "" },
		]);
		setCurrency("INR");
		setBillMonth(() => {
			const d = new Date();
			return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
		});
		getHierarchyLevels(false).then((res) => {
			const raw = res?.data ?? [];
			setLevels(
				raw.map((item) =>
					typeof item === "string" ? { value: item, type: item.toLowerCase() } : item,
				),
			);
		});
	}, [open]);

	const stepLabels = [
		{ n: 1, label: "Level" },
		{ n: 2, label: "Location" },
		{ n: 3, label: "Tariff" },
	];

	const canContinue =
		step === 0
			? true
			: step === 1
			? !!selectedLevel
			: step === 2
			? !!selectedNode
			: slabs.every((s) => s.from !== "" && s.to !== "" && s.rate !== "");

	const handlePrimary = () => {
		if (step === 0) {
			setStep(1);
			return;
		}
		if (step < 3) {
			setStep(step + 1);
			return;
		}
		onSave?.({
			levelType: selectedLevel?.value ?? null,
			levelIndex: selectedLevel?.index ?? null,
			locationId: selectedNode?.id,
			levelRootId: selectedNode?.levelRootId ?? null,
			locationName: selectedNode?.name,
			locationPath: selectedNode?.path,
			applyToAll: selectedNode?.applyToAll ?? false,
			billMonth,
			currency,
			slabs: slabs.map((s) => ({ from: Number(s.from), to: Number(s.to), rate: Number(s.rate) })),
		});
		setRefreshKey((k) => k + 1);
	};

	const handleBack = () => {
		if (step === 1) {
			setStep(0);
			setIsEditMode(false);
			return;
		}
		setStep(step - 1);
	};

	const handleEditTariff = (item) => {
		setIsEditMode(true);
		const yr = item.year ?? new Date().getFullYear();
		const mon = item.month ?? new Date().getMonth() + 1;
		setBillMonth(`${yr}-${String(mon).padStart(2, "0")}`);
		setCurrency(item.currency ?? "INR");
		setSlabs(
			(item.slabs ?? []).length > 0
				? item.slabs.map((s, i) => ({
						id: Date.now() + i,
						from: s.from_kwh ?? 0,
						to: s.to_kwh === null ? "" : s.to_kwh ?? "",
						rate: s.cost_per_kwh ?? "",
				  }))
				: [{ id: Date.now(), from: 1, to: 100, rate: "" }],
		);
		setSelectedNode({
			id: item.parent_location_id,
			name: item.location_name ?? "Selected location",
			path: item.location_path ?? "",
			applyToAll: false,
		});
		setStep(3);
	};

	const subtitle =
		step === 0
			? "Your configured tariffs"
			: step === 1
			? "Pick which level your bill applies to"
			: step === 2
			? `Pick the ${selectedLevel?.value} to tariff`
			: "Enter the latest bill slabs";

	return (
		<Modal visible={open} animationType="none" transparent onRequestClose={() => {}}>
			<View style={sheetStyles.root}>
				{/* Backdrop — fixed full-screen layer, only fades (never moves) */}
				<TouchableWithoutFeedback onPress={() => {}}>
					<Animated.View
						style={[StyleSheet.absoluteFill, sheetStyles.backdrop, { opacity: backdropOpacity }]}
					/>
				</TouchableWithoutFeedback>

				<KeyboardAvoidingView
					behavior={Platform.OS === "ios" ? "padding" : "height"}
					style={sheetStyles.kav}
				>
					<Animated.View
						style={[
							sheetStyles.sheet,
							{ backgroundColor: theme.colors.card1, transform: [{ translateY }] },
						]}
					>
						{/* Header */}
						<View style={sheetStyles.sheetHeader}>
							<View style={{ flex: 1 }}>
								<Text style={[sheetStyles.sheetTitle, { color: theme.colors.textPrimary }]}>
									{step === 0
										? "Electricity Tariffs"
										: isEditMode
										? "Edit electricity tariff"
										: "Set electricity tariff"}
								</Text>
								<Text style={[sheetStyles.sheetSubtitle, { color: theme.colors.textSecondary }]}>
									{subtitle}
								</Text>
							</View>
							<TouchableOpacity
								onPress={animateClose}
								disabled={saving}
								style={[
									sheetStyles.closeBtn,
									{
										opacity: saving ? 0.5 : 1,
									},
								]}
							>
								<XIcon size={22} color={theme.colors.primaryBrand} />
							</TouchableOpacity>
						</View>

						{/* Step pills */}
						{step > 0 && (
							<View style={[sheetStyles.pills, { backgroundColor: theme.colors.card2 }]}>
								{stepLabels.map(({ n, label }) => (
									<View
										key={n}
										style={[
											sheetStyles.pill,
											{ backgroundColor: step === n ? theme.colors.primaryBrand : "transparent" },
										]}
									>
										<Text
											style={[
												sheetStyles.pillText,
												{
													color:
														step === n
															? "#fff"
															: step > n
															? theme.colors.primaryBrand
															: theme.colors.textSecondary,
												},
											]}
										>
											{step > n ? "✓ " : `${n}. `}
											{label}
										</Text>
									</View>
								))}
							</View>
						)}

						{/* Body */}
						<ScrollView
							style={{ flex: 1 }}
							contentContainerStyle={sheetStyles.bodyContent}
							keyboardShouldPersistTaps="handled"
							showsVerticalScrollIndicator={false}
						>
							{step === 0 ? (
								<TariffReviewStep
									theme={theme}
									userId={userId}
									refreshKey={refreshKey}
									onEditTariff={handleEditTariff}
								/>
							) : step === 1 ? (
								<LevelPicker
									theme={theme}
									levels={levels}
									selected={selectedLevel}
									onSelect={setSelectedLevel}
								/>
							) : step === 2 ? (
								<HierarchyPickerForLevel
									theme={theme}
									targetLevel={selectedLevel}
									selected={selectedNode}
									onSelect={setSelectedNode}
								/>
							) : (
								<TariffEditor
									theme={theme}
									location={selectedNode}
									slabs={slabs}
									setSlabs={setSlabs}
									currency={currency}
									setCurrency={setCurrency}
									billMonth={billMonth}
									setBillMonth={setBillMonth}
								/>
							)}
						</ScrollView>

						{/* Footer */}
						<View style={[sheetStyles.footer, { borderTopColor: theme.colors.divider1 }]}>
							{step === 3 && saveError && (
								<View style={sheetStyles.errorBox}>
									<AlertCircleIcon size={14} color="#D92D20" />
									<Text style={sheetStyles.errorText}>{saveError}</Text>
								</View>
							)}
							<View style={sheetStyles.footerBtns}>
								{step > 0 && (
									<TouchableOpacity
										onPress={handleBack}
										disabled={saving}
										style={[
											sheetStyles.backBtn,
											{
												borderColor: theme.colors.divider1,
												backgroundColor: theme.colors.card1,
												opacity: saving ? 0.5 : 1,
											},
										]}
									>
										<ChevronLeftIcon size={13} color={theme.colors.textPrimary} />
										<Text style={[sheetStyles.backBtnText, { color: theme.colors.textPrimary }]}>
											Back
										</Text>
									</TouchableOpacity>
								)}
								<TouchableOpacity
									onPress={handlePrimary}
									disabled={(step > 0 && !canContinue) || saving}
									activeOpacity={0.85}
									style={[
										sheetStyles.primaryBtn,
										{
											backgroundColor:
												(canContinue || step === 0) && !saving
													? theme.colors.primaryBrand
													: theme.colors.card2,
										},
									]}
								>
									{step === 0 ? (
										<View style={sheetStyles.btnInner}>
											<PlusIcon size={14} color="#fff" />
											<Text style={[sheetStyles.primaryBtnText, { color: "#fff" }]}>Set up tariff</Text>
										</View>
									) : step < 3 ? (
										<View style={sheetStyles.btnInner}>
											<Text
												style={[
													sheetStyles.primaryBtnText,
													{ color: canContinue ? "#fff" : theme.colors.textSecondary },
												]}
											>
												Continue
											</Text>
											<ChevronRightIcon
												size={13}
												color={canContinue ? "#fff" : theme.colors.textSecondary}
											/>
										</View>
									) : saving ? (
										<View style={sheetStyles.btnInner}>
											<ActivityIndicator size="small" color="#fff" />
											<Text style={[sheetStyles.primaryBtnText, { color: "#fff" }]}>Saving…</Text>
										</View>
									) : (
										<View style={sheetStyles.btnInner}>
											<CheckIcon size={13} color={canContinue ? "#fff" : theme.colors.textSecondary} />
											<Text
												style={[
													sheetStyles.primaryBtnText,
													{ color: canContinue ? "#fff" : theme.colors.textSecondary },
												]}
											>
												{isEditMode ? "Update tariff" : "Save tariff"}
											</Text>
										</View>
									)}
								</TouchableOpacity>
							</View>
						</View>
					</Animated.View>
				</KeyboardAvoidingView>
			</View>
		</Modal>
	);
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function CostSavings({ data, onConfigSaved }) {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const isDark = theme.mode === "dark";
	const userId = useSelector((s) => s.user_state.profileInfo?._id);

	const { configOpen, openConfig, closeConfig, saveTariff, saving, saveError } = useCostConfig({
		userId,
		onSuccess: onConfigSaved,
	});

	// ── Fetch configured keys ─────────────────────────────────────────────────
	const [configuredKeys, setConfiguredKeys] = useState(new Set());
	useEffect(() => {
		if (!userId) return;
		getEnergyCost(userId).then((res) => {
			if (res?.success) setConfiguredKeys(buildConfiguredKeys(res.data));
		});
	}, [userId]);

	// ── Filter visible data (same logic as web) ───────────────────────────────
	const visibleData = Array.isArray(data)
		? data
				.filter((item) => {
					const monthNum = MONTH_TO_NUM[item.month];
					const key = `${item.year}-${monthNum}`;
					return configuredKeys.has(key) || (item.kwh_raw ?? 0) > 0 || (item.amount_raw ?? 0) > 0;
				})
				.map((item, idx) => ({ ...item, isFirstMonth: idx === 0 }))
		: data;

	const isLoading = data === undefined;
	const noConfig = data === null && configuredKeys.size === 0;
	const noData =
		(data === null && configuredKeys.size > 0) ||
		(Array.isArray(visibleData) && visibleData.length === 0 && configuredKeys.size > 0);

	// ── Compute header stats ──────────────────────────────────────────────────
	const fmtAmt = (n) =>
		n != null && !isNaN(n)
			? "₹" +
			  Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
			: "—";

	const monthsWithData = Array.isArray(visibleData)
		? visibleData.filter((m) => (m.amount_raw ?? 0) > 0)
		: [];

	const avgPerMonth =
		monthsWithData.length > 0
			? fmtAmt(
					monthsWithData.reduce((s, m) => s + (m.amount_raw ?? 0), 0) / monthsWithData.length,
			  )
			: "—";

	const bestMonthItem =
		monthsWithData.length > 0
			? monthsWithData.reduce((best, m) =>
					(m.amount_raw ?? 0) < (best.amount_raw ?? 0) ? m : best,
			  )
			: null;
	const bestMonthLabel = bestMonthItem ? (bestMonthItem.month ?? "").slice(0, 3) : "—";

	// Max 3 items in the dashboard widget
	const listData = Array.isArray(visibleData) ? visibleData.slice(0, 3) : [];

	return (
		<>
			<View
				{...elementProps("CostSavings_Container")}
				style={[
					styles.section,
					{
						backgroundColor: isDark ? "#1E1A0F" : "#FDF6E3",
						borderColor: isDark ? "rgba(201,163,95,0.22)" : "rgba(201,163,95,0.38)",
					},
				]}
			>
				{/* ── Gradient header — exact match of web CostSavingsHeader ── */}
				<View style={styles.gradHeader}>
					<View style={styles.gradHeaderMid} />
					{/* Row 1: tag (left) + View More (right) — top of header */}
					<View style={styles.gradRow1}>
						<View style={styles.gradTag}>
							<View style={styles.gradTagDot} />
							<Text style={styles.gradTagText}>MONTHLY OVERVIEW</Text>
						</View>
						{!isLoading && !noConfig && !noData && (
							<TouchableOpacity
								onPress={() => navigation.navigate("CostSavings")}
								activeOpacity={0.8}
								style={styles.gradViewMore}
							>
								<Text style={styles.gradViewMoreText}>View More</Text>
								<ArrowIcon direction="right" height={9} color="rgba(255,255,255,0.88)" />
							</TouchableOpacity>
						)}
					</View>
					{/* Row 2: title + stats (left) | illustration (right) */}
					<View style={styles.gradRow2}>
						<View style={{ flex: 1 }}>
							<Text style={styles.gradTitle}>Cost Savings</Text>
							<View style={styles.gradStats}>
								{[
									{ label: "Avg / Month", value: avgPerMonth },
									{ label: "Best Month", value: bestMonthLabel },
								].map((s, i, arr) => (
									<View
										key={s.label}
										style={[styles.gradStat, i < arr.length - 1 && styles.gradStatDivider]}
									>
										<Text style={styles.gradStatLabel}>{s.label}</Text>
										<Text style={styles.gradStatValue}>{s.value}</Text>
									</View>
								))}
							</View>
						</View>
						<CostSavingsIllustrationIcon width={76} height={48} />
					</View>
				</View>

				{isLoading ? (
					<PrimarySkeletonCard rows={3} rowHeight={62} gap={10} />
				) : noConfig ? (
					<NoConfigState theme={theme} isDark={isDark} onConfigure={openConfig} />
				) : noData ? (
					<NoDataState isDark={isDark} onViewConfig={openConfig} />
				) : (
					<View style={styles.listWrap}>
						{listData.map((item, i) => (
							<SavingsRow key={i} item={item} theme={theme} />
						))}
					</View>
				)}
			</View>

			<CostConfigSheet
				open={configOpen}
				onClose={closeConfig}
				onSave={saveTariff}
				saving={saving}
				saveError={saveError}
			/>
		</>
	);
}

// ─── Shared modal styles ──────────────────────────────────────────────────────
const modalStyles = StyleSheet.create({
	reviewHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: hpFromPx(12),
	},
	sectionLabel: { fontSize: rfFromPx(11), fontWeight: "700", letterSpacing: 1.2 },
	iconBtn: {
		width: wpFromPx(26),
		height: wpFromPx(26),
		borderRadius: wpFromPx(7),
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	skeleton: { height: hpFromPx(72), borderRadius: wpFromPx(12) },
	errorBox: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		padding: wpFromPx(12),
		marginBottom: hpFromPx(14),
		backgroundColor: "rgba(217,45,32,0.06)",
		borderWidth: 1,
		borderColor: "rgba(217,45,32,0.2)",
		borderRadius: wpFromPx(10),
	},
	errorText: { flex: 1, fontSize: rfFromPx(12), color: "#D92D20" },
	emptyTariff: {
		alignItems: "center",
		gap: hpFromPx(8),
		padding: wpFromPx(22),
		marginBottom: hpFromPx(14),
		borderRadius: wpFromPx(14),
	},
	emptyIconWrap: {
		width: wpFromPx(40),
		height: wpFromPx(40),
		borderRadius: wpFromPx(12),
		alignItems: "center",
		justifyContent: "center",
	},
	emptyTariffTitle: { fontSize: rfFromPx(13), fontWeight: "600", marginBottom: hpFromPx(2) },
	emptyTariffSub: { fontSize: rfFromPx(11), textAlign: "center", lineHeight: rfFromPx(16) },
	tariffCard: { borderWidth: 1, borderRadius: wpFromPx(12), overflow: "hidden" },
	tariffCardHeader: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(10),
		padding: wpFromPx(12),
	},
	tariffIconWrap: {
		width: wpFromPx(32),
		height: wpFromPx(32),
		borderRadius: wpFromPx(9),
		alignItems: "center",
		justifyContent: "center",
	},
	tariffMeta: {
		flexDirection: "row",
		alignItems: "center",
		flexWrap: "wrap",
		gap: wpFromPx(6),
		marginTop: hpFromPx(3),
	},
	currencyPill: {
		paddingHorizontal: wpFromPx(7),
		paddingVertical: hpFromPx(1),
		borderRadius: wpFromPx(999),
	},
	currencyPillText: { fontSize: rfFromPx(10), fontWeight: "700" },
	metaText: { fontSize: rfFromPx(10) },
	slabTable: { padding: wpFromPx(12), borderTopWidth: 1, paddingTop: hpFromPx(8) },
	slabTableHeader: { flexDirection: "row", paddingBottom: hpFromPx(4) },
	slabHeaderText: {
		fontSize: rfFromPx(9),
		fontWeight: "700",
		letterSpacing: 0.5,
		textTransform: "uppercase",
	},
	slabRow: { flexDirection: "row", paddingVertical: hpFromPx(6), borderTopWidth: 1 },
	slabCell: { flex: 1, fontSize: rfFromPx(11.5) },
	dividerRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		marginBottom: hpFromPx(4),
	},
	dividerLine: { flex: 1, height: 1 },
	dividerLabel: { fontSize: rfFromPx(10), fontWeight: "600", letterSpacing: 0.8 },
	ctaHint: { fontSize: rfFromPx(10.5), lineHeight: rfFromPx(16), marginTop: hpFromPx(8) },
	// Level picker
	levelGrid: { flexDirection: "row", flexWrap: "wrap", gap: wpFromPx(8) },
	levelCard: { width: "48%", padding: wpFromPx(14), borderRadius: BORDER_RADIUS.sm },
	levelCardTop: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		width: "100%",
		marginBottom: hpFromPx(4),
	},
	levelNum: {
		width: wpFromPx(26),
		height: wpFromPx(26),
		borderRadius: wpFromPx(7),
		alignItems: "center",
		justifyContent: "center",
	},
	levelNumText: { fontSize: rfFromPx(11), fontWeight: "700" },
	levelName: { flex: 1, fontSize: rfFromPx(13), fontWeight: "600" },
	checkCircle: {
		width: wpFromPx(18),
		height: wpFromPx(18),
		borderRadius: wpFromPx(9),
		alignItems: "center",
		justifyContent: "center",
	},
	levelDesc: { fontSize: rfFromPx(10.5), paddingLeft: wpFromPx(34) },
	levelHint: { fontSize: rfFromPx(10.5), lineHeight: rfFromPx(16), marginTop: hpFromPx(12) },
	// Hierarchy picker
	infoBanner: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
		padding: wpFromPx(10),
		borderRadius: wpFromPx(9),
		borderWidth: 1,
		marginBottom: hpFromPx(10),
	},
	infoBannerText: { fontSize: rfFromPx(11) },
	applyAllBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(10),
		padding: wpFromPx(12),
		borderRadius: BORDER_RADIUS.sm,
		marginBottom: hpFromPx(10),
	},
	applyAllIcon: {
		width: wpFromPx(34),
		height: wpFromPx(34),
		borderRadius: wpFromPx(9),
		alignItems: "center",
		justifyContent: "center",
	},
	applyAllTitle: { fontSize: rfFromPx(13), fontWeight: "600" },
	applyAllSub: { fontSize: rfFromPx(10.5), marginTop: hpFromPx(1) },
	nodeRow: {
		flexDirection: "row",
		alignItems: "center",
		padding: wpFromPx(12),
		borderRadius: wpFromPx(10),
		marginBottom: hpFromPx(6),
	},
	nodeName: { fontSize: rfFromPx(13), fontWeight: "600" },
	nodeType: { fontSize: rfFromPx(10.5), marginTop: hpFromPx(1) },
});

// ─── Bottom sheet styles ──────────────────────────────────────────────────────
const sheetStyles = StyleSheet.create({
	root: { flex: 1, justifyContent: "flex-end" },
	kav: { width: "100%" },
	backdrop: { backgroundColor: "#000" },
	sheet: {
		borderTopLeftRadius: BORDER_RADIUS.lg,
		borderTopRightRadius: BORDER_RADIUS.lg,

		height: SCREEN_HEIGHT * 0.9,
		flexDirection: "column",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: -4 },
		shadowOpacity: 0.25,
		shadowRadius: 20,
		elevation: 20,
	},
	handleWrap: { alignItems: "center", paddingTop: hpFromPx(12), paddingBottom: hpFromPx(4) },
	handle: { width: wpFromPx(40), height: hpFromPx(4), borderRadius: wpFromPx(2) },
	sheetHeader: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
		gap: wpFromPx(12),
		padding: wpFromPx(20),
		paddingBottom: hpFromPx(10),
	},
	sheetTitle: { fontSize: rfFromPx(16), fontWeight: "700" },
	sheetSubtitle: { fontSize: rfFromPx(11.5), marginTop: hpFromPx(3) },
	closeBtn: {
		width: wpFromPx(26),
		height: wpFromPx(26),
		// borderRadius: wpFromPx(13),
		// borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	pills: {
		flexDirection: "row",
		gap: wpFromPx(6),
		padding: wpFromPx(6),
		marginHorizontal: wpFromPx(20),
		borderRadius: BORDER_RADIUS.sm,
		marginBottom: hpFromPx(12),
	},
	pill: {
		flex: 1,
		paddingVertical: hpFromPx(12),
		borderRadius: BORDER_RADIUS.sm,
		alignItems: "center",
		justifyContent: "center",
	},
	pillText: { fontSize: rfFromPx(12), fontWeight: "600" },
	bodyContent: { paddingHorizontal: wpFromPx(20), paddingBottom: hpFromPx(14) },
	footer: {
		paddingHorizontal: wpFromPx(20),
		paddingVertical: hpFromPx(16),
		borderTopWidth: 0.5,
	},
	footerBtns: { flexDirection: "row", gap: wpFromPx(10) },
	backBtn: {
		paddingVertical: hpFromPx(18),
		paddingHorizontal: wpFromPx(16),
		borderRadius: BORDER_RADIUS.md,
		borderWidth: 1,
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
	},
	backBtnText: { fontSize: rfFromPx(13), fontWeight: "600" },
	primaryBtn: {
		flex: 1,
		paddingVertical: hpFromPx(18),
		borderRadius: BORDER_RADIUS.md,
		alignItems: "center",
		justifyContent: "center",
	},
	primaryBtnText: { fontSize: rfFromPx(14), fontWeight: "600" },
	btnInner: { flexDirection: "row", alignItems: "center", gap: wpFromPx(6) },
	errorBox: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		padding: wpFromPx(12),
		marginBottom: hpFromPx(10),
		backgroundColor: "rgba(217,45,32,0.08)",
		borderWidth: 1,
		borderColor: "rgba(217,45,32,0.25)",
		borderRadius: wpFromPx(9),
	},
	errorText: { flex: 1, fontSize: rfFromPx(12), color: "#D92D20", lineHeight: rfFromPx(17) },
});

// ─── Top-level card styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
	section: {
		marginBottom: hpFromPx(16),
		borderRadius: wpFromPx(20),
		borderWidth: 1,
		overflow: "hidden",
	},
	// Gradient header — matches web gradient: dark amber at top-left fading to bright gold
	gradHeader: {
		overflow: "hidden",
		paddingHorizontal: wpFromPx(16),
		paddingTop: hpFromPx(10),
		paddingBottom: hpFromPx(12),
		backgroundColor: "#7C4A00", // darkest stop (top-left of 135deg)
	},
	gradHeaderMid: {
		// mid-overlay to simulate the gradient sweep
		...StyleSheet.absoluteFillObject,
		backgroundColor: "#E8B84B",
		opacity: 0.55,
	},
	gradRow1: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: hpFromPx(4),
	},
	gradRow2: {
		flexDirection: "row",
		alignItems: "flex-end",
		justifyContent: "space-between",
	},
	gradTag: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
		backgroundColor: "rgba(255,255,255,0.15)",
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.22)",
		borderRadius: wpFromPx(99),
		paddingHorizontal: wpFromPx(8),
		paddingVertical: hpFromPx(2),
	},
	gradTagDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#FFE066" },
	gradTagText: {
		fontSize: rfFromPx(8),
		fontWeight: "700",
		letterSpacing: 0.8,
		color: "rgba(255,255,255,0.88)",
	},
	gradTitle: {
		fontSize: rfFromPx(17),
		fontWeight: "700",
		color: "#fff",
		letterSpacing: -0.3,
		marginBottom: hpFromPx(6),
	},
	gradStats: { flexDirection: "row", alignItems: "center", gap: wpFromPx(12) },
	gradStat: { paddingRight: wpFromPx(12) },
	gradStatDivider: { borderRightWidth: 1, borderRightColor: "rgba(255,255,255,0.18)" },
	gradStatLabel: {
		fontSize: rfFromPx(9),
		color: "rgba(255,255,255,0.55)",
		fontWeight: "500",
		lineHeight: rfFromPx(13),
	},
	gradStatValue: {
		fontSize: rfFromPx(13),
		fontWeight: "700",
		color: "#fff",
		letterSpacing: -0.3,
		lineHeight: rfFromPx(16),
	},
	gradViewMore: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
		backgroundColor: "rgba(255,255,255,0.12)",
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.2)",
		paddingHorizontal: wpFromPx(10),
		paddingVertical: hpFromPx(4),
		borderRadius: wpFromPx(20),
	},
	gradViewMoreText: {
		fontSize: rfFromPx(10),
		fontWeight: "600",
		color: "rgba(255,255,255,0.88)",
	},
	// 3 SavingsRow cards — each ~72dp tall, 10dp gaps, 28dp padding = 266dp total
	listWrap: {
		paddingHorizontal: wpFromPx(14),
		paddingVertical: wpFromPx(14),
		gap: 10,
		height: 266,
	},
});
