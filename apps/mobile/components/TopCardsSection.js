import { StyleSheet, View } from "react-native";
import React from "react";
import UsersCards from "./UsersCards";

import { hpFromPx } from "../config/responsiveConvert";
import { elementProps } from "@packages/shared";

const TopCardsSection = ({ userShared, navigation, style }) => {
	return (
		<View {...elementProps("TopCardsSection_Container")} style={[styles.container, style]}>
			<UsersCards key={""} userShared={userShared} navigation={navigation} />
		</View>
	);
};

export default TopCardsSection;

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: hpFromPx(16),
	},
});
