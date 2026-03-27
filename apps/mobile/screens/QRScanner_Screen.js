import React, { useState, useEffect, useRef, useContext, useCallback } from "react";
import { SafeAreaView, StyleSheet, View, Text, Platform, Animated } from "react-native";
import { request, PERMISSIONS, RESULTS } from "react-native-permissions";
import LottieView from "lottie-react-native";
import { Camera, useCodeScanner, useCameraDevice } from "react-native-vision-camera";
import { useSelector } from "react-redux";

import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import LocalStrings from "../config/localization";
import { APP_NAME, PRIMARY_COLOR } from "../config/theme";
import { AuthContext } from "../Store/context";
import {
	AlertFunction,
	prePermissionCheck,
} from "../Application_Configuration_Modules/Pairing_Communication_Module/helper/permission";
import { APP_IDENTIFIER, SUB_URL } from "../constants";
import { MODE } from "../Application_Configuration_Modules/Pairing_Communication_Module/config/pairingConfig";
import BackIcon_Component from "../UserControl_Management/components/back_icon";
import { FONT_FAMILY_REGULAR } from "../Application_Configuration_Modules/common_constants";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../config/responsiveConvert";
import { socketEmit_Events } from "../InstantSocket/InstantSocketIntialize";
import { elementProps } from "../helper/elementid";
import { pingInternet } from "../routerManagement/utlis/helper";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { apiService } from "@packages/shared";

