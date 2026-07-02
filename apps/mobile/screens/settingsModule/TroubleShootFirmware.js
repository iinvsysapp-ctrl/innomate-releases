/**
 * TroubleShootFirmware.js
 *
 * Full navigation screen that hosts the existing OTA_Screen component.
 * BLE is already established at this point (TroubleShootProgress ensures it).
 */

import React from "react";
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

import { useTheme } from "@packages/shared/theme";
import { useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD } from "../../config/theme";
import HeaderComponent from "../../components/header_component";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";
import { MARGIN } from "@packages/shared/theme";
// import { AuthContext } from "../../Store/context";
import OTA_Screen from "../../Application_Configuration_Modules/OTA/OTA_Screen";
import { getAllDeviceList } from "@packages/shared";

const TroubleShootFirmware = (props) => {
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { theme } = useTheme();
	const { hpFromPx, rfFromPx } = useResponsive();

	const serial_no = props?.route?.params?.serial_no;
	const Access = props?.route?.params?.Access;

	// const { loginState } = React.useContext(AuthContext);
	const associative_devices = getAllDeviceList();
	const panelInfo = useSelector((state) => state.deviceDetails_state?.panel_info[serial_no]);

	const deviceIndex = associative_devices?.findIndex((d) => d?.serial_no === serial_no);
	const deviceFound = deviceIndex !== undefined && deviceIndex >= 0;
	const deviceName = panelInfo?.name || "";

	const styles = StyleSheet.create({
		container: { flex: 1, backgroundColor: theme.colors.background },
		// BLE connected info banner — primary brand (amber/gold) themed
		infoCard: {
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
			marginHorizontal: isTablet ? wpFromPx(TAB_SCREEN_PADDING) : wpFromPx(MOBILE_SCREEN_PADDING),
			marginTop: hpFromPx(MARGIN),
			marginBottom: hpFromPx(6),
			padding: 14,
			borderRadius: 14,
			backgroundColor: theme.colors.primaryLight,
		},
		infoCardText: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 14 : 12),
			color: theme.colors.primaryBrand,
			lineHeight: 18,
		},
		infoCardBold: {
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.primaryBrand,
		},
		// Error / device-not-found state
		errorWrap: {
			flex: 1,
			alignItems: "center",
			justifyContent: "center",
			paddingTop: hpFromPx(60),
			paddingHorizontal: isTablet
				? wpFromPx(TAB_SCREEN_PADDING)
				: wpFromPx(MOBILE_SCREEN_PADDING),
		},
		errorGlowRing: {
			width: 90,
			height: 90,
			borderRadius: 45,
			backgroundColor: theme.colors.redSubtleBg,
			alignItems: "center",
			justifyContent: "center",
			marginBottom: 18,
		},
		errorIconInner: {
			width: 68,
			height: 68,
			borderRadius: 34,
			backgroundColor: theme.colors.red,
			alignItems: "center",
			justifyContent: "center",
		},
		errorTitle: {
			fontSize: rfFromPx(isTablet ? 18 : 16),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center",
			marginBottom: 8,
		},
		errorSubtitle: {
			fontSize: rfFromPx(isTablet ? 14 : 12),
			color: theme.colors.textSecondary,
			textAlign: "center",
			lineHeight: 18,
		},
	});

	return (
		<SafeAreaView style={styles.container}>
			<HeaderComponent
				onPressTrigger={() => {}}
				navigation={navigation}
				showMenu={false}
				toggleMenu={() => {}}
				title="Firmware Update"
				menuItems={[]}
				showBack={true}
			/>

			{deviceFound ? (
				<ScrollView
					keyboardShouldPersistTaps="handled"
					contentInsetAdjustmentBehavior="never"
					style={{ flex: 1 }}
					contentContainerStyle={{ paddingBottom: 40 }}
				>
					{/* BLE connected banner — amber/gold brand colors */}
					<View style={styles.infoCard}>
						<MaterialCommunityIcons
							name="bluetooth-connect"
							size={20}
							color={theme.colors.primaryBrand}
						/>
						<Text style={styles.infoCardText}>
							BLE connected to <Text style={styles.infoCardBold}>{deviceName}</Text>
							{". "}Firmware update will be applied over Bluetooth.
						</Text>
					</View>

					{/*
					 * OTA_Screen — reads AuthContext internally (loginState,
					 * deviceStateUpdate, userDetailUpdate) and uses deviceIndex.
					 * BLE already established by TroubleShootProgress.
					 */}
					<OTA_Screen
						deviceIndex={deviceIndex}
						overrideAdmin={true}
						associative_devices={associative_devices}
					/>
				</ScrollView>
			) : (
				/* Safety fallback */
				<View style={styles.errorWrap}>
					<View style={styles.errorGlowRing}>
						<View style={styles.errorIconInner}>
							<MaterialCommunityIcons name="alert-circle-outline" size={34} color="#FFFFFF" />
						</View>
					</View>
					<Text style={styles.errorTitle}>Device Not Found</Text>
					<Text style={styles.errorSubtitle}>
						Could not locate the device with serial number{"\n"}
						<Text style={{ fontFamily: FONT_FAMILY_BOLD }}>{serial_no}</Text>
						{"\n"}Please go back and try again.
					</Text>
				</View>
			)}
		</SafeAreaView>
	);
};

export default TroubleShootFirmware;
