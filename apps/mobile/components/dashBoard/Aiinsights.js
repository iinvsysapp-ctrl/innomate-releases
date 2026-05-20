import { useTheme, elementProps } from "@packages/shared";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import Svg, { Rect, Path, Polyline, Circle } from "react-native-svg";

// ── Theme ─────────────────────────────────────────────────────────────────────
const colors = {
	background: "#F8F9FB",
	card: "#FFFFFF",
	cardInner: "#FFF8EE",
	textPrimary: "#1A1D23",
	textSecondary: "#6B7280",
	amber: "#F59E0B",
	amberDark: "#C8922A",
	amberLight: "#FEF3C7",
	amberBorder: "rgba(245,158,11,0.15)",
	red: "#EF4444",
	green: "#22C55E",
	greenLight: "#D1FAE5",
	blue: "#3B82F6",
	border: "#E5E7EB",
	muted: "#9CA3AF",
	grayBadgeBorder: "#D1D5DB",
};

// ── Icons (react-native-svg) ──────────────────────────────────────────────────

const HighPowerIcon = () => (
	<Svg width={36} height={36} viewBox="0 0 36 36">
		<Rect width={36} height={36} rx={10} fill="#FEF3C7" />
		<Path
			d="M19 5L10 19h8l-1.5 12 9-14h-8L19 5z"
			fill="#F59E0B"
			stroke="#D97706"
			strokeWidth={0.8}
			strokeLinejoin="round"
		/>
	</Svg>
);

const ForecastIcon = () => (
	<Svg width={36} height={36} viewBox="0 0 36 36">
		<Rect width={36} height={36} rx={10} fill="#EFF6FF" />
		<Polyline
			points="6,26 11,18 16,21 22,12 29,15"
			fill="none"
			stroke="#3B82F6"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Circle cx={6} cy={26} r={2} fill="#3B82F6" />
		<Circle cx={11} cy={18} r={2} fill="#3B82F6" />
		<Circle cx={16} cy={21} r={2} fill="#3B82F6" />
		<Circle cx={22} cy={12} r={2} fill="#3B82F6" />
		<Circle cx={29} cy={15} r={2} fill="#3B82F6" />
	</Svg>
);

const EfficiencyIcon = () => (
	<Svg width={36} height={36} viewBox="0 0 36 36">
		<Rect width={36} height={36} rx={10} fill="#F0FDF4" />
		<Path
			d="M6 27 A12 12 0 0 1 30 27"
			fill="none"
			stroke="#D1FAE5"
			strokeWidth={4}
			strokeLinecap="round"
		/>
		<Path
			d="M6 27 A12 12 0 0 1 18 15"
			fill="none"
			stroke="#22C55E"
			strokeWidth={4}
			strokeLinecap="round"
		/>
		<Circle cx={18} cy={27} r={2} fill="#22C55E" />
	</Svg>
);

// ── Mini Visuals ──────────────────────────────────────────────────────────────

const ForecastLine = () => (
	<Svg width={80} height={36} viewBox="0 0 80 36">
		<Polyline
			points="0,30 12,22 24,25 36,14 50,18 64,8 80,4"
			fill="none"
			stroke="#3B82F6"
			strokeWidth={1.8}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeDasharray="4 3"
		/>
		{[
			[0, 30],
			[12, 22],
			[24, 25],
			[36, 14],
			[50, 18],
			[64, 8],
			[80, 4],
		].map(([x, y], i) => (
			<Circle key={i} cx={x} cy={y} r={2} fill="#3B82F6" />
		))}
	</Svg>
);

const GaugeArc = () => (
	<Svg width={60} height={36} viewBox="0 0 60 36">
		<Path
			d="M5 34 A25 25 0 0 1 55 34"
			fill="none"
			stroke="#E5E7EB"
			strokeWidth={5}
			strokeLinecap="round"
		/>
		<Path
			d="M5 34 A25 25 0 0 1 30 9"
			fill="none"
			stroke="#22C55E"
			strokeWidth={5}
			strokeLinecap="round"
		/>
		<Circle cx={30} cy={34} r={2.5} fill="#22C55E" />
	</Svg>
);

// ── ComingSoon Badge ──────────────────────────────────────────────────────────

const ComingSoon = ({ yellow = false }) => {
	const { theme } = useTheme();
	return (
		<View
			{...elementProps("Aiinsights_Container")}
			style={[styles.badge, yellow ? styles.badgeYellow : styles.badgeGray]}
		>
			<Text
				style={[
					styles.badgeText,
					{ color: yellow ? colors.amberDark : theme.colors.textSecondary },
				]}
			>
				Coming Soon
			</Text>
		</View>
	);
};

// ── Info Row ──────────────────────────────────────────────────────────────────

const InfoRow = ({ icon, label, value, valueColor, isLast = false }) => (
	<View style={[styles.infoRow, !isLast && styles.infoRowBorder]}>
		<View style={styles.infoRowLeft}>
			<Text style={styles.infoIcon}>{icon}</Text>
			<Text style={styles.infoLabel}>{label}</Text>
		</View>
		<Text style={[styles.infoValue, { color: valueColor || colors.textPrimary }]}>{value}</Text>
	</View>
);

// ── High Power Insights ───────────────────────────────────────────────────────

