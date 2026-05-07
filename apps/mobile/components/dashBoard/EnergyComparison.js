import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, radius, shadow } from "./Theme";
import { comparisonData } from "./mockdata";
import { rfFromPx } from "../../config/responsiveConvert";
import { useTheme, elementProps } from "@packages/shared";

const MAX_VALUE = 5000;
const BAR_HEIGHT = 160;

export default function EnergyComparisonChart() {
	const { theme } = useTheme();
	return (
		<View
          {...elementProps("EnergyComparison_Container")} style={[styles.card, { backgroundColor: theme.colors.card1 }]}>
			<Text style={[styles.title, { color: theme.colors.text }]}>
				Energy Consumption Comparison - March
			</Text>
			<Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
				Apartment energy usage comparison (units)
			</Text>

			<View style={styles.chartContainer}>
				{/* Y axis */}
				<View style={styles.yAxis}>
					{[5000, 4000, 3000, 2000, 1000, 0].map((val) => (
						<Text key={val} style={[styles.yLabel, { color: theme.colors.textSecondary }]}>
							{val >= 1000 ? val / 1000 + "k" : val}
						</Text>
					))}
				</View>

				{/* Grid lines + bars */}
				<View style={styles.barsArea}>
					<View style={styles.gridLines}>
						{[0, 1, 2, 3, 4, 5].map((i) => (
							<View key={i} style={[styles.gridLine, { color: theme.colors.divider1 }]} />
						))}
					</View>

					<View style={styles.barsRow}>
						{comparisonData.map((item, i) => {
							const barH = (item.value / MAX_VALUE) * BAR_HEIGHT;
							return (
								<View key={i} style={styles.barCol}>
									<Text style={[styles.barValue, { color: theme.colors.textSecondary }]}>
										{item.value.toLocaleString()}
									</Text>
									<View
										style={[styles.bar, { height: barH, backgroundColor: theme.colors.primaryBrand }]}
									/>
									<Text style={[styles.barLabel, { color: theme.colors.textSecondary }]}>
										{item.name}
									</Text>
								</View>
							);
						})}
					</View>
				</View>
			</View>

			<View style={styles.insightBox}>
				<Text style={styles.insightIcon}>💡</Text>
				<Text style={[styles.insightText, { color: theme.colors.textSecondary }]}>
					Apartment B consumed about 13.84% more energy than Apartment A this month.
				</Text>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	card: {
		marginBottom: spacing.md,
		backgroundColor: colors.white,
		borderRadius: radius.lg,
		padding: spacing.md,
		...shadow.card,
	},
	title: {
		fontSize: rfFromPx(18),
		fontWeight: "700",
	},
	sub: {
		fontSize: 10,
		color: colors.textMuted,
		marginTop: 2,
		marginBottom: spacing.lg,
	},
	chartContainer: {
		flexDirection: "row",
		alignItems: "flex-end",
		height: BAR_HEIGHT + 20,
	},
	yAxis: {
		height: BAR_HEIGHT + 20,
		justifyContent: "space-between",
		marginRight: spacing.sm,
		paddingBottom: 20,
	},
	yLabel: {
		fontSize: 9,
		color: colors.textMuted,
		textAlign: "right",
		width: 26,
	},
	barsArea: {
		flex: 1,
		height: BAR_HEIGHT,
		position: "relative",
	},
	gridLines: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		justifyContent: "space-between",
	},
	gridLine: {
		height: 1,
	},
	barsRow: {
		flex: 1,
		flexDirection: "row",
		alignItems: "flex-end",
		justifyContent: "space-evenly",
		height: BAR_HEIGHT,
	},
	barCol: {
		alignItems: "center",
		width: 70,
	},
	barValue: {
		fontSize: 10,
		marginBottom: 4,
		fontWeight: "500",
	},
	bar: {
		width: 48,
		borderTopLeftRadius: 4,
		borderTopRightRadius: 4,
	},
	barLabel: {
		fontSize: 10,
		color: colors.textMuted,
		marginTop: 6,
		textAlign: "center",
	},
	insightBox: {
		flexDirection: "row",
		alignItems: "flex-start",
		backgroundColor: colors.amberBg,
		borderWidth: 1,
		borderColor: colors.amberBorder,
		borderRadius: radius.md,
		padding: spacing.sm,
		marginTop: spacing.md,
		gap: spacing.sm,
	},
	insightIcon: { fontSize: 14 },
	insightText: {
		fontSize: 11,
		color: colors.textSub,
		lineHeight: 16,
		flex: 1,
	},
});
