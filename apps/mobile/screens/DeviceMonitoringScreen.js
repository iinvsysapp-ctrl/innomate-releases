/**
 * DeviceMonitoringScreen.jsx — React Native
 * Device Monitoring & Power Analysis screen
 * Uses same theme pattern as AlertsScreen
 */

import React, { useState, useMemo } from "react";
import {
	View,
	Text,
	StyleSheet,
	ScrollView,
	TouchableOpacity,
	TextInput,
	SafeAreaView,
	StatusBar,
} from "react-native";
import {
	elementProps,
	FilterIcon,
	PowerOnIcon,
	SearchIcon,
	TimerIcon,
	useTheme,
	WarningIcon,
} from "@packages/shared";
import HeaderComponent from "../components/header_component";

// ─── Data ─────────────────────────────────────────────────────────────────────
const ALL_DEVICES = [
	{
		id: 1,
		deviceId: "AC-009",
		name: "Server Unit",
		location: "Apartment 3 → Floor 5 → Home 1",
		status: "ON",
		runtime: "168hr 12m 2s",
		alertType: "Sustained Usage", // "overtime" | "high-current" | "high-voltage" | "low-voltage" | null
		alertLabel: "Sustained Usage",
	},
	{
		id: 2,
		deviceId: "AC-010",
		name: "Server Unit",
		location: "Apartment 1 → Floor 9 → Home 5",
		status: "ON",
		runtime: "123hr 23m 5s",
		alertType: null,
		alertLabel: null,
	},
	{
		id: 3,
		deviceId: "AC-007",
		name: "Office Unit",
		location: "Apartment 2 → Floor 8 → Home 7",
		status: "ON",
		runtime: "63hr 22m 15s",
		alertType: null,
		alertLabel: null,
	},
	{
		id: 4,
		deviceId: "AC-007",
		name: "Office Unit",
		location: "Apartment 1 → Floor 2 → Home 2",
		status: "ON",
		runtime: "13hr 12m 15s",
		alertType: "high-current",
		alertLabel: "High Current",
	},
	{
		id: 5,
		deviceId: "AC-007",
		name: "Office Unit",
		location: "Apartment 1 → Floor 12 → Home 10",
		status: "ON",
		runtime: "23hr 22m 15s",
		alertType: "high-voltage",
		alertLabel: "High Voltage",
	},
	{
		id: 6,
		deviceId: "AC-007",
		name: "Server Unit",
		location: "Apartment 2 → Floor 5 → Home 1",
		status: "ON",
		runtime: "3hr 52m 55s",
		alertType: "low-voltage",
		alertLabel: "Low Voltage",
	},
];

const FILTER_TABS = ["All", "Sustained Usage", "High Current", "High Voltage", "Low Voltage"];

// Map filter tab → alertType value
const FILTER_MAP = {
	All: null,
	"Sustained Usage": "Sustained Usage",
	"High Current": "high-current",
	"High Voltage": "high-voltage",
	"Low Voltage": "low-voltage",
};

// ─── Filter logic ─────────────────────────────────────────────────────────────
function applyFilter(devices, filter, search) {
	let result = devices;

	if (filter !== "All") {
		result = result.filter((d) => d.alertType === FILTER_MAP[filter]);
	}

	if (search.trim()) {
		const q = search.trim().toLowerCase();
		result = result.filter(
			(d) =>
				d.deviceId?.toLowerCase().includes(q) ||
				d.name?.toLowerCase().includes(q) ||
				d.location?.toLowerCase().includes(q) ||
				d.alertLabel?.toLowerCase().includes(q),
		);
	}

	return result;
}

