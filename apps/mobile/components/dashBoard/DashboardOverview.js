// components/dashBoard/new/DashboardOverview.js
import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
	useTheme,
	elementProps,
	PowerOnIcon,
	PowerOffIcon,
	ShieldAlertIcon,
	EnergyIcon,
	MoneyIcon,
	ConnectivityIcon,
	TrendUpIcon,
	TrendDownIcon,
	InfoIcon,
} from "@packages/shared";
import LinearGradient from "react-native-linear-gradient";
import TooltipShell from "./TooltipShell";
import {
	TooltipFootnote,
	TooltipRow,
	TooltipTitle,
	TooltipStatGrid,
	TooltipBar,
} from "./TooltipPrimitive";
import useTooltipState from "../../hooks/useTooltipState";
import RefreshIndicator from "./RefreshIndicator";

const { width: SCREEN_W } = Dimensions.get("window");

// ─── Color tokens ─────────────────────────────────────────────────────────────
const TOKEN_COLORS = {
	green: { icon: "#4CAF50", bg: "rgba(76,175,80,0.12)" },
	red: { icon: "#D92D20", bg: "rgba(217,45,32,0.10)" },
	yellow: { icon: "#D97706", bg: "rgba(217,119,6,0.12)" },
	blue: { icon: "#2B7FFF", bg: "rgba(43,127,255,0.10)" },
	purple: { icon: "#9C27B0", bg: "rgba(156,39,176,0.10)" },
	amber: { icon: "#C8922A", bg: "rgba(201,146,42,0.10)" },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (v) => (v === null || v === undefined ? "--" : String(v));
const fmtPct = (v) => (v === null || v === undefined ? "--" : `${v}%`);

// Derives badge direction:
//   "up"   → value increased  (green arrow up)
//   "down" → value decreased  (red arrow down)
//   "flat" → no change / unknown  (grey dash, no icon)
const resolveDirection = (badge, isUp) => {
	if (!badge || badge === "—" || badge === "--" || badge === "0%" || badge === "0")
		return "flat";
	return isUp ? "up" : "down";
};

const buildChips = (overview, energy, costSavings) => {
	const d = overview ?? {};
	const energyUnit = energy?.unit === "Units" ? "kWh" : energy?.unit ?? "kWh";

	// Energy direction
	const energyDir = energy?.direction ?? "flat";

	// Derive energy cost from cost savings API data (most recent month first)
	const costMonths = Array.isArray(costSavings)
		? costSavings.filter((m) => (m.amount_raw ?? 0) > 0)
		: [];
	const latestCost = costMonths[0];
	const prevCost = costMonths[1];
	const costValue = latestCost ? latestCost.amount_raw ?? 0 : d.energyCost ?? 0;
	const prevCostVal = prevCost ? prevCost.amount_raw ?? 0 : d.energyCostLastMonth ?? 0;
	const costIsDown = costValue < prevCostVal && prevCostVal > 0;
	const costPct =
		prevCostVal > 0
			? `${Math.abs(((costValue - prevCostVal) / prevCostVal) * 100).toFixed(1)}%`
			: "—";
	const costFmt =
		costValue > 0 ? `₹${costValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}` : "--";

	return [
		{
			key: "poweredOn",
			label: "Powered ON",
			value: fmt(d.poweredOn),
			Icon: PowerOnIcon,
			badge: fmtPct(d.percentages?.on),
			context: "of total appliances",
			colorToken: "green",
			direction: "up",
			tooltipData: {
				on: d.poweredOn,
				off: d.poweredOff,
				total: d.totalAppliances,
				pct: d.percentages?.on,
			},
		},
		{
			key: "poweredOff",
			label: "Powered OFF",
			value: fmt(d.poweredOff),
			badge: fmtPct(d.percentages?.off),
			context: "of total appliances",
			colorToken: "yellow",
			direction: "down",
			Icon: PowerOffIcon,
			tooltipData: {
				on: d.poweredOn,
				off: d.poweredOff,
				total: d.totalAppliances,
				pct: d.percentages?.off,
			},
		},
		{
			key: "critical",
			label: "Critical Devices",
			value: fmt(d.critical),
			badge: fmtPct(d.percentages?.critical),
			context: "of total devices",
			colorToken: "red",
			direction: "down",
			Icon: ShieldAlertIcon,
			tooltipData: {
				critical: d.critical,
				total: d.totalDevices,
				pct: d.percentages?.critical,
				connected: d.connected,
			},
		},
		{
			key: "energy",
			label: "Energy Consumed",
			value: energy?.thisMonth != null ? `${energy.thisMonth} ${energyUnit}` : "--",
			badge: energy?.changePct != null ? `${energy.changePct}%` : "—",
			context:
				energyDir === "flat"
					? "no change vs last month"
					: energyDir === "down"
					? "less than last month"
					: "more than last month",
			colorToken: "green",
			direction: energyDir,
			Icon: EnergyIcon,
			tooltipData: {
				thisMonth: energy?.thisMonth,
				lastMonth: energy?.lastMonth,
				unit: energyUnit,
				direction: energyDir,
				changePct: energy?.changePct,
			},
		},
		{
			key: "cost",
			label: "Energy Cost",
			value: costFmt,
			badge: costPct,
			context: costIsDown
				? "less than last month"
				: prevCostVal > 0
				? "more than last month"
				: "this month",
			colorToken: "amber",
			direction: costIsDown ? "down" : prevCostVal > 0 ? "up" : "flat",
			Icon: MoneyIcon,
			tooltipData: {
				current: costValue,
				prev: prevCostVal,
				isDown: costIsDown,
				pct: costPct,
				month: latestCost?.label ?? latestCost?.month,
			},
		},
		{
			key: "connectivity",
			label: "Connectivity",
			value: fmt(d.connected),
			badge: fmtPct(d.percentages?.connectivity),
			context: "connected to server",
			colorToken: "green",
			direction: "up",
			Icon: ConnectivityIcon,
			tooltipData: {
				connected: d.connected,
				total: d.totalDevices,
				pct: d.percentages?.connectivity,
				notConnected: (d.totalDevices ?? 0) - (d.connected ?? 0),
			},
		},
	];
};

// ─── Mini bar sparkline ───────────────────────────────────────────────────────
const MiniBars = ({ isDark }) => {
	const heights = [6, 10, 8, 13, 9, 16, 12];
	const color = isDark ? "rgba(200,146,42,0.55)" : "#C8922A";
	return (
		<View style={styles.miniBarsRow}>
			{heights.map((h, i) => (
				<View
					key={i}
					style={[styles.miniBar, { height: h, backgroundColor: color, opacity: 0.38 + i * 0.09 }]}
				/>
			))}
		</View>
	);
};

// ─── Live badge ───────────────────────────────────────────────────────────────
const LiveBadge = () => {
	const pulse = useRef(new Animated.Value(1)).current;
	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(pulse, { toValue: 1.5, duration: 700, useNativeDriver: true }),
				Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
			]),
		).start();
	}, []);
	return (
		<View style={styles.liveBadge}>
			<Animated.View style={[styles.liveDot, { transform: [{ scale: pulse }] }]} />
			<Text style={styles.liveBadgeText}>Live</Text>
		</View>
	);
};

