import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { hpFromPx } from "../config/responsiveConvert";
import DeviceListEmpty from "../assets/Svg/DeviceListEmptySVG";
import { useNavigation } from "@react-navigation/native";
import AddIcon from "../assets/Svg/AddIcon";

const StartPairDeviceComp = () => {
	const navigation = useNavigation();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const styles = StyleSheet.create({
		emptyView: {
			gap: 15,
			width: "85%",
			alignItems: "center",
			justifyContent: "center",
			alignSelf: "center",
			flex: 1,
			// backgroundColor: "red",
		},
		emptyContent: {
			textAlign: "center",
			width: "100%",
			fontSize: 20,
			color: "rgba(50, 50, 50, 1)",
		},
		buttonView: {
			borderRadius: 10,
			marginBottom: 5,
			alignSelf: "center",
			alignItems: "center",
			justifyContent: "center",
			height: hpFromPx(isTablet ? 70 : 70),
			width: "90%",
			backgroundColor: "rgba(203, 175, 135, 1)",
		},
	});

	return (
		<View style={styles.emptyView}>
			<DeviceListEmpty />
			<Text style={styles.emptyContent}>No Devices Paired</Text>
			<Text style={[styles.emptyContent, { color: "rgba(121, 121, 121, 1)", fontSize: 15 }]}>
				Start pairing your devices here
			</Text>
			<TouchableOpacity
				onPress={() => {
					navigation.navigate("AddNewDevice");
				}}
				style={[
					styles.buttonView,
					{
						width: "100%",
						flexDirection: "row",
					},
				]}
			>
				<AddIcon color={"white"} />
				<Text
					style={{
						width: "40%",
						textAlign: "center",
						fontSize: 16,
						color: "rgba(255, 255, 255, 1)",
					}}
				>
					Create Device
				</Text>
			</TouchableOpacity>
		</View>
	);
};

export default StartPairDeviceComp;
