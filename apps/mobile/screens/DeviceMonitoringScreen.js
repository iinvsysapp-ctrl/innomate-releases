/**
 * DeviceMonitoringScreen — React Native
 * Full-screen layout: HeroBanner fixed at top, DeviceTable fills remaining
 * height with FlatList rows (internal scroll) + sticky header + pagination.
 */

import React, { useState, useMemo, useRef, useEffect } from "react";
import {
	View,
	Text,
	StyleSheet,
	FlatList,
	TouchableOpacity,
	SafeAreaView,
	Modal,
	Pressable,
	Animated,
	Dimensions,
	ScrollView,
	PanResponder,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import {
	elementProps,
	useTheme,
	computeInsights,
	WaveIcon,
	DASHBOARD_SECTIONS,
	getLast12MonthsEpoch,
} from "@packages/shared";
import { useSelector } from "react-redux";
import useDashboardData from "@packages/shared/src/dashboard/src/hooks/useDashboardData";
import HeaderComponent from "../components/header_component";
import Icon from "react-native-vector-icons/Ionicons";
import { IS_SMALL_SCREEN } from "../Application_Configuration_Modules/common_constants";

const SCREEN_HEIGHT = Dimensions.get("window").height;

// ─── Table config ─────────────────────────────────────────────────────────────
const COL_FLEX = [2, 2.5, 1.5, 1.6];
const COL_HEADERS = [
	{ label: "Appliance", sortKey: null },
	{ label: "Location", sortKey: null },
	{ label: "Energy", sortKey: "energy" },
	{ label: "Runtime", sortKey: "runtime" },
];
const PAGE_SIZE = 8;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatEnergy = (en) => {
	if (en == null) return "—";
	if (typeof en === "number") return `${en} kWh`;
	// Already formatted string from normalizeDeviceMonitoring (e.g. "12.5 kWh")
	if (typeof en === "string") return en || "—";
	// Object shape { value, unit, magnitude }
	const { value, unit, magnitude } = en;
	if (value == null) return "—";
	return `${value}${magnitude || ""} ${unit || "kWh"}`.trim();
};

/** Extract a raw numeric energy value from any shape */
const extractEnergyNum = (en) => {
	if (en == null) return 0;
	if (typeof en === "number") return en;
	if (typeof en === "string") {
		const n = parseFloat(en);
		return isNaN(n) ? 0 : n;
	}
	return typeof en?.value === "number" ? en.value : 0;
};

const formatLocation = (loc) => {
	if (!loc) return "—";
	if (typeof loc === "string") return loc;
	if (Array.isArray(loc)) return loc.join(" › ");
	return "—";
};

function parseRuntimeMins(str) {
	if (!str || str === "Inactive") return -1;
	const h = parseInt(str.match(/(\d+)h/)?.[1] ?? 0);
	const m = parseInt(str.match(/(\d+)m/)?.[1] ?? 0);
	return h * 60 + m;
}

function sortDevices(devices, sortKey, sortDir) {
	if (!sortKey) return devices;
	return [...devices].sort((a, b) => {
		const va = sortKey === "energy" ? a.energy ?? -1 : parseRuntimeMins(a.runtime);
		const vb = sortKey === "energy" ? b.energy ?? -1 : parseRuntimeMins(b.runtime);
		return sortDir === "asc" ? va - vb : vb - va;
	});
}
const deviceKey = (item, i) =>
	item.id != null
		? String(item.id)
		: `${item.name ?? item.appliance_name ?? "device"}-${item.device_name ?? ""}-${i}`;

// ─── HeroBanner ───────────────────────────────────────────────────────────────

const HeroBanner = ({ devices = [], loading = false }) => {
	const activeCount = devices.filter((d) => d.status === "ON").length;
	const overtimeCount = devices.filter((d) => d.alert).length;
	const totalEnergy = devices.reduce((s, d) => s + extractEnergyNum(d.energy), 0);
	// Derive unit from the first device that has string energy
	const energyUnit = (() => {
		for (const d of devices) {
			if (typeof d.energy === "string") {
				const m = d.energy.match(/[a-zA-Z]+/);
				if (m) return m[0];
			}
			if (d.energy?.unit) return d.energy.unit;
		}
		return "kWh";
	})();

	const stats = [
		{ label: "Total", value: String(devices.length), color: "#FFE57A" },
		{ label: "Active", value: String(activeCount), color: "#fff" },
		{ label: "Energy", value: `${totalEnergy.toFixed(1)} ${energyUnit}`, color: "#fff" },
		{
			label: "Alerts",
			value: String(overtimeCount),
			color: overtimeCount > 0 ? "#FFB84A" : "#fff",
		},
	];

	return (
		<LinearGradient
			colors={["#7C4A00", "#B8720F", "#D4922A", "#E8B84B", "#C8922A"]}
			start={{ x: 0, y: 0 }}
			end={{ x: 1, y: 1 }}
			style={bannerStyles.wrap}
		>
			<View style={bannerStyles.circle1} />
			<View style={bannerStyles.circle2} />

			<View style={bannerStyles.tag}>
				<View style={bannerStyles.tagDot} />
				<Text style={bannerStyles.tagText}>POWER OVERVIEW</Text>
			</View>

			<Text style={bannerStyles.title}>Device Monitoring</Text>

			<View style={bannerStyles.statsRow}>
				{stats.map((s, i) => (
					<React.Fragment key={s.label}>
						{i > 0 && <View style={bannerStyles.sep} />}
						<View>
							<Text style={bannerStyles.statLabel}>{s.label}</Text>
							<Text style={[bannerStyles.statValue, { color: loading ? "#fff" : s.color }]}>
								{loading ? "—" : s.value}
							</Text>
						</View>
					</React.Fragment>
				))}
			</View>
		</LinearGradient>
	);
};

const bannerStyles = StyleSheet.create({
	wrap: {
		borderRadius: 18,
		padding: 18,
		paddingBottom: 16,
		marginBottom: 12,
		overflow: "hidden",
		position: "relative",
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
	statsRow: { flexDirection: "row", alignItems: "center", gap: 16 },
	sep: { width: 1, height: 28, backgroundColor: "rgba(255,255,255,0.2)" },
	statLabel: { fontSize: 10, color: "rgba(255,255,255,0.55)", marginBottom: 3 },
	statValue: { fontSize: 14, fontWeight: "800", color: "#fff" },
});

// ─── SortIcon ─────────────────────────────────────────────────────────────────

const SortIcon = ({ active, dir, color }) => (
	<View
		style={{
			width: 14,
			height: 14,
			alignItems: "center",
			justifyContent: "center",
			// marginLeft: 2,
		}}
	>
		<Icon
			name={!active ? "swap-vertical" : dir === "desc" ? "arrow-down" : "arrow-up"}
			size={12}
			color={color}
			style={{ opacity: active ? 1 : 0.4 }}
		/>
	</View>
);

// ─── TableHeader ──────────────────────────────────────────────────────────────

const TableHeader = ({ sortKey, sortDir, onSort, theme }) => {
	const t = theme.colors;
	return (
		<View style={[tableStyles.headerRow, { backgroundColor: t.card1 }]}>
			{COL_HEADERS.map((col, i) => {
				const isActive = sortKey === col.sortKey && col.sortKey !== null;
				const isSortable = col.sortKey !== null;
				return (
					<TouchableOpacity
						key={col.label}
						style={[tableStyles.headerCell, { flex: COL_FLEX[i] }]}
						onPress={() => isSortable && onSort(col.sortKey)}
						activeOpacity={isSortable ? 0.6 : 1}
						disabled={!isSortable}
					>
						<Text
							style={[tableStyles.headerText, { color: isActive ? t.primaryBrand : t.textSecondary }]}
							numberOfLines={1}
						>
							{col.label}
						</Text>
						{isSortable && (
							<SortIcon
								active={isActive}
								dir={sortDir}
								color={isActive ? t.primaryBrand : t.textSecondary}
							/>
						)}
					</TouchableOpacity>
				);
			})}
		</View>
	);
};

// ─── TableRow ─────────────────────────────────────────────────────────────────

const TableRow = ({ device, selected, onPress, isEven, theme }) => {
	const t = theme.colors;
	const isOn = device.status === "ON";
	const hasAlert = !!device.alert;
	const badgeLabel = hasAlert ? "WARN" : isOn ? "ON" : "OFF";
	const badgeBg = hasAlert
		? "rgba(217,119,6,0.15)"
		: isOn
		? "rgba(34,197,94,0.15)"
		: "rgba(156,163,175,0.15)";
	const badgeColor = hasAlert ? "#D97706" : isOn ? "#16A34A" : "#6B7280";
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	return (
		<TouchableOpacity
			onPress={onPress}
			activeOpacity={0.75}
			style={[
				tableStyles.dataRow,
				{
					backgroundColor: selected
						? t.primaryLight
						: theme.mode === "dark"
						? "rgba(255,255,255,0.03)"
						: "rgba(0,0,0,0.02)",
				},
			]}
		>
			{selected && <View style={[tableStyles.accent, { backgroundColor: t.primaryBrand }]} />}

			{/* Col 0 — Appliance */}
			<View style={[tableStyles.cell, tableStyles.applianceCell, { flex: COL_FLEX[0] }]}>
				{isTablet && (
					<View
						style={[
							tableStyles.iconWrap,
							{ backgroundColor: t.greenHierarchy1 ?? "rgba(34,197,94,0.12)" },
						]}
					>
						<WaveIcon color={t.green} />
					</View>
				)}
				<View style={tableStyles.applianceText}>
					<Text
						style={[tableStyles.applianceName, { color: t.textPrimary ?? t.text }]}
						numberOfLines={1}
					>
						{device.name ?? device.appliance_name ?? "Device"}
					</Text>
					<Text style={[tableStyles.applianceSub, { color: t.textSecondary }]} numberOfLines={1}>
						{device.device_name ?? device.type ?? ""}
					</Text>
				</View>
			</View>

			{/* Col 1 — Location */}
			<Text
				style={[
					tableStyles.cell,
					tableStyles.locationText,
					{ flex: COL_FLEX[1], color: t.textSecondary },
				]}
				numberOfLines={2}
			>
				{formatLocation(device.location)}
			</Text>

			{/* Col 3 — Energy */}
			<Text
				style={[
					tableStyles.cell,
					tableStyles.valueText,
					{ flex: COL_FLEX[2], color: t.textPrimary ?? t.text, textAlign: "center" },
				]}
				numberOfLines={1}
			>
				{formatEnergy(device.energy)}
			</Text>

			{/* Col 4 — Runtime */}
			<Text
				style={[
					tableStyles.cell,
					tableStyles.valueText,
					{ flex: COL_FLEX[3], color: t.textPrimary ?? t.text },
				]}
				numberOfLines={1}
			>
				{device.runtime ?? "—"}
			</Text>
		</TouchableOpacity>
	);
};

const tableStyles = StyleSheet.create({
	headerRow: {
		flexDirection: "row",
		alignItems: "center",
		paddingLeft: 17,
		paddingRight: 14,
		paddingVertical: 13,
		borderTopLeftRadius: 16,
		borderTopRightRadius: 16,
	},
	headerCell: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		paddingRight: 4,
	},
	headerText: {
		fontSize: IS_SMALL_SCREEN ? 9 : 11,
		fontWeight: "700",
	},
	dataRow: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 14,
		paddingVertical: 11,
		borderWidth: 0,
		marginHorizontal: 8,
		marginBottom: 2,
		borderRadius: 10,
		position: "relative",
	},
	accent: { position: "absolute", left: 0, top: 5, bottom: 5, width: 3, borderRadius: 99 },
	cell: { paddingRight: 6 },
	applianceCell: { flexDirection: "row", alignItems: "center", gap: 8 },
	iconWrap: {
		width: 28,
		height: 28,
		borderRadius: 14,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	applianceText: { flex: 1, minWidth: 0 },
	applianceName: { fontSize: 11, fontWeight: "600" },
	applianceSub: { fontSize: 9, marginTop: 1 },
	locationText: { fontSize: 10, lineHeight: 14 },
	valueText: { fontSize: 11, fontWeight: "600" },
	badgePill: {
		flexDirection: "row",
		alignItems: "center",
		gap: 3,
		alignSelf: "flex-start",
		paddingHorizontal: 6,
		paddingVertical: 2,
		borderRadius: 99,
	},
	badgeDot: { width: 5, height: 5, borderRadius: 3 },
	badgeText: { fontSize: 9, fontWeight: "700", letterSpacing: 0.4 },
});

// ─── Pagination ───────────────────────────────────────────────────────────────

const Pagination = ({ page, totalPages, onPrev, onNext, onGoto, theme }) => {
	const t = theme.colors;
	const all = Array.from({ length: totalPages }, (_, i) => i + 1);
	const visible = all.filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);
	const withGaps = visible.reduce((acc, p, i) => {
		if (i > 0 && p - acc[acc.length - 1] > 1) acc.push(null);
		acc.push(p);
		return acc;
	}, []);

	return (
		<View
			style={[
				pgStyles.wrap,
				{
					borderTopColor: t.divider1 ?? t.border,
					backgroundColor: t.card1,
					borderBottomLeftRadius: 16,
					borderBottomRightRadius: 16,
				},
			]}
		>
			<TouchableOpacity
				onPress={onPrev}
				disabled={page === 1}
				activeOpacity={0.7}
				style={[pgStyles.arrowBtn, { opacity: page === 1 ? 0.3 : 1 }]}
			>
				<Text style={[pgStyles.arrow, { color: t.textSecondary }]}>‹</Text>
			</TouchableOpacity>

			{withGaps.map((p, idx) =>
				p === null ? (
					<Text key={`gap-${idx}`} style={[pgStyles.gap, { color: t.textSecondary }]}>
						…
					</Text>
				) : (
					<TouchableOpacity
						key={p}
						onPress={() => onGoto(p)}
						activeOpacity={0.7}
						style={[
							pgStyles.pageBtn,
							{ backgroundColor: p === page ? t.primaryBrand : "transparent" },
						]}
					>
						<Text style={[pgStyles.pageText, { color: p === page ? "#fff" : t.textSecondary }]}>
							{p}
						</Text>
					</TouchableOpacity>
				),
			)}

			<TouchableOpacity
				onPress={onNext}
				disabled={page === totalPages}
				activeOpacity={0.7}
				style={[pgStyles.arrowBtn, { opacity: page === totalPages ? 0.3 : 1 }]}
			>
				<Text style={[pgStyles.arrow, { color: t.textSecondary }]}>›</Text>
			</TouchableOpacity>
		</View>
	);
};

