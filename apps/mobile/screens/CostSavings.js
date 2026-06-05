/**
 * CostSavings screen — React Native
 * Real API data via useDashboardData, matching web MonthCard design,
 * HeroBanner, and CostConfigSheet popup.
 */

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
	View,
	Text,
	ScrollView,
	StyleSheet,
	TouchableOpacity,
	SafeAreaView,
	ActivityIndicator,
	Dimensions,
} from "react-native";
import Svg, { Path, Polyline, Line, Rect, G, Text as SvgText } from "react-native-svg";
import {
	elementProps,
	SettingsIcon,
	useTheme,
	getCostSavingsAPI,
	getUserTimezone,
	PeakEnergyIcon,
	AiEfficiencyicon,
	TrendIcon,
} from "@packages/shared";
import { useSelector } from "react-redux";
import useDashboardData from "@packages/shared/src/dashboard/src/hooks/useDashboardData";
import { DASHBOARD_SECTIONS } from "@packages/shared/src/dashboard/src/constants/urls";
import HeaderComponent from "../components/header_component";
import CostConfigSheet from "../components/costSavings/CostConfigSheet";
import BottomPopup from "../components/dashBoard/costSaving/BottomSheet";
import { rfFromPx } from "../config/responsiveConvert";

const SCREEN_W = Dimensions.get("window").width;

// ─── Icons ────────────────────────────────────────────────────────────────────