// ─── Hero "Total Devices" card ────────────────────────────────────────────────
const TotalDevicesCard = ({ overview, isDark }) => {
	const orbScale = useRef(new Animated.Value(1)).current;
	const ring1Opacity = useRef(new Animated.Value(0.6)).current;
	const ring2Opacity = useRef(new Animated.Value(0.3)).current;

	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(orbScale, { toValue: 1.12, duration: 1600, useNativeDriver: true }),
				Animated.timing(orbScale, { toValue: 1, duration: 1600, useNativeDriver: true }),
			]),
		).start();
		Animated.loop(
			Animated.sequence([
				Animated.timing(ring1Opacity, { toValue: 0.15, duration: 1400, useNativeDriver: true }),
				Animated.timing(ring1Opacity, { toValue: 0.6, duration: 1400, useNativeDriver: true }),
			]),
		).start();
		Animated.loop(
			Animated.sequence([
				Animated.timing(ring2Opacity, { toValue: 0.6, duration: 1400, useNativeDriver: true }),
				Animated.timing(ring2Opacity, { toValue: 0.15, duration: 1400, useNativeDriver: true }),
			]),
		).start();
	}, []);

	const orbColors = isDark
		? ["rgba(232,184,75,0.55)", "rgba(180,130,40,0.28)", "rgba(140,100,30,0.08)", "transparent"]
		: ["rgba(255,215,100,0.85)", "rgba(232,184,75,0.5)", "rgba(201,146,42,0.18)", "transparent"];
	const ringColor = isDark ? "rgba(201,146,42,0.45)" : "rgba(201,146,42,0.55)";

	return (
		<View
			style={[
				styles.heroCard,
				{
					backgroundColor: isDark ? "#1A150A" : "#FDF8EF",
					borderColor: isDark ? "rgba(201,163,95,0.18)" : "rgba(201,163,95,0.38)",
				},
			]}
			{...elementProps("DashboardOverview_TotalDevices")}
		>
			<View style={styles.heroDecoClip} pointerEvents="none">
				<Animated.View
					pointerEvents="none"
					style={[styles.heroOrbWrap, { transform: [{ scale: orbScale }] }]}
				>
					<LinearGradient
						colors={orbColors}
						style={styles.heroOrbGradient}
						start={{ x: 0.3, y: 0.3 }}
						end={{ x: 1, y: 1 }}
					/>
				</Animated.View>
				<Animated.View
					pointerEvents="none"
					style={[
						styles.heroRing,
						{ top: -16, right: -16, width: 80, height: 80, borderRadius: 40 },
						{ borderColor: ringColor, opacity: ring1Opacity },
					]}
				/>
				<Animated.View
					pointerEvents="none"
					style={[
						styles.heroRing,
						{ top: -28, right: -28, width: 106, height: 106, borderRadius: 53 },
						{ borderColor: ringColor, opacity: ring2Opacity },
					]}
				/>
			</View>
			<View style={styles.heroTopRow}>
				<Text style={[styles.heroLabel, { color: isDark ? "rgba(201,163,95,0.75)" : "#7C5A1E" }]}>
					Total Devices
				</Text>
			</View>
			<View style={styles.heroNumberRow}>
				<Text style={[styles.heroNumber, { color: isDark ? "#F0D898" : "#3D2A00" }]}>
					{overview ? fmt(overview.totalDevices) : "--"}
				</Text>
				<Text
					style={[styles.heroNumberUnit, { color: isDark ? "rgba(201,163,95,0.6)" : "#A07830" }]}
				>
					{overview?.totalDevices === 1 ? "device" : "devices"}
				</Text>
			</View>
			<LinearGradient
				colors={
					isDark
						? ["rgba(201,146,42,0.45)", "rgba(201,146,42,0.08)", "transparent"]
						: ["rgba(201,146,42,0.55)", "rgba(201,146,42,0.12)", "transparent"]
				}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 0 }}
				style={styles.heroDivider}
			/>
			<View style={styles.heroBottomRow}>
				<View style={styles.heroBottomLeft}>
					<Text style={[styles.heroApplianceCount, { color: isDark ? "#F0D898" : "#3D2A00" }]}>
						{overview ? fmt(overview.totalAppliances) : "--"}
					</Text>
					<Text
						style={[
							styles.heroApplianceSub,
							{ color: isDark ? "rgba(201,163,95,0.55)" : "#A07830" },
						]}
					>
						{overview?.totalAppliances === 1 ? " appliance" : " appliances"} across all locations
					</Text>
				</View>
				<MiniBars isDark={isDark} />
			</View>
		</View>
	);
};

