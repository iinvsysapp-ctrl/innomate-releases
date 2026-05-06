import React from "react";

import { ScrollView, StyleSheet } from "react-native";
import { TAB_BAR_HEIGHT } from "../Application_Configuration_Modules/common_constants";

const AppScrollView = ({ children, contentContainerStyle, ...props }) => {
	return (
		<ScrollView
			{...props}
			contentContainerStyle={[
				contentContainerStyle,

				{ paddingBottom: TAB_BAR_HEIGHT }, // ← keep this LAST so it always wins
			]}
		>
			{children}
		</ScrollView>
	);
};

export default AppScrollView;
