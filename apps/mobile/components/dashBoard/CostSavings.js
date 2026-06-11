import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors, spacing, radius, shadow } from "./Theme";
import { costSavings } from "./mockdata";
import { ArrowIcon, useTheme, elementProps } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";

function SavingsCard({ item }) {
	const { theme } = useTheme();
	const isUp = item.trendUp;
	const tintColor = isUp ? theme.colors.green : theme.colors.red;
	const bgColor = isUp ? theme.colors.greenLight : theme.colors.redSubtleBg;
	const badgeBg = isUp ? theme.colors.greenHierarchy1 : theme.colors.redFade;

	return (
		<View
          {...elementProps("CostSavings_Container")} style={[styles.card, { backgroundColor: bgColor }]}>
			{/* Top row: month + trend */}
			<View style={styles.cardTop}>
				<Text style={[styles.monthLabel, { color: tintColor }]}>{item.month}</Text>
				<View style={styles.trendWrap}>
					<View style={styles.trendRow}>
						<Text style={[styles.trendIcon, { color: tintColor }]}>{isUp ? "↗" : "↘"}</Text>
						<View style={[styles.trendBadge, { backgroundColor: badgeBg }]}>
							<Text style={[styles.trendText, { color: tintColor }]}>{item.trend}</Text>
						</View>
					</View>
					<Text style={styles.vsText}>{item.vs}</Text>
				</View>
			</View>

			{/* Amount row */}
			<View style={styles.amountRow}>
				<Text style={[styles.amount, { color: tintColor }]}>{item.amount}</Text>
				<Text style={[styles.statusLabel, { color: tintColor }]}>{item.label}</Text>
			</View>
		</View>
	);
}

export default function CostSavings() {
	const { theme } = useTheme();
	const navigate = useNavigation();
	return (
		<View style={[styles.section, { backgroundColor: theme.colors.card1 }]}>
			<View style={styles.header}>
				<View>
					<Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Cost Savings</Text>
					<Text style={[styles.sectionSub, { color: theme.colors.textSecondary }]}>
						Monthly overview
					</Text>
				</View>
				<TouchableOpacity
					{...elementProps("CostSavings_Button")}
					style={styles.viewMoreBtn}
					activeOpacity={0.7}
					onPress={() => {
						navigate.navigate("CostSavings");
					}}
				>
					<Text style={styles.viewMoreText}>View More</Text>
					<ArrowIcon height={10} color={theme.colors.primaryBrand} direction="right" />
				</TouchableOpacity>
			</View>

			<View style={styles.cards}>
				{costSavings.map((item, i) => (
					<SavingsCard key={i} item={item} />
				))}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	section: {
		marginBottom: spacing.md,
		borderRadius: radius.lg,
		padding: spacing.md,
		...shadow.card,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: spacing.md,
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: "800",
		letterSpacing: -0.3,
	},
	sectionSub: {
		fontSize: 11,
		color: colors.textMuted,
		marginTop: 1,
	},
	viewMoreBtn: {
		flexDirection: "row",
		alignItems: "center",
		paddingTop: 2,
	},
	viewMoreText: {
		fontSize: 12,
		color: colors.primary,
		fontWeight: "600",
	},
	cards: {
		gap: spacing.sm,
	},
	card: {
		borderRadius: radius.lg,
		padding: spacing.md,
	},
	cardTop: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: spacing.sm,
	},
	monthLabel: {
		fontSize: 11,
		fontWeight: "800",
		letterSpacing: 0.8,
		textTransform: "uppercase",
	},
	trendWrap: {
		alignItems: "flex-end",
		gap: 2,
	},
	trendRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.xs,
	},
	trendIcon: {
		fontSize: 16,
		fontWeight: "700",
	},
	trendBadge: {
		paddingHorizontal: spacing.sm,
		paddingVertical: 2,
		borderRadius: radius.sm,
	},
	trendText: {
		fontSize: 11,
		fontWeight: "700",
	},
	vsText: {
		fontSize: 10,
		color: colors.textMuted,
	},
	amountRow: {
		flexDirection: "row",
		alignItems: "baseline",
		gap: spacing.sm,
	},
	amount: {
		fontSize: 26,
		fontWeight: "800",
		letterSpacing: -0.5,
	},
	statusLabel: {
		fontSize: 13,
		fontWeight: "600",
	},
});