// ─── Change badge ─────────────────────────────────────────────────────────────
// direction: "up" | "down" | "flat"
//   up   → green arrow + text
//   down → red arrow + text
//   flat → grey "—" text, no icon, no tinted background
const ChangeBadge = ({ param, direction, text }) => {
	if (direction === "flat") {
		return (
			<View style={[styles.changeBadge, { backgroundColor: "rgba(0,0,0,0.05)" }]}>
				<Text style={[styles.changeBadgeText, { color: "#9CA3AF" }]}>—</Text>
			</View>
		);
	}
	const showTrendIcon = param == "energy" || param == "cost";
	const isUp = direction === "up";
	const color = isUp ? "#4CAF50" : "#D92D20";
	const bg = isUp ? "rgba(76,175,80,0.12)" : "rgba(217,45,32,0.10)";

	return (
		<View style={[styles.changeBadge, { backgroundColor: bg }]}>
			{showTrendIcon &&
				(isUp ? (
					<TrendUpIcon height={8} color={color} />
				) : (
					<TrendDownIcon height={11} color={color} />
				))}
			<Text style={[styles.changeBadgeText, { color }]}>{text}</Text>
		</View>
	);
};

const getRNPalette = (isDark) => ({
	bg: isDark ? "#0E0E10" : "#FFFFFF",
	border: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
	title: isDark ? "#FFFFFF" : "#1A1A1A",
	text: isDark ? "rgba(255,255,255,0.55)" : "#6B7280",
	mute: isDark ? "rgba(255,255,255,0.4)" : "#9CA3AF",
	divider: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
	statBg: isDark ? "rgba(255,255,255,0.06)" : "#F9F9F9",
	barTrack: isDark ? "rgba(255,255,255,0.1)" : "#E5E7EB",
	footnote: isDark ? "rgba(255,255,255,0.38)" : "#9CA3AF",
});

