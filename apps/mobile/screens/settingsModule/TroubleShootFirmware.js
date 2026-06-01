/**
 * TroubleShootFirmware.js
 *
 * Full navigation screen that hosts the existing OTA_Screen component.
 * Identical pattern to devices.js — resolves `deviceIndex` from `serial_no`
 * via AuthContext, then hands it to OTA_Screen unchanged.
 *
 * BLE is already established at this point (TroubleShootProgress ensures it),
 * so ConnectionHandler.connectionStatus.get(serial_no) === BLE when OTA_Screen
 * mounts, which allows updateBinFunc() to proceed with the BLE OTA flow.
 */

import React from "react";
import {
	View,
	Text,
	StyleSheet,
	ScrollView,
	SafeAreaView,
	ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

import { useTheme } from "@packages/shared/theme";
import { useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD } from "../../config/theme";
import HeaderComponent from "../../components/header_component";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";
import { MARGIN } from "@packages/shared/theme";

// Same imports as devices.js
import { AuthContext } from "../../Store/context";
import OTA_Screen from "../../Application_Configuration_Modules/OTA/OTA_Screen";

const TroubleShootFirmware = (props) => {
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { theme } = useTheme();
	const { hpFromPx, rfFromPx } = useResponsive();

	const serial_no = props?.route?.params?.serial_no;
	const Access = props?.route?.params?.Access;

	// ── Resolve deviceIndex the same way devices.js does ─────────────────────
	// AuthContext holds loginState.associative_devices — the same array that
	// OTA_Screen reads internally. We find the index here and pass it down.
	const { loginState } = React.useContext(AuthContext);
	const { associative_devices } = loginState;

	const deviceIndex = associative_devices?.findIndex(
		(d) => d?.serial_no === serial_no,
	);

	const deviceFound = deviceIndex !== undefined && deviceIndex >= 0;
	const deviceName = deviceFound ? associative_devices[deviceIndex]?.name : "";

	// ── Styles ────────────────────────────────────────────────────────────────
	const styles = StyleSheet.create({
		container: { flex: 1, backgroundColor: theme.colors.background },
		infoCard: {
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
			marginHorizontal: isTablet ? wpFromPx(TAB_SCREEN_PADDING) : wpFromPx(MOBILE_SCREEN_PADDING),
			marginTop: hpFromPx(MARGIN),
			marginBottom: hpFromPx(6),
			padding: 14,
			borderRadius: 14,
			borderWidth: 0.5,
			borderColor: "#185FA5",
			backgroundColor: "#E6F1FB",
		},
		infoCardText: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 14 : 12),
			color: "#0C447C",
			lineHeight: 18,
		},
		infoCardBold: {
			fontFamily: FONT_FAMILY_BOLD,
			color: "#0C447C",
		},
		errorWrap: {
			flex: 1,
			alignItems: "center",
			justifyContent: "center",
			paddingTop: hpFromPx(60),
			paddingHorizontal: isTablet
				? wpFromPx(TAB_SCREEN_PADDING)
				: wpFromPx(MOBILE_SCREEN_PADDING),
		},
		errorIconWrap: {
			width: 72,
			height: 72,
			borderRadius: 36,
			backgroundColor: "#FCEBEB",
			alignItems: "center",
			justifyContent: "center",
			marginBottom: 16,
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
					{/* BLE connected banner */}
					<View style={styles.infoCard}>
						<MaterialCommunityIcons
							name="bluetooth-connect"
							size={20}
							color="#185FA5"
						/>
						<Text style={styles.infoCardText}>
							BLE connected to{" "}
							<Text style={styles.infoCardBold}>{deviceName}</Text>
							{". "}Firmware update will be applied over Bluetooth.
						</Text>
					</View>

					{/*
					 * OTA_Screen — exactly as used in devices.js.
					 * It reads AuthContext internally (loginState, deviceStateUpdate,
					 * userDetailUpdate) and uses deviceIndex to identify the device.
					 *
					 * Since BLE was already established by TroubleShootProgress,
					 * ConnectionHandler.connectionStatus.get(serial_no) === BLE (1)
					 * at mount time, so updateBinFunc() will take the BLE OTA path.
					 */}
					<OTA_Screen deviceIndex={deviceIndex} />
				</ScrollView>
			) : (
				/* Safety fallback — should not happen in normal flow */
				<View style={styles.errorWrap}>
					<View style={styles.errorIconWrap}>
						<MaterialCommunityIcons
							name="alert-circle-outline"
							size={36}
							color="#A32D2D"
						/>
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
