import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { hpFromPx } from "../config/responsiveConvert";
import DeviceListEmpty from "../assets/Svg/DeviceListEmptySVG";
import { useNavigation } from "@react-navigation/native";
import AddIcon from "../assets/Svg/AddIcon";
import { useTheme, elementProps } from "@packages/shared";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const StartPairDeviceComp = () => {
	const { theme } = useTheme();
	const navigation = useNavigation();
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
			color: theme.colors.textPrimary,
		},
		buttonView: {
			borderRadius: BORDER_RADIUS.lg,
			marginBottom: 5,
			alignSelf: "center",
			alignItems: "center",
			justifyContent: "center",
			height: hpFromPx(isTablet ? 70 : 55),
			width: "90%",
			backgroundColor: "rgba(201, 163, 95, 1)",
		},
	});

	return (
		<View {...elementProps("StartPairDeviceComp_Container")} style={styles.emptyView}>
			<DeviceListEmpty />
			<Text style={styles.emptyContent}>No Devices Paired</Text>
			<Text style={[styles.emptyContent, { color: theme.colors.textSecondary, fontSize: 15 }]}>
				Start pairing your devices here
			</Text>
			<TouchableOpacity
				{...elementProps("StartPairDeviceComp_AddNewDevice_Button")}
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
				<AddIcon width={18} height={18} color={"white"} />
				<Text
					style={{
						width: "40%",
						textAlign: "center",
						fontSize: 16,
						color: "rgba(255, 255, 255, 1)",
					}}
				>
					Start Pairing
				</Text>
			</TouchableOpacity>
		</View>
	);
};

export default StartPairDeviceComp;