// ─── Rich tooltip content — matches web per-chip breakdowns ──────────────────
const RichTooltipContent = ({ chip, palette, c }) => {
	const d = chip.tooltipData ?? {};
	const fmt = (v) => (v == null ? "--" : String(v));

	switch (chip.key) {
		case "poweredOn":
		case "poweredOff": {
			const isOn = chip.key === "poweredOn";
			return (
				<>
					<TooltipTitle title={`Power state — ${d.total ?? 0} appliances`} palette={palette} />
					<TooltipStatGrid
						stats={[
							{ value: fmt(d.on), label: "Powered ON", color: "#4CAF50" },
							{ value: fmt(d.off), label: "Powered OFF", color: "#D97706" },
						]}
						palette={palette}
					/>
					<TooltipBar
						label={isOn ? "ON ratio" : "OFF ratio"}
						pct={d.pct ?? 0}
						color={isOn ? "#4CAF50" : "#D97706"}
						palette={palette}
					/>
					<TooltipFootnote
						text={`${isOn ? d.on : d.off} out of ${d.total ?? 0} appliances are ${
							isOn ? "active" : "switched off"
						}`}
						palette={palette}
					/>
				</>
			);
		}
		case "critical":
			return (
				<>
					<TooltipTitle title="Critical Devices" palette={palette} />
					<TooltipStatGrid
						stats={[
							{ value: fmt(d.critical), label: "Critical", color: "#D92D20" },
							{ value: fmt(d.total), label: "Total devices", color: palette.title },
						]}
						palette={palette}
					/>
					<TooltipBar
						label="Critical ratio"
						pct={d.total > 0 ? Math.round((d.critical / d.total) * 100) : 0}
						color="#D92D20"
						palette={palette}
					/>
					<TooltipRow
						noBorder
						label="Status"
						value="Not connected for 24+ hrs"
						dot="#D92D20"
						valueColor="#D92D20"
						palette={palette}
					/>
					<TooltipFootnote
						text="A device becomes critical when it hasn't connected to the server for more than 24 hours. The device may be switched off, not connected to the internet, or need to be checked."
						palette={palette}
					/>
				</>
			);
		case "energy":
			return (
				<>
					<TooltipTitle title="Energy consumption" palette={palette} />
					<TooltipStatGrid
						stats={[
							{
								value: d.thisMonth != null ? `${d.thisMonth} ${d.unit}` : "--",
								label: "This month",
								color: "#4CAF50",
							},
							{
								value: d.lastMonth != null ? `${d.lastMonth} ${d.unit}` : "--",
								label: "Last month",
								color: palette.mute,
							},
						]}
						palette={palette}
					/>
					<TooltipFootnote
						text={
							d.direction === "down"
								? `↓ ${d.changePct ?? 0}% less than last month`
								: d.direction === "up"
								? `↑ ${d.changePct ?? 0}% more than last month`
								: "No change vs last month"
						}
						palette={palette}
					/>
				</>
			);
		case "cost":
			return (
				<>
					<TooltipTitle title="Energy cost" palette={palette} />
					<TooltipStatGrid
						stats={[
							{
								value:
									d.current > 0
										? `₹${d.current.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
										: "--",
								label: d.month ?? "This month",
								color: "#C8922A",
							},
							{
								value:
									d.prev > 0
										? `₹${d.prev.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
										: "--",
								label: "Last month",
								color: palette.mute,
							},
						]}
						palette={palette}
					/>
					<TooltipFootnote
						text={
							d.prev > 0
								? d.isDown
									? `Cost decreased by ${d.pct}`
									: `Cost increased by ${d.pct}`
								: "First month of tracking"
						}
						palette={palette}
					/>
				</>
			);
		case "connectivity":
			return (
				<>
					<TooltipTitle title={`Connectivity — ${d.total ?? 0} devices`} palette={palette} />
					<TooltipStatGrid
						stats={[
							{ value: fmt(d.connected), label: "Online", color: "#4CAF50" },
							{ value: fmt(d.notConnected), label: "Offline", color: "#D92D20" },
						]}
						palette={palette}
					/>
					<TooltipBar label="Connected ratio" pct={d.pct ?? 0} color="#4CAF50" palette={palette} />
					<TooltipFootnote
						text={`${d.connected ?? 0} out of ${d.total ?? 0} devices are reachable`}
						palette={palette}
					/>
				</>
			);
		default:
			return (
				<>
					<TooltipTitle title={chip.label} palette={palette} />
					<TooltipRow noBorder label="Value" value={chip.value} palette={palette} />
					<TooltipFootnote text={chip.context} palette={palette} />
				</>
			);
	}
};

// ─── Single stat chip ─────────────────────────────────────────────────────────
const StatChip = ({ chip, theme, isDark, chipW }) => {
	const c = TOKEN_COLORS[chip.colorToken] ?? TOKEN_COLORS.amber;
	const tooltip = useTooltipState();
	const palette = getRNPalette(isDark);

	return (
		<>
			<TooltipShell
				visible={tooltip.visible}
				position={tooltip.position}
				onClose={tooltip.hide}
				palette={palette}
			>
				<RichTooltipContent chip={chip} palette={palette} c={c} />
			</TooltipShell>

			<View
				style={[
					styles.statChip,
					{
						width: chipW,
						backgroundColor: isDark ? theme.colors.card1 : "#FFFFFF",
						shadowColor: isDark ? "#000" : "rgba(160,110,30,0.15)",
					},
				]}
				{...elementProps(`StatCard_${chip.key}`)}
			>
				{/* ── Top group: icon row + value + label ── */}
				<View>
					<View
						style={{
							flexDirection: "row",
							alignItems: "center",
							justifyContent: "space-between",
							marginBottom: 8,
						}}
					>
						<View style={[styles.statIconBg, { backgroundColor: c.bg, marginBottom: 0 }]}>
							<chip.Icon height={16} color={c.icon} />
						</View>
						<TouchableOpacity
							ref={tooltip.ref}
							onPress={tooltip.toggle}
							hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
							style={[
								styles.infoBtn,
								{ backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)" },
							]}
						>
							<InfoIcon
								width={13}
								height={13}
								color={isDark ? "rgba(255,255,255,0.55)" : "#9CA3AF"}
							/>
						</TouchableOpacity>
					</View>

					<Text
						style={[styles.statValue, { color: isDark ? "#FFFFFF" : "#1A1A1A" }]}
						numberOfLines={1}
					>
						{chip.value}
					</Text>
					<Text style={[styles.statLabel, { color: theme.colors.textSecondary }]} numberOfLines={1}>
						{chip.label}
					</Text>
				</View>

				{/* ── Bottom group: badge + context — pinned to bottom ── */}
				<View style={styles.statFooter}>
					<ChangeBadge param={chip.key} direction={chip.direction} text={chip.badge} />
					<Text
						style={[styles.statContext, { color: theme.colors.textSecondary }]}
						numberOfLines={1}
					>
						{chip.context}
					</Text>
				</View>
			</View>
		</>
	);
};

// ─── Skeleton loader ──────────────────────────────────────────────────────────
const SkeletonCard = ({ height = 100 }) => {
	const anim = useRef(new Animated.Value(0.4)).current;
	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(anim, { toValue: 1, duration: 700, useNativeDriver: true }),
				Animated.timing(anim, { toValue: 0.4, duration: 700, useNativeDriver: true }),
			]),
		).start();
	}, []);
	return (
		<Animated.View
			style={{
				height,
				borderRadius: 16,
				backgroundColor: "rgba(201,163,95,0.22)",
				marginBottom: 8,
				opacity: anim,
			}}
		/>
	);
};
// ─── Shimmer atom ─────────────────────────────────────────────────────────────
const ShimmerBox = ({ width, height, radius = 12, delay = 0, style }) => {
	const anim = useRef(new Animated.Value(0.4)).current;
	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(anim, { toValue: 0.9, duration: 700, delay, useNativeDriver: true }),
				Animated.timing(anim, { toValue: 0.4, duration: 700, useNativeDriver: true }),
			]),
		).start();
	}, []);
	return (
		<Animated.View
			style={[
				{ width, height, borderRadius: radius, backgroundColor: "rgba(160,110,30,0.14)" },
				{ opacity: anim },
				style,
			]}
		/>
	);
};

