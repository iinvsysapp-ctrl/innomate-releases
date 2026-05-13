import React from "react";
import {
	View,
	Text,
	ScrollView,
	StyleSheet,
	TouchableOpacity,
	StatusBar,
	SafeAreaView,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { elementProps, useTheme } from "@packages/shared"; // adjust to your import path
import HeaderComponent from "../components/header_component";

// ── Data ──────────────────────────────────────────────────────────────────────
const savingsData = [
	{
		month: "MARCH 2024",
		amount: "45,600",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs February 2024",
		positive: true,
	},
	{
		month: "FEBRUARY 2024",
		amount: "38,200",
		status: "Overspent",
		pct: "-12.5%",
		vs: "vs January 2024",
		positive: false,
	},
	{
		month: "JANUARY 2024",
		amount: "45,600",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs December 2023",
		positive: true,
	},
	{
		month: "DECEMBER 2023",
		amount: "38,200",
		status: "Overspent",
		pct: "-12.5%",
		vs: "vs November 2023",
		positive: false,
	},
	{
		month: "NOVEMBER 2023",
		amount: "18,200",
		status: "Overspent",
		pct: "-12.5%",
		vs: "vs October 2023",
		positive: false,
	},
	{
		month: "OCTOBER 2024",
		amount: "22,600",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs September 2023",
		positive: true,
	},
	{
		month: "SEPTEMBER 2024",
		amount: "35,900",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs August 2023",
		positive: true,
	},
	{
		month: "AUGUST 2024",
		amount: "45,600",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs July 2023",
		positive: true,
	},
];

// ── SVG Icons ─────────────────────────────────────────────────────────────────
const TrendUpIcon = ({ color }) => (
	<Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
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

const TrendDownIcon = ({ color }) => (
	<Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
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

const BackIcon = ({ color }) => (
	<Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
		<Path
			d="M19 12H5M5 12L11 6M5 12L11 18"
			stroke={color}
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

// ── Month Card ────────────────────────────────────────────────────────────────
const MonthCard = ({ item }) => {
	const { theme } = useTheme();
	const p = item.positive;

	const cardBg = p ? theme.colors.greenHierarchy1 : theme.colors.redFade;
	const accent = p ? theme.colors.green : theme.colors.red;
	const vsColor = theme.colors.textSecondary;

	return (
		<View {...elementProps("MonthCard_Container")} style={[styles.card, { backgroundColor: cardBg }]}>
			{/* LEFT: month label + amount */}
			<View style={styles.cardLeft}>
				<Text style={[styles.monthLabel, { color: accent }]}>{item.month}</Text>
				<View style={styles.amountRow}>
					<Text style={[styles.amount, { color: accent }]}>₹ {item.amount}</Text>
					<Text style={[styles.status, { color: accent }]}>{item.status}</Text>
				</View>
			</View>

			{/* RIGHT: icon + pct badge + vs text */}
			<View style={styles.cardRight}>
				<View style={styles.pctRow}>
					{p ? <TrendUpIcon color={accent} /> : <TrendDownIcon color={accent} />}
					{p ? (
						<View style={[styles.pctBadge, { backgroundColor: theme.colors.greenHierarchy1 }]}>
							<Text style={[styles.pctText, { color: accent }]}>{item.pct}</Text>
						</View>
					) : (
						<View style={[styles.pctBadge, { backgroundColor: theme.colors.redSubtleBg }]}>
							<Text style={[styles.pctBadgeText, { color: accent }]}>{item.pct}</Text>
						</View>
					)}
				</View>
				<Text style={[styles.vsText, { color: vsColor }]}>{item.vs}</Text>
			</View>
		</View>
	);
};

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function CostSavings({ navigation }) {
	const { theme } = useTheme();

	return (
		<SafeAreaView {...elementProps("CostSavings_Container")} style={[styles.safe, { backgroundColor: theme.colors.background }]}>
			<HeaderComponent navigation={navigation} title="Cost Savings" menuAvailable={false} />

			<ScrollView {...elementProps("CostSavings_ScrollView")} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
				{savingsData.map((item, i) => (
					<MonthCard key={i} item={item} />
				))}
			</ScrollView>
		</SafeAreaView>
	);
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	safe: {
		flex: 1,
	},

	// Header
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 20,
		paddingVertical: 14,
		borderBottomWidth: StyleSheet.hairlineWidth,
	},
	backBtn: {
		width: 36,
		alignItems: "flex-start",
		justifyContent: "center",
	},
	headerTitle: {
		fontSize: 17,
		fontWeight: "700",
		flex: 1,
		textAlign: "center",
	},

	// List
	list: {
		padding: 16,
		paddingBottom: 32,
		gap: 10,
	},

	// Card
	card: {
		borderRadius: 30,
		paddingHorizontal: 18,
		paddingVertical: 16,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	cardLeft: {
		flex: 1,
	},
	cardRight: {
		alignItems: "flex-end",
		gap: 5,
	},

	// Month label
	monthLabel: {
		fontSize: 11,
		fontWeight: "700",
		letterSpacing: 0.8,
		marginBottom: 6,
	},

	// Amount row
	amountRow: {
		flexDirection: "row",
		alignItems: "baseline",
		gap: 6,
	},
	amount: {
		fontSize: 26,
		fontWeight: "800",
	},
	status: {
		fontSize: 13,
		fontWeight: "600",
	},

	// Trend row
	pctRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
	},
	pctText: {
		fontSize: 12,
		fontWeight: "700",
	},
	pctBadge: {
		borderRadius: 12,
		paddingHorizontal: 7,
		paddingVertical: 2,
	},
	pctBadgeText: {
		fontSize: 11,
		fontWeight: "700",
	},
	vsText: {
		fontSize: 11,
	},
});
