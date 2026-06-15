import React, { useMemo } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useTheme, computeInsights, WaveIcon } from "@packages/shared";

// ─── StatGrid ─────────────────────────────────────────────────────────────────
const StatGrid = ({ device, theme }) => {
	const { energy, runtime, status, alert } = device;

	const stats = [
		{
			label: "Energy",
			value: energy !== null ? `${energy} kWh` : "—",
			sub: energy !== null && energy >= 100 ? "above avg by 45%" : "this month",
			color: theme.colors.green,
		},
		{
			label: "Runtime",
			value: runtime,
			sub: alert === "Sustained Usage" ? "Sustained Usage condition" : "Operating normally",
			color: alert ? theme.colors.primaryBrand : theme.colors.text,
		},
		{
			label: "Status",
			value: status,
			sub: status === "ON" ? "operating normally" : "powered off",
			color: status === "ON" ? theme.colors.green : theme.colors.red,
		},
		{
			label: "Operational Status",
			value: alert ?? "Stable",
			sub: alert ? "Devices under continuous operation" : "no issues detected",
			color: alert ? theme.colors.primaryBrand : theme.colors.green,
		},
	];

	return (
		<View style={styles.statGrid}>
			{stats.map((s) => (
				<View
					key={s.label}
					style={[styles.statCard, { backgroundColor: theme.colors.background }]}
				>
					<Text style={[styles.statCardLabel, { color: theme.colors.textSecondary }]}>
						{s.label}
					</Text>
					<Text style={[styles.statCardValue, { color: s.color }]}>{s.value}</Text>
					<Text style={[styles.statCardSub, { color: theme.colors.textSecondary }]}>{s.sub}</Text>
				</View>
			))}
		</View>
	);
};

// ─── InsightCard ──────────────────────────────────────────────────────────────
const getInsightStyle = (type, isDark, theme) => {
	const map = {
		green: {
			bg: isDark ? theme.colors.greenLight : theme.colors.greenHierarchy1,
			color: isDark ? theme.colors.darkGreen : "#3B6D11",
			bar: theme.colors.green,
			track: isDark ? theme.colors.greenLight : "#C4E8CC",
		},
		primary: {
			bg: isDark ? "#2e1f08" : "#FAEEDA",
			color: isDark ? "#c07820" : "#854F0B",
			bar: "#C07820",
			track: isDark ? "#2e1f08" : "#f5d9a8",
		},
		blue: {
			bg: isDark ? theme.colors.blueVeryLight : "#C7E3FF",
			color: theme.colors.blue,
			bar: theme.colors.blue,
			track: isDark ? theme.colors.blueVeryLight : "#C7E3FF",
		},
		grey: {
			bg: isDark ? theme.colors.blueVeryLight : "#C7E3FF",
			color: theme.colors.blue,
			bar: theme.colors.blue,
			track: isDark ? theme.colors.blueVeryLight : "#C7E3FF",
		},
	};
	return map[type] || map.grey;
};

const InsightCard = ({ insight, theme }) => {
	const isDark = theme.mode === "dark";
	const s = getInsightStyle(insight.color, isDark, theme);
	const IconComponent = typeof insight.icon === "function" ? insight.icon : null;
	const hasBar = typeof insight.progress === "number";

	return (
		<View style={[styles.insightCard, { backgroundColor: theme.colors.background }]}>
			<View style={styles.insightRow}>
				<View style={[styles.insightIconWrap, { backgroundColor: s.bg }]}>
					{IconComponent ? <IconComponent color={s.color} height={14} /> : null}
				</View>
				<View style={styles.insightTextWrap}>
					<Text style={[styles.insightTitle, { color: theme.colors.text }]}>{insight.title}</Text>
					<Text style={[styles.insightDesc, { color: theme.colors.textSecondary }]}>
						{insight.desc}
					</Text>
				</View>
				{insight.meta ? (
					<View style={[styles.insightMeta, { backgroundColor: s.bg }]}>
						<Text style={[styles.insightMetaText, { color: s.color }]}>{insight.meta}</Text>
					</View>
				) : null}
			</View>

			{hasBar && (
				<View style={styles.barWrap}>
					<View style={[styles.barTrack, { backgroundColor: s.track }]}>
						<View
							style={[
								styles.barFill,
								{ width: `${insight.progress}%`, backgroundColor: s.bar },
							]}
						/>
					</View>
					<View style={styles.barFooter}>
						{insight.sub ? (
							<Text style={[styles.barSub, { color: theme.colors.textSecondary }]}>
								{insight.sub}
							</Text>
						) : null}
						<Text style={[styles.barPct, { color: s.color }]}>{insight.progress}%</Text>
					</View>
				</View>
			)}
		</View>
	);
};

