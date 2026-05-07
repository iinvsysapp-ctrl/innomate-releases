import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { colors, spacing, radius, shadow } from "./Theme";
import { annualData } from "./mockdata";
import { rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useTheme, elementProps } from "@packages/shared";

const MAX_VALUE = 400;
const BAR_HEIGHT = 160;

export default function AnnualEnergyChart() {
	const { theme } = useTheme();
	const [selectedYear, setSelectedYear] = useState("2025-2026");

	return (
		<View
          {...elementProps("AnualEnergyCharts_Container")} style={[styles.card, { backgroundColor: theme.colors.card1 }]}>
			<View style={styles.header}>
				<View>
					<Text style={[styles.title, { color: theme.colors.text }]}>
						Annual Energy Consumption
					</Text>
					<Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
						Device Usage (Units Per Year)
					</Text>
				</View>
				<View style={[styles.yearSelector, { borderColor: theme.colors.primaryBrand }]}>
					<Text style={styles.yearLabel}>Year: {selectedYear}</Text>
				</View>
			</View>

			<ScrollView horizontal showsHorizontalScrollIndicator={false}>
				<View style={styles.chartContainer}>
					{/* Y axis labels */}
					<View style={styles.yAxis}>
						{[400, 300, 200, 100, 0].map((val) => (
							<Text key={val} style={[styles.yLabel, { color: theme.colors.textSecondary }]}>
								{val}
							</Text>
						))}
					</View>

					{/* Bars */}
					<View style={styles.barsWrap}>
						{annualData.map((item, i) => {
							const barH = (item.value / MAX_VALUE) * BAR_HEIGHT;
							return (
								<View key={i} style={styles.barCol}>
									<Text style={[styles.barValue, , { color: theme.colors.textSecondary }]}>
										{item.value}
									</Text>
									<View style={styles.barBg}>
										<View
											style={[styles.bar, { height: barH, backgroundColor: theme.colors.primaryBrand }]}
										/>
									</View>
									<Text style={styles.barLabel}>{item.month}</Text>
								</View>
							);
						})}
					</View>
				</View>
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	card: {
		marginBottom: spacing.md,
		borderRadius: radius.lg,
		padding: spacing.md,
		...shadow.card,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: spacing.lg,
	},
	title: {
		fontSize: rfFromPx(20),
		fontWeight: "700",
	},
	sub: {
		fontSize: 10,
		color: colors.textMuted,
		marginTop: 2,
	},
	yearSelector: {
		borderWidth: 1,
		borderRadius: wpFromPx(21),
		paddingHorizontal: spacing.sm,
		paddingVertical: 4,
	},
	yearLabel: {
		fontSize: 10,
		color: colors.textSub,
		fontWeight: "500",
	},
	chartContainer: {
		flexDirection: "row",
		alignItems: "flex-end",
	},
	yAxis: {
		height: BAR_HEIGHT + 20,
		justifyContent: "space-between",
		marginRight: spacing.sm,
		paddingBottom: 20,
	},
	yLabel: {
		fontSize: 9,
		textAlign: "right",
		width: 28,
	},
	barsWrap: {
		flexDirection: "row",
		alignItems: "flex-end",
		gap: 6,
	},
	barCol: {
		alignItems: "center",
		width: 26,
	},
	barValue: {
		fontSize: 8,
		marginBottom: 3,
	},
	barBg: {
		height: BAR_HEIGHT,
		justifyContent: "flex-end",
	},
	bar: {
		width: 20,
		borderTopLeftRadius: 4,
		borderTopRightRadius: 4,
	},
	barLabel: {
		fontSize: 9,
		color: colors.textMuted,
		marginTop: 4,
	},
});