const pgStyles = StyleSheet.create({
	wrap: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 4,
		paddingVertical: 10,
		borderTopWidth: StyleSheet.hairlineWidth,
	},
	arrowBtn: {
		width: 28,
		height: 28,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 8,
	},
	arrow: { fontSize: 18, lineHeight: 22, fontWeight: "600" },
	gap: { width: 28, textAlign: "center", fontSize: 12, opacity: 0.5 },
	pageBtn: {
		width: 28,
		height: 28,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 8,
	},
	pageText: { fontSize: 11, fontWeight: "600" },
});

// ─── DeviceTable — flex:1, FlatList for internal scroll ───────────────────────

const DeviceTable = ({ devices, onSelect, selected, theme }) => {
	const [page, setPage] = useState(1);
	const [sortKey, setSortKey] = useState(null);
	const [sortDir, setSortDir] = useState("desc");
	const flatListRef = useRef(null);

	const sorted = useMemo(
		() => sortDevices(devices, sortKey, sortDir),
		[devices, sortKey, sortDir],
	);
	const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
	const pageDevices = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
	const globalIndex = (localIdx) => (page - 1) * PAGE_SIZE + localIdx;

	const handleSort = (key) => {
		if (sortKey === key) {
			setSortDir((d) => (d === "desc" ? "asc" : "desc"));
		} else {
			setSortKey(key);
			setSortDir("desc");
			setPage(1);
		}
	};

	useEffect(() => {
		setPage(1);
	}, [devices.length]);

	// Scroll to top on page change
	useEffect(() => {
		flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
	}, [page]);

	const t = theme.colors;

	const renderRow = ({ item: device, index: localIdx }) => (
		<TableRow
			key={device.id ?? localIdx}
			device={device}
			selected={selected === globalIndex(localIdx)}
			onPress={() => onSelect(globalIndex(localIdx))}
			isEven={localIdx % 2 === 0}
			theme={theme}
		/>
	);

	const EmptyView = () => (
		<View style={dtStyles.empty}>
			<Text style={{ fontSize: 28, marginBottom: 6 }}>📡</Text>
			<Text style={[dtStyles.emptyText, { color: t.textSecondary }]}>No devices found</Text>
		</View>
	);

	return (
		<View style={[dtStyles.container, { backgroundColor: t.card1 }]}>
			{/* Sticky column header */}
			<TableHeader sortKey={sortKey} sortDir={sortDir} onSort={handleSort} theme={theme} />

			{/* Scrollable rows — flex:1 + flexShrink:1 so it shrinks to give room to pagination */}
			<FlatList
				key={`${sortKey ?? "none"}-${sortDir}-${page}`}
				ref={flatListRef}
				data={pageDevices}
				keyExtractor={deviceKey}
				renderItem={renderRow}
				ListEmptyComponent={EmptyView}
				showsVerticalScrollIndicator={false}
				initialNumToRender={12}
				maxToRenderPerBatch={12}
				windowSize={11}
				contentContainerStyle={dtStyles.listContent}
				style={dtStyles.list}
			/>

			{/* Always-visible pagination footer */}
			<Pagination
				page={page}
				totalPages={totalPages}
				onPrev={() => setPage((p) => Math.max(1, p - 1))}
				onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
				onGoto={setPage}
				theme={theme}
			/>
		</View>
	);
};

