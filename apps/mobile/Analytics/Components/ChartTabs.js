import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import { rfFromPx } from "../../config/responsiveConvert";
import { elementProps } from "@packages/shared";
import { MOBILE_SCREEN_PADDING } from "../../utils/Utils";

const ChartTabs = ({ tabLabels, selectedTab, onTabChange, theme }) => {
	return (
		<View style={{ paddingHorizontal: rfFromPx(MOBILE_SCREEN_PADDING) }}>
			<ScrollView
				{...elementProps("ChartTabs_ScrollView")}
				horizontal
				showsHorizontalScrollIndicator={false}
				contentContainerStyle={styles.weekTabsContainer}
			>
				{tabLabels.map((tab) => {
					const isActive = selectedTab === tab.key;
					return (
						<TouchableOpacity
							{...elementProps("ChartTabs_Button")}
							key={tab.key}
							onPress={() => onTabChange(tab.key)}
							style={[
								[styles.weekTab, { backgroundColor: theme.colors.card1 }],
								isActive && [styles.weekTabActive, { backgroundColor: theme.colors.primaryBrand }],
							]}
							activeOpacity={0.8}
						>
							<Text
								style={[
									[styles.weekTabText, { color: theme.colors.textSecondary }],
									isActive && styles.weekTabTextActive,
								]}
							>
								{tab.label}
							</Text>
						</TouchableOpacity>
					);
				})}
			</ScrollView>
		</View>
	);
};

const styles = StyleSheet.create({
	weekTabsContainer: {
		paddingBottom: 16,
		gap: 8,
		flexDirection: "row",
		marginBottom: 5,
	},
	weekTab: {
		paddingVertical: 9,
		paddingHorizontal: 14,
		borderRadius: 22,
		// backgroundColor: theme.colors.card1,
		// shadowColor: "#F1EBE6",
		// shadowOffset: { width: 0, height: 1 },
		// shadowOpacity: 0.06,
		// shadowRadius: 3,
		// elevation: 8,
	},
	weekTabActive: {
		// backgroundColor: theme.colors.primaryBrand,
		// shadowColor: "#F1EBE6",
		// shadowOpacity: 0.35,
		// elevation: 8,
	},
	weekTabText: {
		fontSize: rfFromPx(12),
		// color: theme.colors.textSecondary,
		// whiteSpace: "nowrap",
		fontFamily: FONT_FAMILY_REGULAR,
	},
	weekTabTextActive: {
		color: "#fff",
	},
});
export default ChartTabs;