// ─── Device Card ──────────────────────────────────────────────────────────────
const DeviceCard = ({ device, theme }) => {
	const isOvertime = device.alertType === "overtime";

	// Alert label chip colors
	const alertChipColors = {
		overtime: { bg: theme.redSubtleBg, text: theme.red },
		"high-current": { bg: theme.blueVeryLight, text: theme.blue },
		"high-voltage": { bg: "#FFF3E0", text: "#E65100" },
		"low-voltage": { bg: theme.primaryLight, text: theme.primaryBrand },
	};

	const chipStyle = device.alertType ? alertChipColors[device.alertType] : null;

	return (
		<View
			style={[styles.deviceCard, { backgroundColor: theme.secondary, borderColor: theme.border }]}
		>
			{/* Left: power icon */}
			<View style={[styles.deviceIconWrap, { backgroundColor: theme.greenLight }]}>
				<PowerOnIcon height={20} color={theme.green} />
			</View>

			{/* Center: info */}
			<View style={styles.deviceInfo}>
				<View style={styles.deviceTopRow}>
					<Text style={[styles.deviceId, { color: theme.textPrimary }]}>{device.deviceId}</Text>
					{/* ON badge — top right */}
					<View style={[styles.onBadge, { backgroundColor: theme.greenLight }]}>
						<Text style={[styles.onBadgeText, { color: theme.green }]}>ON</Text>
					</View>
				</View>

				<Text style={[styles.deviceName, { color: theme.textSecondary }]}>{device.name}</Text>
				<Text style={[styles.deviceLocation, { color: theme.textSecondary }]}>
					{device.location}
				</Text>

				{/* Runtime row */}
				<View style={styles.runtimeRow}>
					<View style={{ flexDirection: "row", alignItems: "center" }}>
						<TimerIcon height={18} color={isOvertime ? theme.red : theme.textSecondary} />
						<Text
							style={[styles.runtimeText, { color: isOvertime ? theme.red : theme.textSecondary }]}
						>
							{device.runtime}
						</Text>
					</View>
					{/* Over Time label inline */}
					{isOvertime && (
						<View style={[styles.overtimeChip, { backgroundColor: theme.redSubtleBg }]}>
							<WarningIcon height={6} color={theme.red} />
							<Text style={[styles.overtimeText, { color: theme.red }]}>{device.alertLabel}</Text>
						</View>
					)}
				</View>

				{/* Non-overtime alert chip (high current / voltage) */}
				{device.alertType && !isOvertime && chipStyle && (
					<View style={styles.alertChipRow}>
						<View
							style={[
								styles.alertChip,
								{ backgroundColor: chipStyle.bg, borderColor: chipStyle.text + "40" },
							]}
						>
							<Text style={[styles.alertChipText, { color: chipStyle.text }]}>
								{device.alertLabel}
							</Text>
						</View>
					</View>
				)}
			</View>
		</View>
	);
};