const HighPowerInsights = () => {
	const { theme } = useTheme();
	return (
		<View style={[styles.card, { backgroundColor: theme.colors.card1, marginBottom: 12 }]}>
			<View style={styles.cardHeader}>
				<HighPowerIcon />
				<View style={styles.cardHeaderText}>
					<View style={styles.titleRow}>
						<Text style={[styles.cardTitle, { flex: 1, color: theme.colors.text }]}>
							High Power Consuming AC Insights
						</Text>
						<ComingSoon yellow />
					</View>
					<Text style={styles.aiTag}>⚡ AI-powered energy insight</Text>
				</View>
			</View>

			<View style={styles.infoBox}>
				<InfoRow icon="📍" label="Location" value="Building A – Floor 3" />
				<InfoRow icon="❄️" label="Device" value="AC Unit #AC-203" />
				<InfoRow
					icon="⚡"
					label="Power Consumption"
					value="Higher than normal"
					valueColor={colors.red}
					isLast
				/>
			</View>

			<Text style={[styles.footnote, { color: theme.colors.textSecondary }]}>
				AI will automatically detect AC units with abnormal energy consumption and provide
				optimisation insights once sufficient data is collected.
			</Text>
		</View>
	);
};
// ── AI Usage Forecast ─────────────────────────────────────────────────────────

const AIForecast = () => {
	const { theme } = useTheme();
	return (
		<View style={[styles.card, { backgroundColor: theme.colors.card1, marginBottom: 12 }]}>
			<View style={styles.rowLayout}>
				<ForecastIcon />
				<View style={styles.cardHeaderText}>
					<View style={[styles.titleRow, { marginBottom: 6 }]}>
						<Text style={[styles.cardTitle, { color: theme.colors.text }]}>AI Usage Forecast</Text>
						<ComingSoon />
					</View>
					<Text style={[styles.cardDesc, { color: theme.colors.textSecondary }]}>
						Predict upcoming device activity and energy demand using AI-powered analytics and
						historical performance data.
					</Text>
				</View>
				<View style={styles.previewBox}>
					<ForecastLine />
					<Text style={[styles.previewLabel, { color: theme.colors.textSecondary }]}>
						Forecast preview
					</Text>
				</View>
			</View>
		</View>
	);
};
// ── AI Efficiency Score ───────────────────────────────────────────────────────

const AIEfficiencyScore = () => {
	const { theme } = useTheme();
	return (
		<View style={[styles.card, { backgroundColor: theme.colors.card1 }]}>
			<View style={styles.rowLayout}>
				<EfficiencyIcon />
				<View style={styles.cardHeaderText}>
					<View style={[styles.titleRow, { marginBottom: 6 }]}>
						<Text style={[styles.cardTitle, { color: theme.colors.text }]}>AI Efficiency Score</Text>
						<ComingSoon />
					</View>
					<Text style={[styles.cardDesc, { marginBottom: 5, color: theme.colors.textSecondary }]}>
						Measure how efficiently your devices are operating using AI-driven analysis of energy
						usage, runtime behaviour, and performance patterns.
					</Text>
					<Text style={[styles.cardDesc, { color: theme.colors.textSecondary }]}>
						Efficiency scoring insights will be available as the AI engine learns from your system
						data.
					</Text>
				</View>
				<View style={styles.previewBox}>
					<GaugeArc />
					<Text style={[styles.previewLabel, { color: theme.colors.textSecondary }]}>
						Score pending
					</Text>
				</View>
			</View>
		</View>
	);
};

// ── Main Component ────────────────────────────────────────────────────────────

export default function AIInsights() {
	return (
		<>
			<HighPowerInsights />
			<AIForecast />
			<AIEfficiencyScore />
		</>
	);
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	scroll: {
		flex: 1,
		backgroundColor: colors.background,
	},
	container: {
		width: "100%",
	},

	// Card
	card: {
		borderRadius: BORDER_RADIUS.md,
		padding: 16,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.06,
		shadowRadius: 10,
		elevation: 3,
	},

	// Card header
	cardHeader: {
		flexDirection: "row",
		alignItems: "flex-start",
		marginBottom: 14,
	},
	cardHeaderText: {
		flex: 1,
		marginLeft: 12,
	},

	// Row layout (icon + content + preview side by side)
	rowLayout: {
		flexDirection: "row",
		alignItems: "flex-start",
	},

	// Title + badge side by side
	titleRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
		gap: 8,
	},

	cardTitle: {
		fontSize: 13,
		fontWeight: "700",
		lineHeight: 18,
		flexShrink: 1,
	},

	aiTag: {
		fontSize: 10,
		fontWeight: "600",
		color: colors.amber,
		marginTop: 3,
	},

	cardDesc: {
		fontSize: 11,
		lineHeight: 17,
	},

	footnote: {
		fontSize: 11,
		color: colors.muted,
		lineHeight: 17,
	},

	// Badge
	badge: {
		paddingHorizontal: 9,
		paddingVertical: 3,
		borderRadius: 999,
		borderWidth: 1,
		flexShrink: 0,
	},
	badgeYellow: {
		borderColor: colors.amberDark,
	},
	badgeGray: {
		borderColor: colors.grayBadgeBorder,
	},
	badgeText: {
		fontSize: 10,
		fontWeight: "600",
	},

	// Info box
	infoBox: {
		backgroundColor: colors.cardInner,
		borderWidth: 1,
		borderColor: colors.amberBorder,
		borderRadius: BORDER_RADIUS.md,
		marginBottom: 12,
		overflow: "hidden",
	},
	infoRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 14,
		paddingVertical: 9,
	},
	infoRowBorder: {
		borderBottomWidth: 1,
		borderBottomColor: "rgba(245,158,11,0.15)",
	},
	infoRowLeft: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	infoIcon: {
		fontSize: 13,
	},
	infoLabel: {
		fontSize: 11,
		color: colors.textSecondary,
	},
	infoValue: {
		fontSize: 11,
		fontWeight: "600",
		color: colors.textPrimary,
	},

	// Preview (mini chart/gauge)
	previewBox: {
		alignItems: "center",
		marginTop: 2,
		marginLeft: 8,
		flexShrink: 0,
	},
	previewLabel: {
		fontSize: 10,
		marginTop: 3,
	},
});