const TrendUpIcon = ({ color, size = 14 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M3 17L9 11L13 15L21 7"
			stroke={color}
			strokeWidth={2.2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M15 7H21V13"
			stroke={color}
			strokeWidth={2.2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

const TrendDownIcon = ({ color, size = 14 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M3 7L9 13L13 9L21 17"
			stroke={color}
			strokeWidth={2.2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M15 17H21V11"
			stroke={color}
			strokeWidth={2.2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

const OpenIcon = ({ color = "#9CA3AF", size = 12 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Polyline
			points="15 3 21 3 21 9"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Line
			x1="10"
			y1="14"
			x2="21"
			y2="3"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtAmount = (n, sym = "₹") => {
	if (n == null || isNaN(n)) return "—";
	return (
		sym +
		Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
	);
};

// ─── HeroBanner ───────────────────────────────────────────────────────────────

const HeroBanner = ({ months }) => {
	const monthsWithData = (months ?? []).filter((m) => (m.amount_raw ?? 0) > 0);
	const avgPerMonth =
		monthsWithData.length > 0
			? monthsWithData.reduce((s, m) => s + (m.amount_raw ?? 0), 0) / monthsWithData.length
			: 0;
	// Best month = lowest cost
	const bestMonth = monthsWithData.length > 0
		? monthsWithData.reduce((best, m) => (m.amount_raw ?? 0) < (best.amount_raw ?? 0) ? m : best)
		: null;

	return (
		<View style={hero.wrap}>
			<View style={hero.circle1} />
			<View style={hero.circle2} />
			<View style={hero.tag}>
				<View style={hero.tagDot} />
				<Text style={hero.tagText}>COST OVERVIEW</Text>
			</View>
			<Text style={hero.title}>Monthly Savings</Text>
			<View style={hero.statsRow}>
				<View>
					<Text style={hero.statLabel}>Avg / Month</Text>
					<Text style={hero.statValue}>
						{monthsWithData.length > 0 ? fmtAmount(avgPerMonth) : "—"}
					</Text>
				</View>
				{bestMonth && (
					<>
						<View style={hero.divider} />
						<View>
							{/* Label with trophy */}
							<View style={hero.bestLabel}>
								<Text style={{ fontSize: 11 }}>🏆</Text>
								<Text style={hero.statLabel}>Best Month</Text>
							</View>
							{/* Month name — large & prominent */}
							<Text style={hero.bestMonth}>
								{bestMonth.month ?? (bestMonth.label ?? "").split(" ")[0]}
							</Text>
							{/* Amount as small amber chip */}
							<View style={hero.bestChip}>
								<Text style={hero.bestChipText}>
									{fmtAmount(bestMonth.amount_raw ?? 0)}
								</Text>
							</View>
						</View>
					</>
				)}
			</View>
		</View>
	);
};

const hero = StyleSheet.create({
	wrap: {
		borderRadius: 18,
		padding: 18,
		paddingBottom: 16,
		marginBottom: 12,
		overflow: "hidden",
		position: "relative",
		backgroundColor: "#B8720F",
	},
	circle1: {
		position: "absolute",
		right: -10,
		top: -20,
		width: 110,
		height: 110,
		borderRadius: 55,
		backgroundColor: "rgba(255,255,255,0.08)",
	},
	circle2: {
		position: "absolute",
		right: 20,
		bottom: -30,
		width: 70,
		height: 70,
		borderRadius: 35,
		backgroundColor: "rgba(255,255,255,0.05)",
	},
	tag: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
		backgroundColor: "rgba(255,255,255,0.18)",
		borderRadius: 20,
		paddingHorizontal: 10,
		paddingVertical: 3,
		alignSelf: "flex-start",
		marginBottom: 9,
	},
	tagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#FFE57A" },
	tagText: { fontSize: 10, fontWeight: "700", color: "#fff", letterSpacing: 0.7 },
	title: {
		fontSize: 20,
		fontWeight: "900",
		color: "#fff",
		letterSpacing: -0.5,
		marginBottom: 10,
	},
	statsRow:    { flexDirection: "row", alignItems: "center", gap: 16 },
	divider:     { width: 1, backgroundColor: "rgba(255,255,255,0.2)", alignSelf: "stretch" },
	statLabel:   { fontSize: 10, color: "rgba(255,255,255,0.55)", marginBottom: 0 },
	statValue:   { fontSize: 14, fontWeight: "800", color: "#FFE57A" },
	bestLabel:   { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 4 },
	bestMonth:   { fontSize: 18, fontWeight: "900", color: "#fff", letterSpacing: -0.4, lineHeight: 22, marginBottom: 5 },
	bestChip:    { flexDirection: "row", alignSelf: "flex-start", backgroundColor: "rgba(255,228,122,0.18)", borderWidth: 1, borderColor: "rgba(255,228,122,0.35)", borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
	bestChipText:{ fontSize: 10, fontWeight: "700", color: "#FFE57A" },
});

// ─── MonthCard tokens ─────────────────────────────────────────────────────────

const getTokens = (month, selected, theme) => {
	const isDark  = theme.mode === "dark";
	const isFirst = month.isFirstMonth === true;
	const saved   = month.trendUp ?? month.delta < 0; // cost decreased = good
	const selBg   = isDark ? "rgba(201,163,95,0.1)"  : "rgba(201,163,95,0.06)";
	const selBdr  = theme.colors.primaryBrand;

	if (isFirst) return {
		// Baseline / only month → white neutral
		cardBg:     selected ? selBg : (isDark ? theme.colors.card1 : "#fff"),
		cardBorder: selected ? selBdr : (isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"),
		labelColor: selected ? selBdr : (isDark ? "#E2C27D" : "#92620A"),
		amountColor:isDark ? "rgba(255,255,255,0.9)" : "#1C1208",
		pillBg:     isDark ? "rgba(201,163,95,0.15)" : "rgba(201,163,95,0.1)",
		pillFg:     isDark ? "#E2C27D" : "#92620A",
		subColor:   theme.colors.textSecondary,
		isFirst: true,
	};
	if (saved) return {
		// Lower than previous → green bg
		cardBg:     selected ? selBg : (isDark ? "rgba(16,185,129,0.08)" : "#F0FDF4"),
		cardBorder: selected ? selBdr : (isDark ? "rgba(16,185,129,0.25)" : "#BBF7D0"),
		labelColor: selected ? selBdr : (isDark ? "#6ee7b7" : "#047857"),
		amountColor:isDark ? "rgba(255,255,255,0.9)" : "#064e3b",
		pillBg:     isDark ? "rgba(16,185,129,0.15)" : "rgba(16,185,129,0.1)",
		pillFg:     isDark ? "#6ee7b7" : "#047857",
		subColor:   theme.colors.textSecondary,
		saved: true,
	};
	// Higher than previous → red bg
	return {
		cardBg:     selected ? selBg : (isDark ? "rgba(239,68,68,0.08)" : "#FFF5F5"),
		cardBorder: selected ? selBdr : (isDark ? "rgba(239,68,68,0.25)" : "#FECACA"),
		labelColor: selected ? selBdr : (isDark ? "#fca5a5" : "#991b1b"),
		amountColor:isDark ? "rgba(255,255,255,0.9)" : "#450a0a",
		pillBg:     isDark ? "rgba(239,68,68,0.15)" : "rgba(239,68,68,0.08)",
		pillFg:     isDark ? "#fca5a5" : "#dc2626",
		subColor:   theme.colors.textSecondary,
		saved: false,
	};
};

// ─── MonthCard ────────────────────────────────────────────────────────────────

const MonthCard = ({ month, selected, onPress, onOpen, theme }) => {
	const isDark = theme.mode === "dark";
	const t = getTokens(month, selected, theme);
	const delta =
		month.delta ??
		(month.trendUp
			? Math.abs(parseFloat(month.trend ?? "0"))
			: -Math.abs(parseFloat(month.trend ?? "0")));
	const kwhNum = month.kwh_raw ?? month.total_kwh;
	const amountNum =
		month.amount_raw ?? parseFloat(String(month.amount ?? "0").replace(/[^0-9.]/g, "")) ?? 0;
	const sym = month.currency === "USD" ? "$" : month.currency === "EUR" ? "€" : "₹";

	return (
		<TouchableOpacity
			{...elementProps("MonthCard_Container")}
			onPress={onPress}
			activeOpacity={0.75}
			style={[
				cardStyles.card,
				{
					backgroundColor: t.cardBg,
					borderColor: t.cardBorder,
					shadowColor: selected ? theme.colors.primaryBrand : "#000",
					shadowOpacity: selected ? 0.12 : 0.04,
					shadowRadius: selected ? 6 : 2,
					elevation: selected ? 4 : 1,
				},
			]}
		>
			{/* Content */}
			<View style={{ flex: 1, minWidth: 0 }}>
				{/* Row 1 — label + pill */}
				<View style={cardStyles.row1}>
					<Text style={[cardStyles.label, { color: t.labelColor }]}>
						{month.label ?? month.month}
					</Text>
					{t.isFirst ? (
						<View style={[cardStyles.pill, { backgroundColor: t.pillBg }]}>
							<View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: t.pillFg }} />
							<Text style={[cardStyles.pillText, { color: t.pillFg }]}>BASELINE</Text>
						</View>
					) : (
						<View style={[cardStyles.pill, { backgroundColor: t.pillBg }]}>
							{t.saved ? (
								<TrendUpIcon color={t.pillFg} size={9} />
							) : (
								<TrendDownIcon color={t.pillFg} size={9} />
							)}
							<Text style={[cardStyles.pillText, { color: t.pillFg }]}>
								{delta >= 0 ? "+" : ""}
								{typeof delta === "number" ? delta.toFixed(1) : delta}%
							</Text>
						</View>
					)}
				</View>

				{/* Row 2 — amount + kWh + vs */}
				<View style={cardStyles.row2}>
					<View style={cardStyles.amountRow}>
						<Text style={[cardStyles.amount, { color: t.amountColor }]}>
							{amountNum > 0 ? fmtAmount(amountNum, sym) : month.amount ?? "—"}
						</Text>
						{kwhNum != null && (
							<Text style={[cardStyles.kwh, { color: theme.colors.textSecondary }]}>
								{Number(kwhNum).toFixed(2)} kWh
							</Text>
						)}
					</View>
					{!t.isFirst && month.vs && (
						<Text style={[cardStyles.vs, { color: t.subColor }]}>vs {month.vs}</Text>
					)}
				</View>
			</View>

			{/* Open icon — visual indicator (non-interactive, card press handles open) */}
			<View
				style={[
					cardStyles.openBtn,
					{
						borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
						backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
					},
				]}
				pointerEvents="none"
			>
				<OpenIcon color={theme.colors.textSecondary} size={12} />
			</View>
		</TouchableOpacity>
	);
};

const cardStyles = StyleSheet.create({
	card: {
		borderRadius: 12,
		borderWidth: 1,
		padding: 12,
		marginBottom: 8,
		overflow: "hidden",
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	row1: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 4,
	},
	label: { fontSize: 10, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
	pill: {
		flexDirection: "row",
		alignItems: "center",
		gap: 3,
		paddingHorizontal: 7,
		paddingVertical: 2,
		borderRadius: 99,
	},
	pillText: { fontSize: 9, fontWeight: "700", letterSpacing: 0.3 },
	row2: {
		flexDirection: "row",
		alignItems: "baseline",
		justifyContent: "space-between",
		gap: 6,
	},
	amountRow: {
		flexDirection: "row",
		alignItems: "baseline",
		gap: 5,
		flex: 1,
		flexWrap: "wrap",
	},
	amount: { fontSize: 17, fontWeight: "900", letterSpacing: -0.4, lineHeight: 21 },
	kwh: { fontSize: 9.5, fontWeight: "500" },
	vs: { fontSize: 9, fontWeight: "500", flexShrink: 0 },
	openBtn: {
		width: 28,
		height: 28,
		borderRadius: 8,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
});

// ─── NoConfig empty state ─────────────────────────────────────────────────────

const NoConfigState = ({ theme, isDark, onConfigure }) => (
	<View style={noConfig.wrap}>
		<Text style={{ fontSize: 36, marginBottom: 8 }}>💰</Text>
		<Text style={[noConfig.title, { color: isDark ? "rgba(255,255,255,0.85)" : "#92620a" }]}>
			No Cost Configuration
		</Text>
		<Text
			style={[
				noConfig.sub,
				{ color: isDark ? "rgba(255,255,255,0.55)" : "rgba(146,98,10,0.72)" },
			]}
		>
			Set up energy cost slabs to start tracking your monthly savings automatically.
		</Text>
		<TouchableOpacity
			onPress={onConfigure}
			activeOpacity={0.85}
			style={[
				noConfig.btn,
				{
					borderColor: "rgba(201,163,95,0.7)",
					backgroundColor: isDark ? "rgba(201,163,95,0.16)" : "rgba(201,163,95,0.18)",
				},
			]}
		>
			<SettingsIcon color={isDark ? "rgba(255,220,130,0.95)" : "#7a500a"} height={14} />
			<Text style={[noConfig.btnText, { color: isDark ? "rgba(255,220,130,0.95)" : "#7a500a" }]}>
				Configure Now
			</Text>
		</TouchableOpacity>
	</View>
);

const noConfig = StyleSheet.create({
	wrap: { alignItems: "center", paddingVertical: 48, paddingHorizontal: 32, gap: 8 },
	title: { fontSize: 16, fontWeight: "700", textAlign: "center" },
	sub: { fontSize: 12, textAlign: "center", lineHeight: 18 },
	btn: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		paddingHorizontal: 20,
		paddingVertical: 10,
		borderRadius: 99,
		borderWidth: 1.5,
		marginTop: 8,
	},
	btnText: { fontSize: 12, fontWeight: "700" },
});

// ─── Loading skeleton ─────────────────────────────────────────────────────────

const Skeleton = ({ theme }) => (
	<View style={{ gap: 8 }}>
		{[1, 2, 3, 4].map((i) => (
			<View
				key={i}
				style={{
					height: 70,
					borderRadius: 12,
					backgroundColor: theme.colors.card2 ?? "#f3f4f6",
					opacity: 0.7,
				}}
			/>
		))}
	</View>
);

// ─── Month Detail Sheet ───────────────────────────────────────────────────────

const MonthDetailSheet = ({ month, userId, sharedInfo, t, isDark, theme }) => {
	const [detail, setDetail] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!month || !userId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		setDetail(null);

		const monthNames = [
			"January",
			"February",
			"March",
			"April",
			"May",
			"June",
			"July",
			"August",
			"September",
			"October",
			"November",
			"December",
		];
		const monthNum = monthNames.indexOf(month.month) + 1;
		if (monthNum < 1) {
			setLoading(false);
			return;
		}

		const pad = (n) => String(n).padStart(2, "0");
		const ym = `${month.year}-${pad(monthNum)}`;
		const tz = getUserTimezone?.() ?? "Asia/Kolkata";

		getCostSavingsAPI(userId, ym, ym, tz, sharedInfo, true)
			.then((res) => {
				const raw = res?.data?.data ?? res?.data ?? {};
				const arr = Array.isArray(raw) ? raw : raw.data ?? [];
				const flat = arr.flatMap((item) =>
					Array.isArray(item.alerts ?? item.data)
						? item.alerts ?? item.data
						: item.month
						? [item]
						: [],
				);
				const found =
					flat.find((d) => d.month === month.month && d.year === month.year) ?? flat[0];
				setDetail(found ?? null);
			})
			.catch(() => setDetail(null))
			.finally(() => setLoading(false));
	}, [month?.month, month?.year, userId]);

	const sym = month?.currency === "USD" ? "$" : month?.currency === "EUR" ? "€" : "₹";
	const amountNum = month?.amount_raw ?? 0;
	const kwhNum = month?.kwh_raw ?? 0;
	const weeks = detail?.weekly ?? [];
	const hasWeeks = weeks.length > 0;

	const peakWeek = hasWeeks ? weeks.reduce((a, b) => (a.amount >= b.amount ? a : b)) : null;
	const lowWeek = hasWeeks ? weeks.reduce((a, b) => (a.amount <= b.amount ? a : b)) : null;
	const avgAmt = hasWeeks ? weeks.reduce((s, w) => s + w.amount, 0) / weeks.length : 0;
	const maxAmt = peakWeek?.amount ?? 1;

	// API weekly items don't have shortLabel — derive it from label ("Week 1 (...)" → "Week 1")
	const shortLabel = (w) => (w?.label ?? "").split("(")[0].trim() || (w?.label ?? "");
	const peakShort  = shortLabel(peakWeek);
	const lowShort   = shortLabel(lowWeek);

	// Spread % between peak and low week
	const spread = peakWeek?.amount > 0
		? Math.round(((peakWeek.amount - (lowWeek?.amount ?? 0)) / peakWeek.amount) * 100)
		: 0;

	// Month-end trend direction
	const midIdx   = Math.floor(weeks.length / 2);
	const lastAmt  = weeks[weeks.length - 1]?.amount ?? 0;
	const midAmt   = weeks[midIdx]?.amount ?? 0;
	const trendDir = lastAmt < midAmt ? "eased toward month-end" : "stayed elevated through month-end";

	const isFirst = month?.isFirstMonth === true;
	const pct     = month?.percentage_change ?? 0;   // raw % from API
	const saved   = !isFirst && (month?.trendUp ?? pct < 0); // cost decreased = good

	// Build insights matching web getInsights() logic exactly
	const insights = (() => {
		if (!hasWeeks) return [];
		const list = [];

		// Icon size used in insight cards
		const SZ = 18;

		// 1. Peak — always shown  (type:"warn" → amber)
		// PeakEnergyIcon: size + color
		list.push({
			renderIcon: (color) => <PeakEnergyIcon size={SZ} color={color} />,
			type:  "warn",
			label: `Peak — ${peakShort}`,
			text:  `${fmtAmount(peakWeek.amount, sym)} was highest (${Number(peakWeek.total_kwh).toFixed(2)} kWh), ${Math.round((peakWeek.amount / amountNum) * 100)}% of monthly spend.`,
		});

		// 2. Efficient — skip if Week 1 or same as peak  (type:"ok" → green)
		// AiEfficiencyicon native: width + height + color
		const isFirstWeek  = lowShort === "Week 1";
		const isSameAsPeak = lowShort === peakShort;
		if (!isFirstWeek && !isSameAsPeak) {
			list.push({
				renderIcon: (color) => <AiEfficiencyicon width={SZ} height={SZ} color={color} />,
				type:  "ok",
				label: `Efficient — ${lowShort}`,
				text:  `${fmtAmount(lowWeek.amount, sym)} lowest (${Number(lowWeek.total_kwh).toFixed(2)} kWh). ${spread}% gap vs peak week shows scheduling room.`,
			});
		}

		// 3. Trend — only for non-first months  (type:"info" → blue)
		// TrendIcon native: size + arrowColor + barColor
		if (!isFirst) {
			list.push({
				renderIcon: (color) => <TrendIcon size={SZ} arrowColor={color} barColor={color} />,
				type:  "info",
				label: "Trend",
				text:  `Costs ${trendDir}. ${saved ? `Lower by ${Math.abs(pct).toFixed(1)}% vs ${month?.vs ?? "prev"}.` : `Higher by ${Math.abs(pct).toFixed(1)}% vs ${month?.vs ?? "prev"}.`}`,
			});
		}

		return list;
	})();
	const accentColor = isFirst ? t.primaryBrand : saved ? "#059669" : "#dc2626";

	if (loading)
		return (
			<View style={{ padding: 20, gap: 12 }}>
				{[1, 2, 3].map((i) => (
					<View
						key={i}
						style={{
							height: 56,
							borderRadius: 12,
							backgroundColor: t.card2 ?? "#f3f4f6",
							opacity: 0.7,
						}}
					/>
				))}
			</View>
		);
	return (
		<ScrollView
			showsVerticalScrollIndicator={false}
			contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 14 }}
		>
			{/* ── Hero card ── */}
			<View
				style={[
					detailS.heroCard,
					{
						backgroundColor: isDark ? "rgba(201,163,95,0.08)" : "rgba(201,163,95,0.06)",
						borderColor: isDark ? "rgba(201,163,95,0.22)" : "rgba(201,163,95,0.2)",
					},
				]}
			>
				<View style={{ flex: 1 }}>
					<Text style={[detailS.heroLabel, { color: t.textSecondary }]}>TOTAL COST</Text>
					<Text style={[detailS.heroAmount, { color: t.textPrimary ?? t.text }]}>
						{fmtAmount(amountNum, sym)}
					</Text>
				</View>
				{isFirst ? (
					<View
						style={[
							detailS.badge,
							{ backgroundColor: `${t.primaryBrand}18`, borderColor: `${t.primaryBrand}33` },
						]}
					>
						<Text style={[detailS.badgeText, { color: t.primaryBrand }]}>Baseline</Text>
					</View>
				) : (
					<View
						style={[
							detailS.badge,
							{
								backgroundColor: saved ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.1)",
								borderColor: saved ? "rgba(16,185,129,0.25)" : "rgba(239,68,68,0.2)",
							},
						]}
					>
						<Text style={[detailS.badgeText, { color: accentColor }]}>
							{pct < 0 ? "" : "+"}{Number(pct).toFixed(1)}%
						</Text>
					</View>
				)}
			</View>

			{/* ── Stats row ── */}
			<View style={detailS.statsRow}>
				{[
					{
						label: "Total Energy",
						value: `${Number(kwhNum).toFixed(2)} kWh`,
						sub: "As of now",
					},
					{
						label: "Peak Week",
						value: hasWeeks ? fmtAmount(peakWeek.amount, sym) : "—",
						sub: hasWeeks ? peakWeek.label?.split(" ").slice(0, 2).join(" ") ?? "—" : "no data",
					},
					{
						label: "Weekly Avg",
						value: hasWeeks ? fmtAmount(avgAmt, sym) : "—",
						sub: hasWeeks ? `${weeks.length}-week mean` : "no data",
					},
				].map((s) => (
					<View
						key={s.label}
						style={[
							detailS.statCard,
							{
								backgroundColor: t.background ?? t.card2,
								borderColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)",
							},
						]}
					>
						<Text style={[detailS.statLabel, { color: t.textSecondary }]}>
							{s.label.toUpperCase()}
						</Text>
						<Text style={[detailS.statValue, { color: t.textPrimary ?? t.text }]}>{s.value}</Text>
						<Text style={[detailS.statSub, { color: t.textSecondary }]}>{s.sub}</Text>
					</View>
				))}
			</View>

			{/* ── Weekly bar chart ── */}
			<View
				style={[
					detailS.section,
					{ borderColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)" },
				]}
			>
				<Text style={[detailS.sectionLabel, { color: t.textSecondary }]}>
					WEEKLY COST BREAKDOWN
				</Text>
				{hasWeeks ? (
					<Svg width={SCREEN_W - 64} height={140}>
						{weeks.map((w, i) => {
							const barW = (SCREEN_W - 64) / weeks.length - 8;
							const barH = maxAmt > 0 ? Math.max(4, (w.amount / maxAmt) * 100) : 4;
							const x = i * ((SCREEN_W - 64) / weeks.length) + 4;
							const isPeak = w.amount === maxAmt;
							return (
								<G key={i}>
									<Rect
										x={x}
										y={140 - barH - 20}
										width={barW}
										height={barH}
										rx={4}
										fill={isPeak ? t.primaryBrand : `${t.primaryBrand}66`}
									/>
									<SvgText
										x={x + barW / 2}
										y={138}
										textAnchor="middle"
										fontSize="9"
										fill={t.textSecondary}
									>{`W${i + 1}`}</SvgText>
								</G>
							);
						})}
					</Svg>
				) : (
					<View style={detailS.noData}>
						<Text style={{ fontSize: 28, marginBottom: 6 }}>📊</Text>
						<Text style={[detailS.noDataText, { color: t.textSecondary }]}>
							Weekly breakdown not available
						</Text>
					</View>
				)}
			</View>

			{/* ── Key insights ── */}
			{insights.length > 0 && (
				<View
					style={[
						detailS.section,
						{ borderColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)" },
					]}
				>
					<Text style={[detailS.sectionLabel, { color: t.textSecondary }]}>KEY INSIGHTS</Text>
					{insights.map((ins, i) => {
						// Same bg+colour map as web insightBg / insightColor
						const iconBg = ins.type === "warn"
							? (isDark ? "rgba(251,191,36,0.12)" : "#FEF3C7")
							: ins.type === "ok"
							? (isDark ? "rgba(52,211,153,0.12)"  : "#D1FAE5")
							: (isDark ? "rgba(96,165,250,0.12)"  : "#DBEAFE");

						const iconColor = ins.type === "warn"
							? (isDark ? "#fbbf24" : "#D97706")
							: ins.type === "ok"
							? (isDark ? "#34d399" : "#059669")
							: (isDark ? "#60a5fa" : "#2563EB");

						return (
							<View key={i} style={[detailS.insightRow, { backgroundColor: t.background ?? t.card2 }]}>
								<View style={[detailS.insightIcon, { backgroundColor: iconBg }]}>
									{ins.renderIcon?.(iconColor)}
								</View>
								<View style={{ flex: 1 }}>
									<Text style={[detailS.insightLabel, { color: t.textPrimary ?? t.text }]}>
										{ins.label}
									</Text>
									<Text style={[detailS.insightText, { color: t.textSecondary }]}>{ins.text}</Text>
								</View>
							</View>
						);
					})}
				</View>
			)}
		</ScrollView>
	);
};

const detailS = StyleSheet.create({
	heroCard: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		borderRadius: 14,
		padding: 14,
		borderWidth: 1,
	},
	heroLabel: {
		fontSize: 9,
		fontWeight: "700",
		letterSpacing: 0.6,
		textTransform: "uppercase",
		marginBottom: 4,
	},
	heroAmount: { fontSize: 26, fontWeight: "900", letterSpacing: -0.8, lineHeight: 30 },
	badge: {
		paddingHorizontal: 9,
		paddingVertical: 4,
		borderRadius: 99,
		borderWidth: 1,
		alignSelf: "flex-start",
	},
	badgeText: { fontSize: 11, fontWeight: "700" },
	statsRow: { flexDirection: "row", gap: 8 },
	statCard: { flex: 1, borderRadius: 10, padding: 10, borderWidth: 1 },
	statLabel: { fontSize: 8, fontWeight: "700", letterSpacing: 0.5, marginBottom: 4 },
	statValue: { fontSize: 14, fontWeight: "900", letterSpacing: -0.3 },
	statSub: { fontSize: 9, marginTop: 2 },
	section: { borderRadius: 12, borderWidth: 1, padding: 12 },
	sectionLabel: {
		fontSize: 9,
		fontWeight: "700",
		letterSpacing: 0.8,
		textTransform: "uppercase",
		marginBottom: 10,
	},
	noData: { alignItems: "center", paddingVertical: 20 },
	noDataText: { fontSize: 12, textAlign: "center" },
	insightRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: 10,
		borderRadius: 10,
		padding: 10,
		marginBottom: 8,
	},
	insightIcon: {
		width: 32,
		height: 32,
		borderRadius: 9,
		alignItems: "center",
		justifyContent: "center",
	},
	insightLabel: { fontSize: 12, fontWeight: "700", marginBottom: 2 },
	insightText: { fontSize: 11, lineHeight: 16 },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function CostSavings({ navigation }) {
	const { theme } = useTheme();
	const t = theme.colors;
	const isDark = theme.mode === "dark";

	const userId = useSelector((s) => s.user_state.user_id || s.user_state.profileInfo?._id);
	const sharedInfo = useSelector((s) => s.user_state.shareScreen);

	const { data, loading, refetch } = useDashboardData({
		userId,
		sharedInfo,
		sections: [DASHBOARD_SECTIONS.COST_SAVINGS],
	});

	const costData = data?.costSavings;
	const [configOpen, setConfigOpen] = useState(false);
	const [detailOpen, setDetailOpen] = useState(false);
	const [selected, setSelected] = useState(null);
	const [selectedMonth, setSelectedMonth] = useState(null);

	const MONTH_NAMES_ORDER = ["January","February","March","April","May","June","July","August","September","October","November","December"];

	const months = useMemo(() => {
		if (!Array.isArray(costData)) return [];

		const filtered = costData.filter(
			(item) => (item.amount_raw ?? parseFloat(String(item.amount ?? "0").replace(/[^0-9.]/g, "")) ?? 0) > 0,
		);

		// Sort descending — current/newest month first
		const sorted = [...filtered].sort((a, b) => {
			if (b.year !== a.year) return b.year - a.year;
			const aM = MONTH_NAMES_ORDER.indexOf(a.month ?? "") + 1;
			const bM = MONTH_NAMES_ORDER.indexOf(b.month ?? "") + 1;
			return bM - aM;
		});

		// isFirstMonth = chronologically earliest month (displayed last)
		const minYear  = Math.min(...sorted.map((m) => m.year ?? 0));
		const minMonth = Math.min(...sorted.filter((m) => m.year === minYear).map((m) => MONTH_NAMES_ORDER.indexOf(m.month ?? "") + 1));

		return sorted.map((item) => {
			const mIdx = MONTH_NAMES_ORDER.indexOf(item.month ?? "") + 1;
			return { ...item, isFirstMonth: item.year === minYear && mIdx === minMonth };
		});
	}, [costData]);

	const noConfig = costData === null;

	// Configure icon for header right slot
	const ConfigureHeaderBtn = () => (
		<TouchableOpacity
			{...elementProps("CostSavings_ConfigureHeader_Button")}
			onPress={() => setConfigOpen(true)}
			activeOpacity={0.75}
			hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
			style={[
				styles.headerConfigBtn,
				{
					borderColor: isDark ? "rgba(201,163,95,0.4)" : "rgba(201,163,95,0.55)",
					backgroundColor: isDark ? "rgba(201,163,95,0.12)" : "rgba(201,163,95,0.1)",
				},
			]}
		>
			<SettingsIcon color={isDark ? "rgba(255,220,130,0.9)" : "#7a500a"} height={14} />
		</TouchableOpacity>
	);

	const openDetail = useCallback((item, i) => {
		setSelected(i);
		setSelectedMonth(item);
		setDetailOpen(true);
	}, []);

	return (
		<SafeAreaView
			{...elementProps("CostSavings_Container")}
			style={[styles.safe, { backgroundColor: t.background }]}
		>
			<HeaderComponent
				navigation={navigation}
				title="Cost Savings"
				menuAvailable={false}
				Component={ConfigureHeaderBtn}
			/>

			{/* Fixed layout — hero on top, card fills the rest */}
			<View style={styles.body}>
				{!noConfig && Array.isArray(costData) && (
					<View style={styles.heroPad}>
						<HeroBanner months={months} />
					</View>
				)}

				{/* Card fills remaining height */}
				<View style={[styles.listCard, {
					backgroundColor: t.card1,
					borderColor: isDark ? "rgba(201,163,95,0.22)" : "rgba(201,163,95,0.18)",
				}]}>
					{/* Card header — fixed */}
					<View style={[styles.listCardHeader, { borderBottomColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)" }]}>
						<Text style={[styles.listCardTitle, { color: t.textPrimary ?? t.text }]}>
							Monthly Records
						</Text>
						<Text style={[styles.listCardSub, { color: t.textSecondary }]}>
							{loading ? "Loading…" : `${months.length} month${months.length !== 1 ? "s" : ""}`}
						</Text>
					</View>

					{/* Scrollable content */}
					{loading ? (
						<View style={{ padding: 12 }}>
							<Skeleton theme={theme} />
						</View>
					) : noConfig ? (
						<NoConfigState theme={theme} isDark={isDark} onConfigure={() => setConfigOpen(true)} />
					) : months.length === 0 ? (
						<View style={styles.emptyWrap}>
							<Text style={[styles.emptyTitle, { color: t.textPrimary ?? t.text }]}>No data yet</Text>
							<Text style={[styles.emptyDesc, { color: t.textSecondary }]}>
								Savings data will appear once your tariff is active.
							</Text>
						</View>
					) : (
						<ScrollView
							showsVerticalScrollIndicator={false}
							contentContainerStyle={{ padding: 10 }}
							scrollbarWidth="thin"
						>
							{months.map((item, i) => (
								<MonthCard
									key={i}
									month={item}
									selected={selected === i}
									onPress={() => openDetail(item, i)}
									onOpen={() => openDetail(item, i)}
									theme={theme}
								/>
							))}
							<View style={{ height: 16 }} />
						</ScrollView>
					)}
				</View>
			</View>

			{/* Month detail bottom sheet — title aligns month+year with close button */}
			<BottomPopup
				open={detailOpen}
				onClose={() => {
					setDetailOpen(false);
					setSelected(null);
				}}
				title={
					selectedMonth
						? `${selectedMonth?.month}${selectedMonth?.year ? ` ${selectedMonth.year}` : ""}`
						: ""
				}
				maxHeight={0.88}
			>
				{selectedMonth && (
					<MonthDetailSheet
						month={selectedMonth}
						userId={userId}
						sharedInfo={sharedInfo}
						t={t}
						isDark={isDark}
						theme={theme}
					/>
				)}
			</BottomPopup>

			{/* Cost config bottom sheet */}
			<BottomPopup
				open={configOpen}
				onClose={() => setConfigOpen(false)}
				showHandle={false}
				showClose={false}
			>
				<CostConfigSheet
					selectedMonth={selectedMonth}
					onClose={() => setConfigOpen(false)}
					onSaved={() => {
						setConfigOpen(false);
						refetch?.();
					}}
				/>
			</BottomPopup>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safe: { flex: 1 },
	body: { flex: 1, paddingHorizontal: 16, paddingTop: 8, display: "flex", flexDirection: "column" },
	heroPad: { marginBottom: 10 },
	list: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 10 }, // kept for reference
	headerConfigBtn: {
		width: 34,
		height: 34,
		borderRadius: 10,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	emptyWrap:  { alignItems: "center", paddingTop: 48, gap: 8 },
	emptyTitle: { fontSize: 15, fontWeight: "700" },
	emptyDesc:  { fontSize: 12, textAlign: "center", lineHeight: 18, paddingHorizontal: 32 },
	// Card wrapper for month list — matches web's card1 background
	listCard: {
		flex: 1,
		borderRadius: 16,
		borderWidth: 1,
		overflow: "hidden",
		display: "flex",
		flexDirection: "column",
	},
	listCardHeader: {
		paddingHorizontal: 16,
		paddingVertical: 12,
		borderBottomWidth: 0.5,
		borderBottomColor: "rgba(0,0,0,0.08)",
	},
	listCardTitle: { fontSize: 13, fontWeight: "700", letterSpacing: -0.2 },
	listCardSub:   { fontSize: 10, marginTop: 1 },
});
