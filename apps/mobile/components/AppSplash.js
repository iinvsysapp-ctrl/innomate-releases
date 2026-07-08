import React, { useEffect } from "react";
import { View, Image, StyleSheet } from "react-native";
import { hpFromPx, wpFromPx } from "../config/responsiveConvert";

const AppSplash = () => {
	return (
		<View style={styles.container}>
			<Image
				source={require("../assets/images/innomate_splash.png")}
				style={styles.image}
				resizeMode="contain"
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		...StyleSheet.absoluteFillObject,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#000000",
	},
	image: {
		width: wpFromPx(600),
		height: hpFromPx(700),
	},
	loader: {
		position: "absolute",
		bottom: 60,
		left: 0,
		right: 0,
	},
});

export default AppSplash;
