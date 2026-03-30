/**
 * StatisticsTabSelector.js – React Native
 *
 * Energy / Water (or any dynamic tab) pill toggle.
 * Mirrors the web StatisticsTab component.
 * Receives `tab` array: [{ key: "energy", label: "Energy" }, ...]
 */

import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { rfFromPx } from "../../config/responsiveConvert";

export default function StatisticsTabSelector({ tabs = [], activeTab, onTabChange, theme }) {
	const primaryBrand = theme?.colors?.primaryBrand || "#C9A35F";
	const textSecondary = theme?.colors?.textSecondary || "#78716c";
	const card2 = theme?.colors?.card2 || "#f3f3f3";

	// if (!tabs || tabs.length <= 0) return null;

	return (
		<View style={[styles.container, { backgroundColor: card2 }]}>
			{tabs.map((tab) => {
				const isActive = activeTab == tab.key;
				return (
					<TouchableOpacity
						key={tab.key}
						onPress={() => onTabChange(tab.key)}
						activeOpacity={0.8}
						style={[styles.tab, isActive && { backgroundColor: primaryBrand }]}
					>
						<Text style={[styles.tabText, { color: isActive ? "#fff" : textSecondary }]}>
							{tab.label || tab.key}
						</Text>
					</TouchableOpacity>
				);
			})}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		borderRadius: 30,
		padding: 4,
	},
	tab: {
		flex: 1,
		paddingVertical: 12,
		paddingHorizontal: 8,
		borderRadius: 999,
		alignItems: "center",
		justifyContent: "center",
	},
	tabText: {
		fontSize: rfFromPx(14),
	},
});
