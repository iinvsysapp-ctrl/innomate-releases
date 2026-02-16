import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { TEXT_FONT_SIZE } from "../../config/theme";
import { useSelector } from "react-redux";
import { elementProps } from "../../helper/elementid";
import { PixelRatio } from "react-native";

const COLORS = {
	tabActive: "#CBAF87",
	tabInactive: "#FFFFFF",
	tabTextActive: "#FFFFFF",
	tabTextInactive: "#323232",
};

const ChartTabs = ({ tabs, selectedTab, onTabChange, app_theme }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const scaledFontSize = PixelRatio.getFontScale();

	const styles = StyleSheet.create({
		maincontainer: {
			//   paddingHorizontal: wpFromPx(20),
			paddingTop: hpFromPx(16),
			//   backgroundColor: "red",
			justifyContent: "center",
		},
		scroll: {
			//   marginBottom: hpFromPx(12),
		},
		container: {
			flexDirection: "row",
			alignItems: "center",
		},
		tab: {
			width: wpFromPx(140),
			//   paddingHorizontal: 16,
			paddingVertical: hpFromPx(10),
			borderRadius: 8,
			//   backgroundColor: COLORS.tabInactive,
			marginRight: wpFromPx(8),
			//   borderWidth: 1,
			//   borderColor: COLORS.tabActive,
			alignItems: "center",
		},
		selectedTab: {
			backgroundColor: COLORS.tabActive,
		},
		tabText: {
			color: COLORS.tabTextInactive,
			fontSize: rfFromPx(TEXT_FONT_SIZE),
		},
		selectedTabText: {
			color: COLORS.tabTextActive,
			fontWeight: "bold",
		},
	});
	return (
		<View {...elementProps("ChartTabs_MainContainer")} style={styles.maincontainer}>
			<ScrollView
				{...elementProps("ChartTabs_ScrollView")}
				horizontal
				contentContainerStyle={{ flexGrow: 1 }}
				showsHorizontalScrollIndicator={false}
				style={styles.scroll}
			>
				<View {...elementProps("ChartTabs_Container")} style={styles.container}>
					{tabs.map((tab) => (
						<TouchableOpacity
							{...elementProps(`Chart_Tab_${tab.key}`)}
							key={tab.key}
							style={[
								{
									width: wpFromPx(isTablet ? 180 : 140),
									height: hpFromPx(isTablet ? 55 : 50),
									//   paddingHorizontal: 16,
									//   paddingVertical: hpFromPx(isTablet ? 15 : 10),
									borderRadius: 10,
									backgroundColor: app_theme.profileBoxColor,
									marginRight: wpFromPx(isTablet ? 14 : 7),
									//   borderWidth: 1,
									//   borderColor: COLORS.tabActive,
									alignItems: "center",
									justifyContent: "center",
								},
								selectedTab === tab.key && {
									backgroundColor: COLORS.tabActive,
								},
							]}
							onPress={() => onTabChange(tab.key)}
						>
							<Text
								{...elementProps(`Chart_Tab_Label_${tab.key}`)}
								style={[
									{
										color: app_theme.text,
										fontSize: rfFromPx(
											isTablet ? (scaledFontSize > 1.15 ? 18 : 16) : scaledFontSize > 1.15 ? 12 : 14,
										),
									},
									selectedTab === tab.key && {
										color: "#FFFFFF",
									},
								]}
							>
								{tab.label}
							</Text>
						</TouchableOpacity>
					))}
				</View>
			</ScrollView>
		</View>
	);
};

export default ChartTabs;
