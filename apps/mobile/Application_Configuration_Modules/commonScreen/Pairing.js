import React from "react";
import { View, Text, StyleSheet } from "react-native";
import BackIcon from "../screenComponents/BackIcon";
import LinearGradient from "react-native-linear-gradient";
import Globalstrings from "../Localisation/Localisation";
import DebounceButton from "../../components/DebounceButton";
import { BUTTON_BORDER_COLOR, BUTTON_TEXT_COLOR, COLORED_TEXT, COLOR_1, COLOR_2, FONT_FAMILY_SEMIBOLD } from "../../config/theme";
import { elementProps } from "@packages/shared";
import { SafeAreaView } from "react-native-safe-area-context";

const Pairing = ({ navigation }) => {
	const freshDevicePairing = () => {
		navigation.navigate("AddNewDevice");
	};
	const alreadyPairedDevice = () => {
		navigation.navigate("QRScanner");
	};
	return (
		<SafeAreaView>
			<View
				style={{
					width: "100%",
					height: "100%",
					flexDirection: "column",
					justifyContent: "space-evenly",
				}}
			>
				<BackIcon title={Globalstrings.pairing} onPress={() => navigation.goBack()} />
				<View
					style={{
						flex: 1,
						height: "100%",
						width: "100%",
						color: "#fff",
						justifyContent: "center",
					}}
				>
					<DebounceButton
						onPress={freshDevicePairing}
						{...elementProps("AddDevice_NewDevicePairing_Button")}
					>
						<LinearGradient colors={[COLOR_1, COLOR_2]} style={styles.button}>
							<Text
								{...elementProps("AddDevice_NewDevicePairing_ButtonText")}
								style={{
									fontFamily: FONT_FAMILY_SEMIBOLD,
									fontSize: 15,
									color: BUTTON_TEXT_COLOR,
								}}
							>
								{Globalstrings.newDevicePairing}
							</Text>
						</LinearGradient>
					</DebounceButton>

					<DebounceButton
						style={styles.button}
						onPress={alreadyPairedDevice}
						{...elementProps("AddDevice_alreadyPairedDevice_Button")}
					>
						<Text
							{...elementProps("AddDevice_KnownDevicePairing_ButtonText")}
							style={{
								fontFamily: FONT_FAMILY_SEMIBOLD,
								fontSize: 15,
								color: COLORED_TEXT,
								flexWrap: "wrap",
							}}
						>
							{Globalstrings.alreadyPairedDevice}
						</Text>
					</DebounceButton>
				</View>
			</View>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	button: {
		marginHorizontal: 20,
		borderRadius: 35,
		borderColor: BUTTON_BORDER_COLOR,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
		shadowOffset: { width: 2, height: 2 },
		shadowColor: "black",
		shadowOpacity: 0.2,
		elevation: 5,
		paddingHorizontal: 40,
		marginVertical: 20,
		paddingVertical: 10,
	},
});
export default Pairing;