// ─── Filter Chip ──────────────────────────────────────────────────────────────
const FilterChip = ({ label, active, onPress, theme }) => (
	<TouchableOpacity
		{...elementProps("DeviceMonitoringScreen_Press_Button")}
		onPress={onPress}
		activeOpacity={0.75}
		style={[
			styles.filterChip,
			active
				? { backgroundColor: theme.primaryBrand, borderColor: theme.primaryBrand }
				: { backgroundColor: "transparent", borderColor: theme.border },
		]}
	>
		<Text
			style={[styles.filterChipText, { color: active ? theme.textButton : theme.textSecondary }]}
		>
			{label}
		</Text>
	</TouchableOpacity>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
const EmptyState = ({ filter, theme }) => (
	<View style={styles.emptyWrap}>
		<Text style={styles.emptyIcon}>📡</Text>
		<Text style={[styles.emptyTitle, { color: theme.text }]}>No devices found</Text>
		<Text style={[styles.emptyDesc, { color: theme.textSecondary }]}>
			{filter === "All"
				? "No devices available right now."
				: `No devices with "${filter}" alert.`}
		</Text>
	</View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────
const DeviceMonitoringScreen = ({ navigation }) => {
	const { theme } = useTheme();
	const colors = theme.colors;

	const [activeFilter, setActiveFilter] = useState("All");
	const [searchText, setSearchText] = useState("");

	const filtered = useMemo(
		() => applyFilter(ALL_DEVICES, activeFilter, searchText),
		[activeFilter, searchText],
	);

	return (
		<SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
			<HeaderComponent
				navigation={navigation}
				title="Device Monitoring & Power Analysis"
				menuAvailable={false}
			/>

			<ScrollView
				style={styles.scroll}
				contentContainerStyle={styles.scrollContent}
				showsVerticalScrollIndicator={false}
				keyboardShouldPersistTaps="handled"
			>
				{/* ── Search row ── */}
				<View style={styles.searchRow}>
					<View
						style={[
							styles.searchBox,
							{
								backgroundColor: colors.secondary,
								borderColor: colors.border,
							},
						]}
					>
						<SearchIcon color={colors.textSecondary} />
						<TextInput
							{...elementProps("DeviceMonitoringScreen_SearchDevices_Input")}
							placeholder="Search devices"
							placeholderTextColor={colors.textSecondary}
							style={[styles.searchInput, { color: colors.text }]}
							value={searchText}
							onChangeText={setSearchText}
						/>
						{searchText.length > 0 && (
							<TouchableOpacity {...elementProps("DeviceMonitoringScreen_Button2")} onPress={() => setSearchText("")} activeOpacity={0.7}>
								<Text style={[styles.clearBtn, { color: colors.textSecondary }]}>✕</Text>
							</TouchableOpacity>
						)}
					</View>
					<TouchableOpacity
						{...elementProps("DeviceMonitoringScreen_Button3")}
						style={[
							styles.filterIconBtn,
							{ backgroundColor: colors.secondary, borderColor: colors.border },
						]}
						activeOpacity={0.7}
					>
						<FilterIcon color={colors.textSecondary} />
					</TouchableOpacity>
				</View>

				{/* ── Filter chips ── */}
				<ScrollView
					horizontal
					showsHorizontalScrollIndicator={false}
					style={styles.filterScroll}
					contentContainerStyle={styles.filterScrollContent}
				>
					{FILTER_TABS.map((tab) => (
						<FilterChip
							key={tab}
							label={tab}
							active={activeFilter === tab}
							onPress={() => setActiveFilter(tab)}
							theme={colors}
						/>
					))}
				</ScrollView>

				{/* ── Device list ── */}
				<View
					style={[
						styles.listWrap,
						{ backgroundColor: colors.secondary, borderColor: colors.border },
					]}
				>
					{filtered.length === 0 ? (
						<EmptyState filter={activeFilter} theme={colors} />
					) : (
						filtered.map((device, index) => (
							<View key={device.id}>
								<DeviceCard device={device} theme={colors} />
								{index < filtered.length - 1 && (
									<View style={[styles.divider, { backgroundColor: colors.divider1 }]} />
								)}
							</View>
						))
					)}
				</View>

				<View style={{ height: 32 }} />
			</ScrollView>
		</SafeAreaView>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	safeArea: { flex: 1 },

	// Header
	header: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 16,
		paddingVertical: 14,
		gap: 10,
	},
	backBtn: {
		width: 32,
		height: 32,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	backArrow: { fontSize: 22, fontWeight: "400" },
	headerTitle: {
		flex: 1,
		fontSize: 16,
		fontWeight: "700",
		letterSpacing: 0.1,
		lineHeight: 22,
	},
	headerRight: { width: 10 },

	// Scroll
	scroll: { flex: 1 },
	scrollContent: { paddingHorizontal: 16, paddingTop: 4 },

	// Search
	searchRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		marginBottom: 14,
	},
	searchBox: {
		flex: 1,
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 50,
		borderWidth: 1.5,
		paddingHorizontal: 14,
		paddingVertical: 10,
		gap: 8,
	},
	searchInput: { flex: 1, fontSize: 13, padding: 0, margin: 0 },
	clearBtn: { fontSize: 13, paddingHorizontal: 2 },
	filterIconBtn: {
		width: 42,
		height: 42,
		borderRadius: 12,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},

	// Filter chips
	filterScroll: { marginBottom: 16 },
	filterScrollContent: { flexDirection: "row", gap: 8, paddingRight: 8 },
	filterChip: {
		paddingHorizontal: 16,
		paddingVertical: 8,
		borderRadius: 50,
		borderWidth: 1.5,
	},
	filterChipText: { fontSize: 13, fontWeight: "500" },

	// Device list container
	listWrap: {
		borderRadius: 20,
		borderWidth: 1,
		overflow: "hidden",
		paddingVertical: 4,
	},
	divider: { height: 1, marginHorizontal: 16 },

	// Device card
	deviceCard: {
		flexDirection: "row",
		alignItems: "flex-start",
		paddingHorizontal: 16,
		paddingVertical: 14,
		gap: 12,
	},

	// Power icon
	deviceIconWrap: {
		width: 40,
		height: 40,
		borderRadius: 20,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
		marginTop: 2,
	},
	powerIconCircle: {
		width: 22,
		height: 22,
		borderRadius: 11,
		borderWidth: 2,
		alignItems: "center",
		justifyContent: "center",
		position: "relative",
	},
	powerLine: {
		width: 2,
		height: 8,
		borderRadius: 1,
		position: "absolute",
		top: -3,
		zIndex: 2,
	},
	powerArcWrap: {
		width: 14,
		height: 14,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
	},
	powerArc: {
		width: 14,
		height: 14,
		borderRadius: 7,
		borderWidth: 2,
		borderTopColor: "transparent",
	},

	// Clock icon
	clockCircle: {
		width: 13,
		height: 13,
		borderRadius: 7,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
		position: "relative",
	},
	clockHour: {
		width: 1.5,
		height: 4,
		borderRadius: 1,
		position: "absolute",
		top: 1,
		left: 5,
	},
	clockMinute: {
		width: 3,
		height: 1.5,
		borderRadius: 1,
		position: "absolute",
		bottom: 4,
		right: 1,
	},

	// Device info
	deviceInfo: { flex: 1 },
	deviceTopRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 2,
	},
	deviceId: { fontSize: 15, fontWeight: "700", letterSpacing: 0.1 },

	// ON badge
	onBadge: {
		paddingHorizontal: 10,
		paddingVertical: 3,
		borderRadius: 8,
	},
	onBadgeText: { fontSize: 11, fontWeight: "700" },

	deviceName: { fontSize: 12, fontWeight: "400", marginBottom: 2 },
	deviceLocation: { fontSize: 11, marginBottom: 6, lineHeight: 16 },

	// Runtime
	runtimeRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
		flexWrap: "wrap",
	},
	runtimeText: { fontSize: 12, fontWeight: "500" },

	// Over Time chip (inline with runtime)
	overtimeChip: {
		flexDirection: "row",
		alignItems: "center",
		gap: 3,
		paddingHorizontal: 7,
		paddingVertical: 2,
		borderRadius: 6,
		marginLeft: 4,
	},
	overtimeText: { fontSize: 10, fontWeight: "700" },

	// Other alert chips (below runtime)
	alertChipRow: { marginTop: 6 },
	alertChip: {
		alignSelf: "flex-start",
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 6,
		borderWidth: 1,
	},
	alertChipText: { fontSize: 10, fontWeight: "600", letterSpacing: 0.2 },

	// Empty state
	emptyWrap: { alignItems: "center", paddingVertical: 48, gap: 8 },
	emptyIcon: { fontSize: 36, marginBottom: 6 },
	emptyTitle: { fontSize: 15, fontWeight: "700" },
	emptyDesc: {
		fontSize: 13,
		textAlign: "center",
		paddingHorizontal: 32,
		lineHeight: 20,
	},
});

export default DeviceMonitoringScreen;
