/**
 * AlertsScreen.jsx — React Native
 * Uses app theme (light/dark) + filter functionality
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
import { elementProps, FilterIcon, SearchIcon, useTheme } from "@packages/shared"; // your theme hook
import HeaderComponent from "../components/header_component";

// ─── Data ─────────────────────────────────────────────────────────────────────
const ALL_ALERTS = [
	// Today
	{
		id: 1,
		group: "Today",
		severity: "critical",
		type: "CRITICAL",
		subType: "Device Downtime",
		date: "03-06-2026 08:14 AM",
		timeAgo: "5 hours ago",
		message: "Device offline for 4+ hours. No heartbeat received.",
		location: "Los Angeles > Apartment 1 > Floor 1 > Room 3",
		device: "AC-005",
		acknowledged: false,
	},
	{
		id: 2,
		group: "Today",
		severity: "warning",
		type: "WARNING",
		subType: "Low Voltage",
		date: "03-06-2026 11:14 AM",
		timeAgo: null,
		message: "Low Voltage was detected: 50V (limit: 70V)",
		location: null,
		device: "AC-003",
		acknowledged: false,
	},
	{
		id: 3,
		group: "Today",
		severity: "warning",
		type: "WARNING",
		subType: "High Voltage",
		date: "03-06-2026 12:14 PM",
		timeAgo: null,
		message: "Voltage exceeding safe threshold: 248V (limit: 240V)",
		location: null,
		device: "AC-016",
		acknowledged: false,
	},
	{
		id: 4,
		group: "Today",
		severity: "warning",
		type: "WARNING",
		subType: "High Voltage",
		date: "03-08-2026 10:14 AM",
		timeAgo: "3 hours ago",
		message: "Voltage exceeding safe threshold: 335V (limit: 240V)",
		location: null,
		device: "AC-025",
		acknowledged: false,
	},
	// Yesterday
	{
		id: 5,
		group: "Yesterday",
		severity: "acknowledged",
		type: "WARNING",
		subType: "High Current",
		date: "02-06-2026 08:14 AM",
		timeAgo: null,
		message: "High Current was detected: 1000Amp",
		location: "Los Angeles > Apartment 1 > Floor 1 > Room 3",
		device: "AC-012",
		acknowledged: true,
	},
	{
		id: 6,
		group: "Yesterday",
		severity: "acknowledged",
		type: "WARNING",
		subType: "Low Voltage",
		date: "03-06-2026 07:14 AM",
		timeAgo: "7 hours ago",
		message: "Low Voltage was detected: 50V (limit: 70V)",
		location: null,
		device: null,
		acknowledged: true,
	},
];

const FILTER_TABS = ["All", "Critical", "Warning", "Acknowledged"];

// ─── Filter logic ─────────────────────────────────────────────────────────────
function applyFilter(alerts, filter, search) {
	let result = alerts;

	if (filter === "Critical") {
		result = result.filter((a) => a.severity === "critical");
	} else if (filter === "Warning") {
		result = result.filter((a) => a.severity === "warning");
	} else if (filter === "Acknowledged") {
		result = result.filter((a) => a.acknowledged === true);
	}

	if (search.trim()) {
		const q = search.trim().toLowerCase();
		result = result.filter(
			(a) =>
				a.device?.toLowerCase().includes(q) ||
				a.message?.toLowerCase().includes(q) ||
				a.subType?.toLowerCase().includes(q) ||
				a.location?.toLowerCase().includes(q),
		);
	}

	return result;
}

// ─── Alert Card ───────────────────────────────────────────────────────────────
const AlertCard = ({ alert, theme }) => {
	const isAcknowledged = alert.severity === "acknowledged";
	const isCritical = alert.severity === "critical";

	// Card container colors
	const cardBg = isAcknowledged
		? theme.card2
		: isCritical
		? theme.redSubtleBg
		: theme.activeCard;

	const cardBorderColor = isAcknowledged
		? theme.border
		: isCritical
		? theme.red
		: theme.primaryBrand;

	// Type badge colors
	const typeBadgeBg = isCritical ? theme.redFade : theme.primaryLight;
	const typeBadgeText = isCritical ? theme.red : theme.primaryBrand;

	// Dot color
	const dotColor = isAcknowledged
		? theme.textSecondary
		: isCritical
		? theme.red
		: theme.primaryBrand;

	// Icon circle bg
	const iconBg = isAcknowledged ? theme.card3 : isCritical ? theme.redFade : theme.primaryLight;

	const iconColor = isCritical ? theme.red : theme.primaryBrand;
	const messageColor = isAcknowledged ? theme.textSecondary : theme.text;

	return (
		<View
			{...elementProps("AlertCard_Container")}
			style={[
				styles.card,
				{
					backgroundColor: cardBg,
					borderColor: cardBorderColor,
					opacity: isAcknowledged ? 0.78 : 1,
				},
			]}
		>
			{/* Top row */}
			<View style={styles.cardTop}>
				{/* Triangle icon */}
				<View style={[styles.alertIconWrap, { backgroundColor: iconBg }]}>
					<Text style={[styles.alertIconTriangle, { color: iconColor }]}>▲</Text>
					<Text style={[styles.alertIconBang, { color: iconColor }]}>!</Text>
				</View>

				{/* Badges + date */}
				<View style={styles.cardMeta}>
					<View style={styles.badgeRow}>
						<View
							style={[
								styles.badge,
								{ backgroundColor: typeBadgeBg, borderColor: typeBadgeText + "50" },
							]}
						>
							<Text style={[styles.badgeText, { color: typeBadgeText }]}>{alert.type}</Text>
						</View>
						<View
							style={[styles.badge, { backgroundColor: theme.secondary, borderColor: theme.border }]}
						>
							<Text style={[styles.badgeText, { color: theme.textSecondary }]}>{alert.subType}</Text>
						</View>
					</View>
					<View style={styles.dateRow}>
						<Text style={[styles.dateText, { color: theme.textSecondary }]}>{alert.date}</Text>
						{alert.timeAgo ? (
							<Text style={[styles.dateText, { color: theme.textSecondary }]}>
								{" "}
								({alert.timeAgo})
							</Text>
						) : null}
					</View>
				</View>
			</View>

			{/* Message */}
			<Text style={[styles.cardMessage, { color: messageColor }]}>{alert.message}</Text>

			{/* Location */}
			{alert.location ? (
				<Text style={[styles.cardLocation, { color: theme.textSecondary }]}>{alert.location}</Text>
			) : null}

			{/* Footer */}
			{alert.device ? (
				<View style={styles.cardFooter}>
					<View style={styles.deviceRow}>
						<View style={[styles.dot, { backgroundColor: dotColor }]} />
						<Text
							style={[
								styles.deviceText,
								{ color: isAcknowledged ? theme.textSecondary : theme.textPrimary },
							]}
						>
							{alert.device}
						</Text>
					</View>

					{isAcknowledged ? (
						<View style={styles.acknowledgedRow}>
							<View style={[styles.dot, { backgroundColor: theme.green }]} />
							<Text style={[styles.acknowledgedText, { color: theme.green }]}>Acknowledged</Text>
						</View>
					) : (
						<TouchableOpacity
							{...elementProps("AlertCard_AcknowledgeButton")}
							style={[styles.ackBtn, { backgroundColor: theme.primaryBrand }]}
							activeOpacity={0.8}
						>
							<Text style={[styles.ackBtnText, { color: theme.textButton }]}>Acknowledge</Text>
						</TouchableOpacity>
					)}
				</View>
			) : null}
		</View>
	);
};