// ─── InspectorPanel ───────────────────────────────────────────────────────────
const InspectorPanel = ({ device, allDevices = [] }) => {
	const { theme } = useTheme();

	if (!device) return null;

	const { name, type, device_name, location } = device;
	const locStr = Array.isArray(location) ? location.join(" > ") : location ?? "—";

	const insights = useMemo(() => computeInsights(device, allDevices), [device, allDevices]);

	return (
		<ScrollView
			style={[styles.wrap, { backgroundColor: theme.colors.card1 }]}
			contentContainerStyle={styles.content}
			showsVerticalScrollIndicator={false}
		>
			{/* Header */}
			<View style={[styles.header, { borderBottomColor: theme.colors.divider1 }]}>
				<View style={[styles.headerIcon, { backgroundColor: theme.colors.greenHierarchy1 }]}>
					<WaveIcon color={theme.colors.green} />
				</View>
				<View style={styles.headerText}>
					<Text style={[styles.headerName, { color: theme.colors.text }]}>{name}</Text>
					<Text
						style={[styles.headerSub, { color: theme.colors.textSecondary }]}
						numberOfLines={1}
					>
						{device_name}
					</Text>
				</View>
			</View>

			{/* Detail Inspector */}
			<Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
				Detail Inspector
			</Text>
			<StatGrid device={device} theme={theme} />

			{/* Device Information */}
			<Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
				Device Information
			</Text>
			<View style={[styles.infoCard, { backgroundColor: theme.colors.background }]}>
				{[
					["Type", type],
					["Location", locStr],
				].map(([label, val], i, arr) => (
					<View
						key={label}
						style={[
							styles.infoRow,
							i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.colors.divider1 },
						]}
					>
						<Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
						<Text
							style={[styles.infoValue, { color: theme.colors.text }]}
							numberOfLines={2}
						>
							{val}
						</Text>
					</View>
				))}
			</View>

			{/* Key Insights */}
			<Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
				Key Insights
			</Text>
			{insights.map((ins, i) => (
				<InsightCard key={i} insight={ins} theme={theme} />
			))}
		</ScrollView>
	);
};

export default InspectorPanel;

const styles = StyleSheet.create({
	wrap: { flex: 1 },
	content: { paddingBottom: 24 },

	// Header
	header: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		paddingHorizontal: 16,
		paddingTop: 10,
		paddingBottom: 8,
		borderBottomWidth: 0.5,
	},
	headerIcon: {
		width: 30,
		height: 30,
		borderRadius: 15,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	headerText: { flex: 1, minWidth: 0 },
	headerName: { fontSize: 14, fontWeight: "700" },
	headerSub: { fontSize: 10 },

	// Section labels
	sectionLabel: {
		fontSize: 9,
		fontWeight: "700",
		textTransform: "uppercase",
		letterSpacing: 0.7,
		marginTop: 14,
		marginBottom: 8,
		marginHorizontal: 14,
	},

	// StatGrid
	statGrid: {
		flexDirection: "row",
		flexWrap: "wrap",
		gap: 8,
		paddingHorizontal: 14,
	},
	statCard: {
		width: "47%",
		borderRadius: 10,
		paddingHorizontal: 12,
		paddingVertical: 10,
	},
	statCardLabel: { fontSize: 9, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 3 },
	statCardValue: { fontSize: 17, fontWeight: "800", letterSpacing: -0.4 },
	statCardSub: { fontSize: 10, marginTop: 2 },

	// Device info rows
	infoCard: { borderRadius: 10, overflow: "hidden", marginHorizontal: 14 },
	infoRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingHorizontal: 12,
		paddingVertical: 7,
	},
	infoLabel: { fontSize: 11 },
	infoValue: { fontSize: 11, fontWeight: "600", textAlign: "right", maxWidth: "60%" },

	// Insight cards
	insightCard: {
		borderRadius: 10,
		paddingHorizontal: 12,
		paddingVertical: 10,
		marginBottom: 8,
		marginHorizontal: 14,
	},
	insightRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
	insightIconWrap: {
		width: 28,
		height: 28,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	insightTextWrap: { flex: 1, minWidth: 0 },
	insightTitle: { fontSize: 11, fontWeight: "700", lineHeight: 15 },
	insightDesc: { fontSize: 10, marginTop: 2, lineHeight: 14 },
	insightMeta: {
		paddingHorizontal: 8,
		paddingVertical: 2,
		borderRadius: 6,
		alignSelf: "flex-start",
		marginTop: 2,
		flexShrink: 0,
	},
	insightMetaText: { fontSize: 9, fontWeight: "800", letterSpacing: 0.5 },

	// Progress bar
	barWrap: { marginTop: 8, gap: 4 },
	barTrack: { height: 3, borderRadius: 2, overflow: "hidden" },
	barFill: { height: "100%", borderRadius: 2 },
	barFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
	barSub: { fontSize: 9 },
	barPct: { fontSize: 9, fontWeight: "700" },
});