const dtStyles = StyleSheet.create({
	container: {
		flex: 1,
		borderRadius: 16,
		overflow: "hidden",
	},
	list: {
		flex: 1, // grow to fill available space
		flexShrink: 1, // shrink when pagination needs room at the bottom
	},
	listContent: {
		paddingTop: 4,
		paddingBottom: 4,
	},
	empty: { alignItems: "center", paddingVertical: 48 },
	emptyText: { fontSize: 13, fontWeight: "600" },
});

// ─── InsightCard ──────────────────────────────────────────────────────────────

const InsightCard = ({ insight, theme }) => {
	const t = theme.colors;
	const isDark = theme.mode === "dark";
	const colorMap = {
		green: {
			bg: isDark ? "rgba(34,197,94,0.15)" : "#dcfce7",
			color: isDark ? "#86efac" : "#166534",
			bar: "#22c55e",
			track: isDark ? "rgba(34,197,94,0.08)" : "#bbf7d0",
		},
		primary: {
			bg: isDark ? "rgba(201,163,95,0.15)" : "#FAEEDA",
			color: isDark ? "#c07820" : "#854F0B",
			bar: "#C07820",
			track: isDark ? "rgba(201,163,95,0.08)" : "#f5d9a8",
		},
		blue: {
			bg: isDark ? "rgba(59,130,246,0.15)" : "#dbeafe",
			color: isDark ? "#93c5fd" : "#1d4ed8",
			bar: "#3b82f6",
			track: isDark ? "rgba(59,130,246,0.08)" : "#bfdbfe",
		},
	};
	const s = colorMap[insight.color] ?? colorMap.green;
	const IconC = insight.icon;

	return (
		<View style={[insightStyles.card, { backgroundColor: t.background ?? t.card2 }]}>
			<View style={insightStyles.top}>
				<View style={[insightStyles.iconWrap, { backgroundColor: s.bg }]}>
					{IconC ? <IconC color={s.color} height={14} /> : <Text style={{ fontSize: 12 }}>●</Text>}
				</View>
				<View style={{ flex: 1, minWidth: 0 }}>
					<Text style={[insightStyles.title, { color: t.textPrimary ?? t.text }]} numberOfLines={2}>
						{insight.title}
					</Text>
					<Text style={[insightStyles.desc, { color: t.textSecondary }]} numberOfLines={2}>
						{insight.desc}
					</Text>
				</View>
				{insight.meta && (
					<View style={[insightStyles.meta, { backgroundColor: s.bg }]}>
						<Text style={[insightStyles.metaText, { color: s.color }]}>{insight.meta}</Text>
					</View>
				)}
			</View>
			{typeof insight.progress === "number" && (
				<View style={insightStyles.barWrap}>
					<View style={[insightStyles.track, { backgroundColor: s.track }]}>
						<View
							style={[insightStyles.fill, { width: `${insight.progress}%`, backgroundColor: s.bar }]}
						/>
					</View>
					<View style={insightStyles.barBottom}>
						{insight.sub ? (
							<Text style={[insightStyles.barSub, { color: t.textSecondary }]}>{insight.sub}</Text>
						) : (
							<View />
						)}
						<Text style={[insightStyles.barPct, { color: s.color }]}>{insight.progress}%</Text>
					</View>
				</View>
			)}
		</View>
	);
};

