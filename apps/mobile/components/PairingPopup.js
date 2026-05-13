import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import React from "react";
import { useNavigation } from "@react-navigation/native";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { useSelector } from "react-redux";
import ButtonComponent from "./btn_Component";
import { useResponsive } from "../config/responsiveConvert";
import { elementProps } from "@packages/shared";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";

const PairingPopup = ({ onClose }) => {
	const navigation = useNavigation();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

	const styles = StyleSheet.create({
		title: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 22 : 16),
			textAlign: "center",
			// paddingVertical: "1%",
			// marginBottom: 8,
			color: "rgba(50, 50, 50, 1)",
			paddingTop: hpFromPx(isTablet ? 37 : 30),
			paddingBottom: hpFromPx(isTablet ? 26 : 21),
		},
		subtitle: {
			fontSize: rfFromPx(isTablet ? 18 : 12),
			color: "#797979",
			textAlign: "center",
			paddingBottom: hpFromPx(36),

			// fontWeight: "400",
			// paddingVertical: "3%",
		},
	});
	return (
		<View {...elementProps("PairingPopup_Container")}>
			<Text
				{...elementProps("PairingPopup_Title")}
				style={[styles.title, { color: app_theme.text }]}
			>
				Add Your Smart Space
			</Text>
			<Text {...elementProps("PairingPopup_Subtitle")} style={styles.subtitle}>
				Pair with an existing unit or create a new building.
			</Text>

			{/* <TouchableOpacity {...elementProps("PairingPopup_QRScanner_Button")} style={styles.button} onPress={() => navigation.navigate("QRScanner")}>
        <Text style={styles.buttonText}>Known Home Pairing</Text>
      </TouchableOpacity> */}
			<ButtonComponent
				{...elementProps("Known_Home_Pairing_button")}
				buttonName={`Known Unit Pairing`}
				onPress={() => {
					navigation.navigate("QRScanner");
					onClose();
				}}
				loader={false}
			/>
			<View
				{...elementProps("Start_New_Home_Button_Container")}
				style={{
					marginTop: hpFromPx(isTablet ? 40 : 25),
					marginBottom: hpFromPx(isTablet ? 54 : 44),
				}}
			>
				<ButtonComponent
					{...elementProps("Start_a_New_Home_Button")}
					buttonName={`Start a New ${Globalstrings.Home}`}
					onPress={() => {
						navigation.navigate("creatHierarchy");
						onClose();
					}}
					loader={false}
				/>
			</View>

			{/* <TouchableOpacity
				{...elementProps("PairingPopup_creatHierarchy_Button")}
        style={styles.button}
        onPress={() => {
          navigation.navigate("creatHierarchy");
        }}
      >
        <Text style={styles.buttonText}>Start a New Home</Text>
      </TouchableOpacity> */}
		</View>
	);
};

export default PairingPopup;
