// components/dashBoard/CostSavings/steps/LevelPicker.jsx

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";

export default function LevelPicker({ theme, levels, selected, onSelect }) {
	return (
		<View>
			<Text style={[styles.label, { color: theme.colors.textSecondary }]}>
				WHICH LEVEL DO YOU GET BILLS FOR?
			</Text>

			<View style={styles.grid}>
				{levels.map((lvl, idx) => {
					const isSelected = selected?.index === idx;
					return (
						<TouchableOpacity
							key={lvl.value}
							onPress={() => onSelect({ index: idx, value: lvl.value })}
							activeOpacity={0.85}
							style={[
								styles.card,
								{
									backgroundColor: isSelected ? "rgba(201,146,42,0.06)" : theme.colors.card1,
									borderColor: isSelected ? theme.colors.primaryBrand : theme.colors.divider1,
									borderWidth: isSelected ? 1.5 : 1,
								},
							]}
						>
							<View style={styles.cardTop}>
								<View
									style={[
										styles.numBox,
										{
											backgroundColor: isSelected ? "rgba(201,146,42,0.16)" : theme.colors.cardPassive,
										},
									]}
								>
									<Text
										style={[
											styles.numText,
											{
												color: isSelected ? theme.colors.primaryBrand : theme.colors.textSecondary,
											},
										]}
									>
										{idx + 1}
									</Text>
								</View>
								<Text style={[styles.cardLabel, { color: theme.colors.textPrimary }]}>
									{lvl.value}
								</Text>
								{isSelected && (
									<View style={[styles.checkBadge, { backgroundColor: theme.colors.primaryBrand }]}>
										<Text style={styles.checkText}>✓</Text>
									</View>
								)}
							</View>
							<Text style={[styles.subText, { color: theme.colors.textSecondary }]}>
								{idx === 0 ? "Top of the hierarchy" : `Inside ${levels[idx - 1]?.value}`}
							</Text>
						</TouchableOpacity>
					);
				})}
			</View>

			<Text style={[styles.helperText, { color: theme.colors.textSecondary }]}>
				Each location at this level will get its own tariff. Children below inherit it
				automatically.
			</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	label: {
		fontSize: rfFromPx(11),
		fontWeight: "700",
		letterSpacing: 0.8,
		marginBottom: hpFromPx(10),
	},
	grid: {
		flexDirection: "row",
		flexWrap: "wrap",
		gap: wpFromPx(8),
	},
	card: {
		width: "48%",
		padding: wpFromPx(14),
		borderRadius: wpFromPx(12),
	},
	cardTop: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		marginBottom: hpFromPx(4),
	},
	numBox: {
		width: wpFromPx(26),
		height: wpFromPx(26),
		borderRadius: wpFromPx(7),
		alignItems: "center",
		justifyContent: "center",
	},
	numText: {
		fontSize: rfFromPx(11),
		fontWeight: "700",
	},
	cardLabel: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
		flex: 1,
	},
	checkBadge: {
		width: wpFromPx(18),
		height: wpFromPx(18),
		borderRadius: wpFromPx(9),
		alignItems: "center",
		justifyContent: "center",
	},
	checkText: {
		color: "#fff",
		fontSize: rfFromPx(10),
		fontWeight: "700",
	},
	subText: {
		fontSize: rfFromPx(10.5),
		paddingLeft: wpFromPx(34),
	},
	helperText: {
		fontSize: rfFromPx(10.5),
		marginTop: hpFromPx(12),
		lineHeight: rfFromPx(16),
	},
});