const insightStyles = StyleSheet.create({
	card: { borderRadius: 10, marginBottom: 8, paddingHorizontal: 12, paddingVertical: 10 },
	top: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
	iconWrap: {
		width: 28,
		height: 28,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	title: { fontSize: 11, fontWeight: "700", lineHeight: 15 },
	desc: { fontSize: 10, marginTop: 2, lineHeight: 14 },
	meta: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, flexShrink: 0 },
	metaText: { fontSize: 9, fontWeight: "800", letterSpacing: 0.3 },
	barWrap: { marginTop: 8 },
	track: { height: 3, borderRadius: 99, overflow: "hidden" },
	fill: { height: 3, borderRadius: 99 },
	barBottom: { flexDirection: "row", justifyContent: "space-between", marginTop: 3 },
	barSub: { fontSize: 9 },
	barPct: { fontSize: 9, fontWeight: "700" },
});

// ─── DetailSheet ──────────────────────────────────────────────────────────────

const DetailSheet = ({ device, allDevices, visible, onClose, theme }) => {
	const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
	const dragOffset = useRef(0);

	useEffect(() => {
		Animated.spring(translateY, {
			toValue: visible ? 0 : SCREEN_HEIGHT,
			useNativeDriver: true,
			damping: 22,
			stiffness: 220,
			mass: 0.9,
		}).start();
		dragOffset.current = 0;
	}, [visible]);

	const closeToBottom = () => {
		dragOffset.current = 0;
		Animated.timing(translateY, {
			toValue: SCREEN_HEIGHT,
			duration: 200,
			useNativeDriver: true,
		}).start(() => onClose());
	};

	const snapBack = () => {
		dragOffset.current = 0;
		Animated.spring(translateY, {
			toValue: 0,
			useNativeDriver: true,
			damping: 22,
			stiffness: 220,
			mass: 0.9,
		}).start();
	};

	const panResponder = useRef(
		PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponder: (_, g) =>
				Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
			onPanResponderGrant: () => {
				translateY.setOffset(dragOffset.current);
				translateY.setValue(0);
			},
			onPanResponderMove: (_, g) => {
				// only allow dragging the sheet downward, not above its open position
				if (g.dy > 0) translateY.setValue(g.dy);
			},
			onPanResponderRelease: (_, g) => {
				translateY.flattenOffset();
				const pastThreshold = g.dy > 120 || g.vy > 0.8;
				pastThreshold ? closeToBottom() : snapBack();
			},
			onPanResponderTerminate: () => {
				translateY.flattenOffset();
				snapBack();
			},
		}),
	).current;

	if (!device && !visible) return null;

	const t = theme.colors;
	const isDark = theme.mode === "dark";
	const insights = device ? computeInsights(device, allDevices) : [];

	const energyVal = device
		? typeof device.energy === "number"
			? device.energy
			: device.energy?.value
		: null;

	const stats = device
		? [
				{
					label: "Energy",
					value: formatEnergy(device.energy),
					sub: energyVal != null && energyVal >= 100 ? "above avg by 45%" : "this month",
					color: t.green ?? "#16A34A",
				},
				{
					label: "Runtime",
					value: device.runtime ?? "—",
					sub:
						device.alert === "Sustained Usage" ? "Sustained Usage condition" : "Operating normally",
					color: device.alert ? t.primaryBrand : t.textPrimary ?? t.text,
				},
				{
					label: "Status",
					value: device.status ?? "—",
					sub: device.status === "ON" ? "operating normally" : "powered off",
					color: device.status === "ON" ? t.green ?? "#16A34A" : t.red ?? "#DC2626",
				},
				{
					label: "Operational Status",
					value: device.alert ?? "Stable",
					sub: device.alert ? "Devices under continuous operation" : "no issues detected",
					color: device.alert ? t.primaryBrand : t.green ?? "#16A34A",
				},
		  ]
		: [];

	const infoRows = device
		? [
				["Type", device.type ?? "—"],
				["Location", formatLocation(device.location)],
				["Firmware Version", device.firmware_version ?? "—"],
				["Hardware Version", device.hardware_version ?? "—"],
		  ]
		: [];

	return (
		<Modal
			visible={visible}
			transparent
			animationType="none"
			statusBarTranslucent
			onRequestClose={onClose}
		>
			<Pressable style={sheetStyles.backdrop} onPress={onClose} />

			<Animated.View
				style={[sheetStyles.sheet, { backgroundColor: t.card1, transform: [{ translateY }] }]}
			>
				<View style={sheetStyles.handleWrap} {...panResponder.panHandlers}>
					<View
						style={[
							sheetStyles.handle,
							{ backgroundColor: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)" },
						]}
					/>
				</View>

				{device && (
					<View
						style={[sheetStyles.header, { borderBottomColor: t.divider1 }]}
						{...panResponder.panHandlers}
					>
						<View
							style={[
								sheetStyles.deviceIconWrap,
								{ backgroundColor: t.greenHierarchy1 ?? "rgba(34,197,94,0.12)" },
							]}
						>
							<WaveIcon color={t.green} />
						</View>
						<View style={{ flex: 1 }}>
							<Text
								style={[sheetStyles.deviceName, { color: t.textPrimary ?? t.text }]}
								numberOfLines={1}
							>
								{device.name ?? "Device"}
							</Text>
							<Text style={[sheetStyles.deviceSub, { color: t.textSecondary }]} numberOfLines={1}>
								{device.device_name ?? device.type ?? ""}
							</Text>
						</View>
					</View>
				)}

				<ScrollView
					style={{ flex: 1 }}
					contentContainerStyle={sheetStyles.scrollContent}
					showsVerticalScrollIndicator={false}
				>
					<Text style={[sheetStyles.sectionLabel, { color: t.textSecondary }]}>
						DETAIL INSPECTOR
					</Text>
					<View style={sheetStyles.statGrid}>
						{stats.map((s) => (
							<View
								key={s.label}
								style={[sheetStyles.statCell, { backgroundColor: t.background ?? t.card2 }]}
							>
								<Text style={[sheetStyles.statLabel, { color: t.textSecondary }]}>{s.label}</Text>
								<Text style={[sheetStyles.statValue, { color: s.color }]}>{s.value}</Text>
								<Text style={[sheetStyles.statSub, { color: t.textSecondary }]}>{s.sub}</Text>
							</View>
						))}
					</View>

					<Text style={[sheetStyles.sectionLabel, { color: t.textSecondary }]}>
						DEVICE INFORMATION
					</Text>
					<View style={[sheetStyles.infoTable, { backgroundColor: t.background ?? t.card2 }]}>
						{infoRows.map(([label, val], i) => (
							<View
								key={label}
								style={[
									sheetStyles.infoRow,
									i < infoRows.length - 1 && {
										borderBottomWidth: StyleSheet.hairlineWidth,
										borderBottomColor: t.divider1,
									},
								]}
							>
								<Text style={[sheetStyles.infoLabel, { color: t.textSecondary }]}>{label}</Text>
								<Text
									style={[sheetStyles.infoValue, { color: t.textPrimary ?? t.text }]}
									numberOfLines={2}
								>
									{val}
								</Text>
							</View>
						))}
					</View>

					{insights.length > 0 && (
						<>
							<Text style={[sheetStyles.sectionLabel, { color: t.textSecondary }]}>KEY INSIGHTS</Text>
							{insights.map((ins, i) => (
								<InsightCard key={i} insight={ins} theme={theme} />
							))}
						</>
					)}
				</ScrollView>
			</Animated.View>
		</Modal>
	);
};

