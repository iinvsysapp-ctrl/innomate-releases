import { Platform, SafeAreaView, StyleSheet, Text, View } from "react-native";
import ShareUserWorkspace from "../components/user-share/ShareUserWorkspace";
import HeaderComponent from "../components/header_component";
import InfoIcon_SVG from "./SvgIcon/infoIcon_Svg";
import { elementProps, useTheme } from "@packages/shared";
import { useSelector } from "react-redux";
import { hpFromPx } from "../config/responsiveConvert";

const ExportStatistics_Screen = ({ route, navigation }) => {
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<HeaderComponent
				onBackPress={() => navigation.goBack()}
				title={"Download Report"}
				theme={theme}
				{...elementProps("AnalyticsMain_Button1")}
			/>
			<View style={styles.hintRow}>
				<View style={[styles.hintPill, { backgroundColor: theme.colors.card1 }]}>
					<InfoIcon_SVG isTablet={isTablet} color={theme.colors.textSecondary} />
					<Text style={[styles.hintText, { color: theme.colors.textSecondary }]}>
						Choose a device to generate the report.
					</Text>
				</View>
			</View>
			<ShareUserWorkspace
				module="statistics"
				downloadTabs={route?.params?.downloadTabs}
				onCancel={() => navigation.goBack()}
				onSubmit={() => navigation.goBack()}
				deviceTimeZone={route?.params?.oldestDeviceTime}
				treePanelMarginBottom={Platform.OS === "ios" ? hpFromPx(120) : hpFromPx(110)}
			/>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	hintRow: {
		alignItems: "center",
		marginBottom: 12,
		marginTop: 8,
	},
	hintPill: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		backgroundColor: "rgba(255,255,255,0.75)",
		borderRadius: 20,
		paddingHorizontal: 14,
		paddingVertical: 6,
	},
	hintText: { fontSize: 13, color: "#8A8A8A" },
});

export default ExportStatistics_Screen;