const QRScanner_Screen = ({ navigation }) => {
	const translateY = useRef(new Animated.Value(0)).current;
	const [scanning, setScanning] = useState(false);
	const [permissionCamera, setPermissionCamera] = useState(false);
	const [hasInternet, setHasInternet] = useState(true);
	const device = useCameraDevice("back");
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { loginState } = useContext(AuthContext);
	const { userDetails } = loginState;
	const [message, setMessage] = useState("");
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const codeScanner = useCodeScanner({
		codeTypes: ["qr", "ean-13"],
		onCodeScanned: (codes) => {
			codes.forEach((barcode) => barcodeRecognized(barcode));
		},
	});

	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(translateY, {
					toValue: hpFromPx(100),
					duration: 1000,
					useNativeDriver: true,
				}),
				Animated.timing(translateY, {
					toValue: 0,
					duration: 1000,
					useNativeDriver: true,
				}),
			]),
		).start();
	}, [scanning]);

	useEffect(() => {
		(async () => {
			// Check internet connectivity first
			const internetCheck = await pingInternet();
			if (!internetCheck) {
				setHasInternet(false);
				toastShow("No internet connection. Please check your network and try again.");
				setPermissionCamera(false);
				return;
			}
			setHasInternet(true);

			const cameraPerm = await request(
				Platform.select({
					android: PERMISSIONS.ANDROID.CAMERA,
					ios: PERMISSIONS.IOS.CAMERA,
				}),
			);

			if (cameraPerm === RESULTS.GRANTED) {
				const locationPerm = await prePermissionCheck(MODE.CONNECTIVITY);
				if (locationPerm) {
					setPermissionCamera(true);
				} else {
					handlePermissionError("location");
				}
			} else {
				handlePermissionError("camera");
			}
		})();
	}, []);

	const handlePermissionError = (type) => {
		setPermissionCamera(false);
		if (type === "camera") {
			AlertFunction(
				Globalstrings.allowCameraPermission,
				Platform.OS === "android"
					? Globalstrings.allowCameraPermissionDes
					: LocalStrings.allowCameraPermissionDes1,
			);
		} else {
			AlertFunction(
				"Location Services",
				Platform.OS === "android"
					? `Allow location permission for ${APP_NAME} via App Info > Permissions > Location.`
					: `Allow location permission for ${APP_NAME} via Settings > Privacy & Security > Location Services.`,
			);
		}
		navigation.goBack();
	};

	const handleScannerEvent = () => {
		setTimeout(() => {
			let boolean = true;
			setScanning((prev) => {
				boolean = false;
				return prev;
			});
			setScanning(boolean);
			setMessage("");
			setScanning(false);
			navigation.navigate("SharedScreen");
		}, 1000);
	};

	const resetScannerState = () => {
		setMessage("Please scan a valid QR code");
		setScanning(false);
	};
	const resetScannerStateForNetwork = () => {
		setScanning(false);
		setHasInternet(false);
	};

	const barcodeRecognized = async (barcode) => {
		if (!barcode?.value || scanning) return;
		setScanning(true);

		const parts = barcode.value.split(",");
		const user_id = parts[0]?.split("=")[1];
		const unique_id = parts[1]?.split("=")[1];
		console.log("Scanned Barcode =>", barcode.value);
		console.log("User ID =>", user_id);
		console.log("Unique ID =>", unique_id);

		if (!user_id || !unique_id) {
			resetScannerState();
			return;
		}

		if (unique_id !== APP_IDENTIFIER) {
			resetScannerState();
			return;
		}

		// Check internet connectivity before making API call
		const internetCheck = await pingInternet();

		try {
			if (!internetCheck) {
				toastShow("No internet connection. Please check your network and try again.");
				resetScannerStateForNetwork();
				return;
			}
			const response = await apiService({ url: SUB_URL.PROFILE, method: "get" });
			const username = response?.data?.data?.username || "";
			//console.error("API Response =>", response.data);
			socketEmit_Events(
				{
					hostUserId: user_id,
					AssigneeId: username,
				},
				"2",
			);

			//console.error("Emitted scannerConnect event with data:", {
			// 	hostUserId: user_id,
			// 	AssigneeId: username,
			// });

			handleScannerEvent();
		} catch (error) {
			resetScannerState();
		}
	};

	const styles = StyleSheet.create({
		body: {
			width: "90%",
			alignSelf: "center",
		},
		scannerWrapper: {
			width: wpFromPx(isTablet ? 372 : 280),
			height: hpFromPx(isTablet ? 372 : 280),
			justifyContent: "center",
			alignItems: "center",
			position: "relative",
			borderRadius: 10,
			overflow: "hidden",
			alignSelf: "center",
		},
		camera: {
			width: "100%",
			height: "100%",
			// right: Platform.OS === "android" ? "0%" : "6%",
		},
		scanningLine: {
			position: "absolute",
			width: "100%",
			height: hpFromPx(6),
			backgroundColor: PRIMARY_COLOR,
			shadowColor: "#8e8e8e",
			shadowOffset: { width: 0, height: 0 },
			shadowOpacity: 1,
			shadowRadius: 6,
			elevation: 30,
		},
		text: {
			textAlign: "center",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			// fontWeight: "500",
			paddingTop: hpFromPx(50),
			paddingBottom: hpFromPx(isTablet ? 45 : 80),
		},
		hint: {
			color: "#797979",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			textAlign: "center",
			fontFamily: FONT_FAMILY_REGULAR,
			paddingTop: hpFromPx(isTablet ? 45 : 32),
			paddingHorizontal: wpFromPx(30),
		},
		loaderContainer: {
			justifyContent: "center",
			alignItems: "center",
		},
	});

	return (
		<SafeAreaView
			{...elementProps("QRScanner_SafeAreaView")}
			style={{ flex: 1, backgroundColor: app_theme.background }}
		>
			<BackIcon_Component
				{...elementProps("QRScanner_BackButton")}
				navigation={navigation}
				title={"QR Code Pairing"}
			/>

			{scanning ? (
				<View style={styles.loaderContainer}>
					<LottieView
						{...elementProps("QRScanner_LoaderAnimation")}
						source={require("../assets/Lottie/qr_scan_loader.json")}
						autoPlay
						style={{ height: hpFromPx(400) }}
					/>
					<Text {...elementProps("QRScanner_LoaderHint")} style={styles.hint}>
						Please wait a moment while we process your request. Do not go back.
					</Text>
				</View>
			) : (
				<View {...elementProps("QRScanner_Body")} style={styles.body}>
					<Text
						{...elementProps("QRScanner_Title")}
						style={[styles.text, { color: app_theme.text }]}
					>
						Scan the device QR code to initiate pairing
					</Text>

					<Text
						{...elementProps("QRScanner_ErrorMessage")}
						style={{
							color: "red",
							textAlign: "center",
							paddingBottom: hpFromPx(10),
							fontSize: rfFromPx(14),
							fontFamily: FONT_FAMILY_REGULAR,
							fontWeight: "600",
						}}
					>
						{message || ""}
					</Text>

					{!hasInternet && (
						<Text
							{...elementProps("QRScanner_NoInternetMessage")}
							style={{
								color: "red",
								textAlign: "center",
								paddingVertical: hpFromPx(20),
								fontSize: rfFromPx(14),
								fontFamily: FONT_FAMILY_REGULAR,
								fontWeight: "600",
							}}
						>
							No internet connection. Please check your network.
						</Text>
					)}

					{permissionCamera && hasInternet && (
						<View {...elementProps("QRScanner_ScannerWrapper")} style={styles.scannerWrapper}>
							<Camera
								{...elementProps("QRScanner_Camera")}
								device={device}
								isActive={true}
								style={styles.camera}
								codeScanner={codeScanner}
							/>
							<Animated.View
								{...elementProps("QRScanner_ScanningLine")}
								style={[styles.scanningLine, { transform: [{ translateY }] }]}
							/>
						</View>
					)}

					<Text {...elementProps("QRScanner_Hint")} style={styles.hint}>
						Ensure the QR code is centered within the frame for automatic detection.
					</Text>
				</View>
			)}
		</SafeAreaView>
	);
};

export default QRScanner_Screen;