const sheetStyles = StyleSheet.create({
	backdrop: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: "rgba(0,0,0,0.4)",
	},
	sheet: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		maxHeight: "88%",
		paddingTop: 8,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: -4 },
		shadowOpacity: 0.12,
		shadowRadius: 24,
		elevation: 16,
	},
	handleWrap: { alignItems: "center", paddingBottom: 4 },
	handle: { width: 40, height: 4, borderRadius: 2, marginBottom: 10 },
	header: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		paddingHorizontal: 16,
		paddingBottom: 12,
		borderBottomWidth: StyleSheet.hairlineWidth,
	},
	deviceIconWrap: {
		width: 36,
		height: 36,
		borderRadius: 18,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	deviceName: { fontSize: 14, fontWeight: "700" },
	deviceSub: { fontSize: 10, marginTop: 1 },
	closeBtn: { fontSize: 17, fontWeight: "600", paddingLeft: 8 },
	scrollContent: { paddingHorizontal: 14, paddingBottom: 36 },
	sectionLabel: {
		fontSize: 9,
		fontWeight: "700",
		letterSpacing: 0.7,
		textTransform: "uppercase",
		marginTop: 16,
		marginBottom: 8,
	},
	statGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
	statCell: { borderRadius: 10, padding: 10, width: "47.5%" },
	statLabel: {
		fontSize: 9,
		fontWeight: "700",
		textTransform: "uppercase",
		letterSpacing: 0.5,
		marginBottom: 3,
	},
	statValue: { fontSize: 17, fontWeight: "800", letterSpacing: -0.4 },
	statSub: { fontSize: 9, marginTop: 2 },
	infoTable: { borderRadius: 10, overflow: "hidden" },
	infoRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		paddingHorizontal: 12,
		paddingVertical: 10,
	},
	infoLabel: { fontSize: 11 },
	infoValue: { fontSize: 11, fontWeight: "600", maxWidth: "55%", textAlign: "right" },
});