// ─── Filter Chip ──────────────────────────────────────────────────────────────
const FilterChip = ({ label, active, onPress, theme }) => (
	<TouchableOpacity
		{...elementProps("AlertsScreen_FilterChip")}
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
		<Text style={styles.emptyIcon}>🔔</Text>
		<Text style={[styles.emptyTitle, { color: theme.text }]}>No alerts found</Text>
		<Text style={[styles.emptyDesc, { color: theme.textSecondary }]}>
			{filter === "All"
				? "You're all caught up!"
				: `No ${filter.toLowerCase()} alerts at the moment.`}
		</Text>
	</View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────
const AlertsScreen = ({ navigation }) => {
	const { theme } = useTheme();

	const [activeFilter, setActiveFilter] = useState("All");
	const [searchText, setSearchText] = useState("");

	// Apply filter + search
	const filtered = useMemo(
		() => applyFilter(ALL_ALERTS, activeFilter, searchText),
		[activeFilter, searchText],
	);

	// Group filtered results by Today / Yesterday
	const groups = useMemo(() => {
		const map = {};
		filtered.forEach((a) => {
			if (!map[a.group]) map[a.group] = [];
			map[a.group].push(a);
		});
		// Keep order: Today first
		const order = ["Today", "Yesterday"];
		return order.filter((g) => map[g]?.length).map((g) => ({ label: g, items: map[g] }));
	}, [filtered]);

	return (
		<SafeAreaView {...elementProps("AlertsScreen_Container")} style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
			{/* ── Header ── */}

			<HeaderComponent menuAvailable={false} title="Recent Alerts" navigation={navigation} />

			<ScrollView
				{...elementProps("AlertsScreen_ScrollView")}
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
								backgroundColor: theme.colors.secondary,
								borderColor: theme.colors.border,
							},
						]}
					>
						<SearchIcon color={theme.colors.textSecondary} />
						<TextInput
							{...elementProps("AlertsScreen_SearchInput")}
							placeholder="Search devices"
							placeholderTextColor={theme.colors.textSecondary}
							style={[styles.searchInput, { color: theme.colors.text }]}
							value={searchText}
							onChangeText={setSearchText}
						/>
						{searchText.length > 0 && (
							<TouchableOpacity {...elementProps("AlertScreen_Button")} onPress={() => setSearchText("")} activeOpacity={0.7}>
								<Text style={[styles.clearBtn, { color: theme.colors.textSecondary }]}>✕</Text>
							</TouchableOpacity>
						)}
					</View>
					<TouchableOpacity
						{...elementProps("AlertsScreen_FilterButton")}
						style={[
							styles.filterIconBtn,
							{ backgroundColor: theme.colors.secondary, borderColor: theme.colors.border },
						]}
						activeOpacity={0.7}
					>
						<FilterIcon />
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
							theme={theme.colors}
						/>
					))}
				</ScrollView>

				{/* ── Alert groups or empty ── */}
				{groups.length === 0 ? (
					<EmptyState filter={activeFilter} theme={theme} />
				) : (
					groups.map((group) => (
						<View key={group.label}>
							<Text style={[styles.sectionLabel, { color: theme.colors.text }]}>{group.label}</Text>
							{group.items.map((alert) => (
								<AlertCard key={alert.id} alert={alert} theme={theme.colors} />
							))}
						</View>
					))
				)}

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
		justifyContent: "space-between",
		paddingHorizontal: 20,
		paddingVertical: 14,
	},
	backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
	backArrow: { fontSize: 22, fontWeight: "400" },
	headerTitle: { fontSize: 18, fontWeight: "600", letterSpacing: 0.2 },
	headerRight: { width: 36 },

	// Scroll
	scroll: { flex: 1 },
	scrollContent: { paddingHorizontal: 16, paddingTop: 4 },

	// Search
	searchRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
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
	searchEmoji: { fontSize: 14 },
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
	sliderIcon: { gap: 4, alignItems: "flex-start" },
	sliderLine: { width: 18, height: 2, borderRadius: 2 },

	// Filter chips
	filterScroll: { marginBottom: 18 },
	filterScrollContent: { flexDirection: "row", gap: 8, paddingRight: 8 },
	filterChip: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 50, borderWidth: 1.5 },
	filterChipText: { fontSize: 13, fontWeight: "500" },

	// Section
	sectionLabel: {
		fontSize: 16,
		fontWeight: "700",
		marginBottom: 12,
		marginLeft: 2,
		marginTop: 4,
	},

	// Card
	card: { borderRadius: 16, borderWidth: 1.5, padding: 14, marginBottom: 12 },
	cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 10 },

	// Icon
	alertIconWrap: {
		width: 40,
		height: 40,
		borderRadius: 20,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	alertIconTriangle: { fontSize: 18, lineHeight: 22, position: "absolute" },
	alertIconBang: { fontSize: 11, fontWeight: "800", marginTop: 2 },

	// Meta
	cardMeta: { flex: 1, gap: 5 },
	badgeRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
	badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1 },
	badgeText: { fontSize: 10, fontWeight: "600", letterSpacing: 0.3 },
	dateRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
	dateText: { fontSize: 10 },

	// Body
	cardMessage: { fontSize: 13, fontWeight: "600", lineHeight: 19, marginBottom: 4 },
	cardLocation: { fontSize: 10, marginBottom: 6, lineHeight: 15 },

	// Footer
	cardFooter: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginTop: 8,
	},
	deviceRow: { flexDirection: "row", alignItems: "center", gap: 6 },
	dot: { width: 8, height: 8, borderRadius: 4 },
	deviceText: { fontSize: 12, fontWeight: "600" },
	ackBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 10 },
	ackBtnText: { fontSize: 12, fontWeight: "600" },
	acknowledgedRow: { flexDirection: "row", alignItems: "center", gap: 5 },
	acknowledgedText: { fontSize: 12, fontWeight: "600" },

	// Empty state
	emptyWrap: { alignItems: "center", paddingVertical: 56, gap: 8 },
	emptyIcon: { fontSize: 40, marginBottom: 8 },
	emptyTitle: { fontSize: 16, fontWeight: "700" },
	emptyDesc: { fontSize: 13, textAlign: "center", paddingHorizontal: 32, lineHeight: 20 },
});

export default AlertsScreen;
