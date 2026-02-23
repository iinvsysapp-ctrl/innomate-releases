// TabBar.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";

const TabBar = ({ tabs, activeTab }) => {
	return (
		<View style={styles.tabBar}>
			{tabs.map((tab) => (
				<View key={tab} style={styles.tabItem}>
					<Text style={[styles.text, activeTab === tab && styles.active]}>{tab}</Text>
					{activeTab === tab && <View style={styles.dot} />}
				</View>
			))}
		</View>
	);
};

export default TabBar;

const styles = StyleSheet.create({
	tabBar: {
		flexDirection: "row",
		justifyContent: "space-between",
		borderBottomWidth: 1,
		borderBottomColor: "#E2DAD2",
		paddingRight: wpFromPx(30),
		marginBottom: hpFromPx(16),
	},
	tabItem: {
		// backgroundColor: "red",
		alignItems: "center",
		paddingBottom: 12,
	},
	text: {
		fontSize: 14,
		color: "#9E9590",
	},
	active: {
		color: "#C4933A",
		fontWeight: "600",
	},
	dot: {
		width: 5,
		height: 5,
		borderRadius: 3,
		backgroundColor: "#C4933A",
		marginTop: 4,
		alignSelf: "center",
	},
});