// ─── Shimmer skeleton ─────────────────────────────────────────────────────────

const useShimmer = () => {
	const anim = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
				Animated.timing(anim, { toValue: 0, duration: 900, useNativeDriver: true }),
			]),
		).start();
	}, []);
	return anim;
};

const SkeletonBox = ({ w, h, radius = 8, style, shimmer, color }) => {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";
	const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] });
	return (
		<Animated.View
			style={[
				{
					width: w ?? "100%",
					height: h,
					borderRadius: radius,
					backgroundColor: color ?? (isDark ? "#1E2224" : "#E0E0E0"),
					opacity,
				},
				style,
			]}
		/>
	);
};

const BannerSkeleton = ({ shimmer }) => (
	<LinearGradient
		colors={["#7C4A00", "#B8720F", "#D4922A", "#E8B84B", "#C8922A"]}
		start={{ x: 0, y: 0 }}
		end={{ x: 1, y: 1 }}
		style={[bannerStyles.wrap, { overflow: "hidden" }]}
	>
		<View style={bannerStyles.circle1} />
		<View style={bannerStyles.circle2} />
		{/* tag pill */}
		<SkeletonBox
			h={22}
			w={120}
			radius={20}
			style={{ marginBottom: 10 }}
			shimmer={shimmer}
			color="rgba(255,255,255,0.35)"
		/>
		{/* title */}
		<SkeletonBox
			h={26}
			w={200}
			radius={8}
			style={{ marginBottom: 14 }}
			shimmer={shimmer}
			color="rgba(255,255,255,0.35)"
		/>
		{/* stats row */}
		<View style={{ flexDirection: "row", gap: 20 }}>
			{[80, 60, 90, 60].map((w, i) => (
				<SkeletonBox
					key={i}
					h={34}
					w={w}
					radius={6}
					shimmer={shimmer}
					color="rgba(255,255,255,0.3)"
				/>
			))}
		</View>
	</LinearGradient>
);