// ─── Full skeleton matching the real layout exactly ───────────────────────────
const DashboardOverviewSkeleton = ({ chipW }) => (
	<View style={styles.container}>
		{/* Header row */}
		<View style={[styles.header, { marginBottom: 12 }]}>
			<ShimmerBox width={160} height={18} delay={0} />
			<ShimmerBox width={80} height={18} delay={80} />
		</View>

		{/* Hero card skeleton — mirrors actual heroCard layout */}
		<View
			style={{
				borderRadius: 18,
				padding: 18,
				marginBottom: 10,
				backgroundColor: "rgba(201,163,95,0.08)",
				borderWidth: 1,
				borderColor: "rgba(201,163,95,0.18)",
			}}
		>
			{/* Label row */}
			<ShimmerBox width="50%" height={13} radius={6} delay={100} style={{ marginBottom: 12 }} />
			{/* Big number */}
			<ShimmerBox width="42%" height={60} radius={10} delay={120} style={{ marginBottom: 2 }} />
			{/* Divider */}
			<ShimmerBox width="100%" height={1} radius={0} delay={140} style={{ marginVertical: 12 }} />
			{/* Bottom row */}
			<View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
				<ShimmerBox width="55%" height={20} radius={6} delay={160} />
				<ShimmerBox width={56} height={20} radius={6} delay={180} />
			</View>
		</View>

		{/* 3 rows × 2 chips — each chip matches statChip height 152px */}
		{[0, 1, 2].map((row) => (
			<View key={row} style={[styles.chipRow, { marginBottom: 10 }]}>
				<ShimmerBox width={chipW} height={152} radius={16} delay={150 + row * 60} />
				<ShimmerBox width={chipW} height={152} radius={16} delay={180 + row * 60} />
			</View>
		))}
	</View>
);
// ─── Main component ───────────────────────────────────────────────────────────
const DashboardOverview = ({ data, loading, refreshing, onRefresh, lastUpdated }) => {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";

	const overview = data?.overview;
	const energy = data?.energy;
	const costSavings = data?.costSavings;
	const chips = buildChips(overview, energy, costSavings);

	const PARENT_H_PAD = 32;
	const CHIP_GAP = 10;
	const chipW = (SCREEN_W - PARENT_H_PAD - CHIP_GAP) / 2;

	// Split into explicit rows of 2 so each card sizes to its own content
	const rows = [];
	for (let i = 0; i < chips.length; i += 2) rows.push(chips.slice(i, i + 2));

	if (loading && !data) {
		return <DashboardOverviewSkeleton chipW={chipW} />;
	}

	return (
		<View style={styles.container} {...elementProps("DashboardOverview_Container")}>
			<View style={styles.header}>
				<Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
					Dashboard Overview
				</Text>
				<RefreshIndicator
					onRefresh={onRefresh}
					refreshing={refreshing}
					lastUpdated={lastUpdated}
				/>
			</View>

			<TotalDevicesCard overview={overview} isDark={isDark} />

			<View style={styles.chipGrid}>
				{rows.map((row, ri) => (
					<View key={ri} style={styles.chipRow}>
						{row.map((chip) => (
							<StatChip key={chip.key} chip={chip} theme={theme} isDark={isDark} chipW={chipW} />
						))}
					</View>
				))}
			</View>
		</View>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: { marginTop: 12, marginBottom: 8 },
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 12,
	},
	sectionTitle: { fontSize: 16, fontWeight: "700", letterSpacing: -0.3 },

	// ── Hero card
	heroCard: {
		borderRadius: 18,
		padding: 18,
		borderWidth: 1,
		marginBottom: 10,
		shadowColor: "#C8922A",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.14,
		shadowRadius: 14,
		elevation: 4,
	},
	heroDecoClip: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		borderRadius: 18,
		overflow: "hidden",
	},
	heroOrbWrap: {
		position: "absolute",
		top: -30,
		right: -30,
		width: 110,
		height: 110,
		borderRadius: 55,
		overflow: "hidden",
	},
	heroOrbGradient: { width: "100%", height: "100%" },
	heroRing: { position: "absolute", borderWidth: 1 },
	heroTopRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 8,
	},
	heroLabel: { fontSize: 13, fontWeight: "600", letterSpacing: 0.1 },
	heroNumberRow: { flexDirection: "row", alignItems: "flex-end", gap: 6, marginBottom: 2 },
	heroNumber: { fontSize: 54, fontWeight: "800", letterSpacing: -2.5, lineHeight: 60 },
	heroNumberUnit: { fontSize: 13, fontWeight: "500", marginBottom: 6 },
	heroDivider: { height: 1, marginVertical: 12 },
	heroBottomRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	heroBottomLeft: {
		flexDirection: "row",
		alignItems: "baseline",
		flexShrink: 1,
		flexWrap: "wrap",
	},
	heroApplianceCount: { fontSize: 20, fontWeight: "700", letterSpacing: -0.5 },
	heroApplianceSub: { fontSize: 11, fontWeight: "500" },

	// ── Live badge
	liveBadge: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
		paddingHorizontal: 9,
		paddingVertical: 4,
		borderRadius: 99,
		backgroundColor: "rgba(34,197,94,0.1)",
		borderWidth: 1,
		borderColor: "rgba(34,197,94,0.25)",
	},
	liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#22c55e" },
	liveBadgeText: { fontSize: 10, fontWeight: "700", color: "#15803d" },

	// ── Mini bars
	miniBarsRow: { flexDirection: "row", alignItems: "flex-end", gap: 3 },
	miniBar: { width: 5, borderRadius: 3 },

	// ── Chip grid — stretch so all cards in a row are same height
	chipGrid: { gap: 10 },
	chipRow: { flexDirection: "row", gap: 10, alignItems: "stretch" },

	// ── Stat chip — fixed height so ALL cards are identical
	statChip: {
		borderRadius: 16,
		paddingHorizontal: 14,
		paddingTop: 14,
		paddingBottom: 14,
		height: 152,
		overflow: "hidden",
		justifyContent: "space-between",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.07,
		shadowRadius: 6,
		elevation: 2,
	},
	statIconBg: {
		width: 30,
		height: 30,
		borderRadius: 9,
		alignItems: "center",
		justifyContent: "center",
		marginBottom: 10,
	},
	statValue: { fontSize: 22, fontWeight: "700", letterSpacing: -0.5, marginBottom: 2 },
	statLabel: { fontSize: 11, fontWeight: "600", marginBottom: 8 },
	statFooter: { flexDirection: "row", alignItems: "center", gap: 5, flexWrap: "wrap" },

	// ── Change badge
	changeBadge: {
		borderRadius: 99,
		paddingHorizontal: 7,
		paddingVertical: 3,
		flexDirection: "row",
		alignItems: "center",
		gap: 3,
	},
	changeBadgeText: { fontSize: 10, fontWeight: "700" },
	statContext: { fontSize: 10, flexShrink: 1 },

	// ── Info button
	infoBtn: {
		width: 18,
		height: 18,
		borderRadius: 9,
		alignItems: "center",
		justifyContent: "center",
	},

	// ── Skeleton
	skeletonGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});

export default DashboardOverview;
