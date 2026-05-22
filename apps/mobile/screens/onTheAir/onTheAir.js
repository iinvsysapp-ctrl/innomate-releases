import { elementProps, useTheme } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import HeaderComponent from "../../components/header_component";
import FirmwareDownloadSVG from "../../assets/Svg/FirmwareDownloadSVG";
import ReloadSVG from "../../Application_Configuration_Modules/commonAssets/svg/reload_svg";
import FirmwareTagSVG from "../../assets/Svg/FirmwareTagSVG";

const OnTheAir = () => {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const styles = StyleSheet.create({
		container: {
			flex: 1,
		},
		versionOverallView: {
			// backgroundColor: "blue",
			paddingVertical: 20,
			alignItems: "center",
			justifyContent: "space-around",
			borderRadius: 20,
			borderWidth: 1,
			borderColor: theme.colors.primaryBrand,
			flexDirection: "row",
		},
	});
	return (
		<SafeAreaView
			style={[styles.container, { backgroundColor: theme.colors.background }]}
			{...elementProps("FirmwareScreen_Container")}
		>
			<HeaderComponent
				{...elementProps("Firmware_Header")}
				navigation={navigation}
				title={"Firmware Update"}
			/>
			<View style={{ padding: 20 }}>
				<View style={styles.versionOverallView}>
					<FirmwareDownloadSVG />
					<View>
						<Text style={{ color: theme.colors.primaryBrand }}>Firmware v2.4.0 available</Text>
						<Text style={{ color: theme.colors.primaryBrand, fontSize: 10 }}>
							Stability improvements and new security patches.
						</Text>
					</View>
					<FirmwareTagSVG />
				</View>
				<Text>Device connectivity</Text>
			</View>
		</SafeAreaView>
	);
};

export default OnTheAir;
