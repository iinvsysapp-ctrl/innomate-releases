import { StyleSheet, View } from "react-native";
import React from "react";
import NoDeviceSvg from "../assets/Svg/NoDeviceSvg";
import ButtonComponent from "./btn_Component";
import { useResponsive } from "../config/responsiveConvert";
import { elementProps } from "../helper/elementid";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";

const NoDeviceComponent = ({ setShowPopup }) => {
	const { hpFromPx } = useResponsive();
	const styles = StyleSheet.create({
		container: {
			flex: 1,
		},
		svg: {
			paddingVertical: hpFromPx(80),
			width: "100%",
			justifyContent: "center",
			alignItems: "center",
		},
	});
	return (
		<View {...elementProps("NoDeviceComponent_Container")} style={[styles.container]}>
			<View {...elementProps("NoDeviceComponent_SVGContainer")} style={styles.svg}>
				<NoDeviceSvg {...elementProps("NoDeviceComponent_SVG")} />
			</View>

			<ButtonComponent
				{...elementProps("NoDeviceComponent_button")}
				buttonName={`Start a New ${Globalstrings.Home}`}
				onPress={() => setShowPopup(true)}
				loader={false}
			/>
		</View>
	);
};

export default NoDeviceComponent;
