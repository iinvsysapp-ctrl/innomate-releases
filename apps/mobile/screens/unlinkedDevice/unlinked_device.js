import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";
import { hpFromPx } from "../../config/responsiveConvert";
import BackIconSvg from "../../AccountsManagement/BackIcon";

const Unlinked_Device = () => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const styles = StyleSheet.create({
		container: { flex: 1, backgroundColor: "rgba(255, 255, 255, 1)" },
		headerView: {
			backgroundColor: "red",
			height: hpFromPx(isTablet ? 70 : 50),
			// justifyContent: "center",
			alignItems: "center",
			flexDirection: "row",
		},
		searchOverallView: {
			marginLeft: 10,
			marginRight: 10,
			marginTop: 10,
			borderRadius: 10,
			height: hpFromPx(isTablet ? 70 : 50),
			backgroundColor: "red",
		},
	});

	return (
		<SafeAreaView
			style={[
				styles.container,
				{
					backgroundColor: app_theme.mode == "dark" ? "rgba(8, 16, 12, 1)" : "#F2F2F2",
				},
			]}
		>
			<View style={styles.headerView}>
				<BackIconSvg />

				<Text>3 devices need reassignment</Text>
			</View>
			<View style={styles.searchOverallView}></View>
		</SafeAreaView>
	);
};

export default Unlinked_Device;