const TableSkeleton = ({ theme, shimmer }) => {
	const t = theme.colors;
	return (
		<View style={[dtStyles.container, { backgroundColor: t.card1 }]}>
			{/* Header row */}
			<View
				style={[
					tableStyles.headerRow,
					{ backgroundColor: t.card1, flexDirection: "row", gap: 12 },
				]}
			>
				{[60, 80, 45, 50, 50].map((w, i) => (
					<SkeletonBox key={i} h={10} w={w} radius={5} shimmer={shimmer} />
				))}
			</View>
			{/* Data rows */}
			<View style={{ paddingTop: 6, paddingBottom: 6, gap: 4 }}>
				{Array.from({ length: 7 }).map((_, i) => (
					<View
						key={i}
						style={{
							flexDirection: "row",
							alignItems: "center",
							marginHorizontal: 8,
							paddingHorizontal: 12,
							paddingVertical: 10,
							borderRadius: 10,
							backgroundColor: theme.mode === "dark" ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
							gap: 12,
						}}
					>
						{/* icon circle */}
						<SkeletonBox w={28} h={28} radius={14} shimmer={shimmer} />
						{/* name + sub */}
						<View style={{ flex: 2, gap: 5 }}>
							<SkeletonBox h={10} w="70%" radius={5} shimmer={shimmer} />
							<SkeletonBox h={8} w="45%" radius={4} shimmer={shimmer} />
						</View>
						{/* location */}
						<SkeletonBox h={9} w={60} radius={4} style={{ flex: 2 }} shimmer={shimmer} />
						{/* status badge */}
						<SkeletonBox h={18} w={36} radius={99} shimmer={shimmer} />
						{/* energy */}
						<SkeletonBox h={10} w={40} radius={4} shimmer={shimmer} />
						{/* runtime */}
						<SkeletonBox h={10} w={36} radius={4} shimmer={shimmer} />
					</View>
				))}
			</View>
		</View>
	);
};

