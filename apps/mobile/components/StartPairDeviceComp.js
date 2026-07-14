import { StyleSheet, Text, View } from "react-native";
import { hpFromPx } from "../config/responsiveConvert";
import DeviceListEmpty from "../assets/Svg/DeviceListEmptySVG";
import { useNavigation } from "@react-navigation/native";
import AddIcon from "../assets/Svg/AddIcon";
import { useTheme, elementProps } from "@packages/shared";
import ButtonComponent from "./btn_Component";

const StartPairDeviceComp = ({ isSearching = false, unlinkedDevice = false }) => {
	const { theme } = useTheme();
	const navigation = useNavigation();

	const styles = StyleSheet.create({
		emptyView: {
			width: "90%",
			alignItems: "center",
			justifyContent: "center",
			alignSelf: "center",
			marginTop: hpFromPx(150),

			// backgroundColor: "red",
		},
		emptyContent: {
			textAlign: "center",
			width: "100%",
			fontSize: 20,
			color: theme.colors.textPrimary,
			marginTop: -10,
		},
	});

	return (
		<View {...elementProps("StartPairDeviceComp_Container")} style={styles.emptyView}>
			<DeviceListEmpty />
			<Text style={styles.emptyContent}>
				{unlinkedDevice
					? "No Unlinked Devices Available"
					: isSearching
					? "No Device Found"
					: "No Devices Paired"}
			</Text>

			<Text
				style={{ color: theme.colors.textSecondary, fontSize: 15, marginTop: 8, marginBottom: 20 }}
			>
				{unlinkedDevice
					? "All your paired devices are already linked."
					: isSearching
					? "Nothing here. Try searching with a different name"
					: "Start pairing your devices here"}
			</Text>

			{!isSearching && (
				<ButtonComponent
					{...elementProps("StartPairDeviceComp_AddNewDevice_Button")}
					disabled={false}
					icon={<AddIcon width={18} height={18} color={"white"} />}
					buttonName={unlinkedDevice ? "Add New Device" : "Start Pairing"}
					onPress={() => navigation.navigate("AddNewDevice")}
					loader={false}
				/>
			)}
		</View>
	);
};

export default StartPairDeviceComp;
