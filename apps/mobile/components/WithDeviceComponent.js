import { StyleSheet, View } from "react-native";
import React, { useState } from "react";
import AreaListSection from "./AreaListSection";
import { useSelector } from "react-redux";
import { elementProps } from "../helper/elementid";

const WithDeviceComponent = () => {
	const [heirarchyName] = useState(null);
	const shareScreenInfo = useSelector((state) => state.Share_Screen.shareScreen);
	const isSharedScreen = shareScreenInfo.isSharedScreen || false;

	return (
		<View style={styles.container} {...elementProps("WithDeviceComponent_Container")}>
			<View style={styles.bottomSection} {...elementProps("WithDeviceComponent_BottomSection")}>
				<AreaListSection
					heirarchyName={heirarchyName}
					isSharedScreen={isSharedScreen}
					{...elementProps("WithDeviceComponent_AreaListSection")}
				/>
			</View>
		</View>
	);
};

export default WithDeviceComponent;

const styles = StyleSheet.create({
	container: {
		flex: 1,
		width: "100%",
	},

	bottomSection: {
		flex: 1,
	},
});
