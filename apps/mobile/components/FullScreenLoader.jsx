import React from "react";
import { View, ActivityIndicator, StyleSheet, Platform } from "react-native";
import RootSiblings from "react-native-root-siblings";
import { elementProps } from "@packages/shared";

let _sibling = null;

const LoaderView = ({ color = "#007AFF" }) => (
	<View style={styles.overlay}>
		<ActivityIndicator size="large" color={color} />
	</View>
);

const FullscreenLoader = {
	show(color) {
		if (_sibling) return;
		_sibling = new RootSiblings(<LoaderView color={color} />);
	},

	hide() {
		if (_sibling) {
			_sibling.destroy();
			_sibling = null;
		}
	},
};

const styles = StyleSheet.create({
	overlay: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: "rgba(150,150,150,0.15)", // ← very subtle grey tint
		justifyContent: "center",
		alignItems: "center",
		zIndex: 99999,
		elevation: 99999,
	},
});

export default FullscreenLoader;
