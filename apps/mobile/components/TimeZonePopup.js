import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { useSelector } from "react-redux";
import ButtonComponent from "./btn_Component";
import { useResponsive } from "../config/responsiveConvert";
import TransparentButton from "../utils/TransparentBtn";
import { elementProps } from "@packages/shared";

const TimeZonePopUp = ({ title, onSubmit, onClose }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { rfFromPx, hpFromPx } = useResponsive();
	const styles = StyleSheet.create({
		title: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 22 : 16),
			textAlign: "center",
			marginLeft: 10,
			color: "rgba(50, 50, 50, 1)",
		},
		subtitle: {
			fontSize: rfFromPx(isTablet ? 18 : 12),
			color: "#797979",
			paddingBottom: hpFromPx(36),
			lineHeight: 20,
		},
		image: {
			width: "100%",
			height: 100,
		},
	});
	return (
		<View
          {...elementProps("TimeZonePopup_Container")} style={{ paddingHorizontal: 20 }}>
			<View
				style={{
					flexDirection: "row",
					alignItems: "center",
					justifyContent: "center",
					paddingTop: hpFromPx(isTablet ? 37 : 30),
					paddingBottom: hpFromPx(isTablet ? 26 : 21),
				}}
			>
				<Text style={[styles.title, { color: app_theme.text }]}>Confirm Time Zone Change</Text>
			</View>

			<Text style={styles.subtitle}>
				Changing the timezone will affect all scheduled activities and analytics. Make sure to
				select the correct timezone of your device to avoid incorrect data or missed schedules.
			</Text>

			<View
				style={{
					marginBottom: hpFromPx(isTablet ? 54 : 44),
				}}
			>
				<View style={{ marginBottom: hpFromPx(15) }}>
					<ButtonComponent buttonName={"Confirm"} onPress={() => onSubmit()} loader={false} />
				</View>
				<View style={{ height: hpFromPx(60) }}>
					<TransparentButton
						label="Cancel"
						buttonName={"Cancel"}
						onPress={() => onClose()}
						loader={false}
					/>
				</View>
			</View>
		</View>
	);
};

export default TimeZonePopUp;
