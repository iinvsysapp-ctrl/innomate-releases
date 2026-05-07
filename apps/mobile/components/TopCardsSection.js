import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import UsersCards from "./UsersCards";
import EnergySavingCard from "./EnergySavingCard";
import { useSelector } from "react-redux";
import { hpFromPx, useResponsive } from "../config/responsiveConvert";
import { electrical_periodic_Data_Sync } from "../Application_Configuration_Modules/AI_Analytics/Compute_analytics";
import { elementProps } from "@packages/shared";
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const TopCardsSection = ({ userShared, navigation, style }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	return (
		<View
          {...elementProps("TopCardsSection_Container")} style={[styles.container, style]}>
			<UsersCards key={""} userShared={userShared} navigation={navigation} />
			{/* <EnergySavingCard  /> */}
		</View>
	);
};

export default TopCardsSection;

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		justifyContent: "space-between",
	},
});