const LoadingSkeleton = ({ theme }) => {
	const shimmer = useShimmer();
	return (
		<>
			<BannerSkeleton shimmer={shimmer} />
			<TableSkeleton theme={theme} shimmer={shimmer} />
		</>
	);
};

// ─── Main Screen ──────────────────────────────────────────────────────────────

const DeviceMonitoringScreen = ({ navigation }) => {
	const { theme } = useTheme();
	const t = theme.colors;

	const DEVICE_MONITORING_SECTION = DASHBOARD_SECTIONS?.DEVICE_MONITORING ?? "deviceMonitoring";
	const userId = useSelector((s) => s.user_state.user_id);
	const sharedInfo = useSelector((s) => s.user_state.shareScreen);

	const { data, loading } = useDashboardData({
		userId,
		sharedInfo,
		energyRange: getLast12MonthsEpoch?.() ?? { start: 0, end: Date.now() },
		sections: [DEVICE_MONITORING_SECTION],
		deviceMonitoringConfig: {
			month: new Date().getMonth() + 1,
			year: new Date().getFullYear(),
			sortBy: "energy_consume",
			sortOrder: "desc",
			page: 1,
			limit: 50,
			overtimeThresholdHours: 150,
		},
	});

	const devices = data?.deviceMonitoring ?? [];

	const [selected, setSelected] = useState(null);
	const [sheetOpen, setSheetOpen] = useState(false);

	const selectedDevice = selected != null ? devices[selected] : null;

	return (
		<SafeAreaView
			{...elementProps("DeviceMonitoringScreen_Container")}
			style={[styles.safeArea, { backgroundColor: t.background }]}
		>
			<HeaderComponent navigation={navigation} title="Device Monitoring" menuAvailable={false} />

			{/*
			 * Root column — no ScrollView.
			 * HeroBanner is fixed height; DeviceTable takes flex:1 to fill the rest.
			 */}
			<View style={styles.body}>
				{loading ? (
					/* Full-screen skeleton replaces banner + table while loading */
					<LoadingSkeleton theme={theme} />
				) : (
					<>
						{/* Hero banner */}
						<HeroBanner devices={devices} loading={false} />

						{/* Device count pill */}
						{devices.length > 0 && (
							<Text style={[styles.countLabel, { color: t.textSecondary }]}>
								{devices.length} device{devices.length !== 1 ? "s" : ""}
							</Text>
						)}

						{/* Table fills remaining height */}
						<DeviceTable
							devices={devices}
							selected={selected}
							onSelect={(i) => {
								setSelected(i);
								setSheetOpen(true);
							}}
							theme={theme}
						/>
					</>
				)}
			</View>

			<DetailSheet
				device={selectedDevice}
				allDevices={devices}
				visible={sheetOpen}
				onClose={() => setSheetOpen(false)}
				theme={theme}
			/>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	body: {
		flex: 1, // fills SafeAreaView below the header
		paddingHorizontal: 16,
		paddingTop: 8,
		paddingBottom: 12,
	},
	countLabel: {
		fontSize: 11,
		fontWeight: "600",
		marginBottom: 8,
	},
});

export default DeviceMonitoringScreen;
