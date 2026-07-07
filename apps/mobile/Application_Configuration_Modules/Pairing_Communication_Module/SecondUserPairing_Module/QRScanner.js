// import React, { useState, useEffect } from "react";
// import { SafeAreaView, StyleSheet, View, Text, Platform } from "react-native";
// import { APP_NAME, COLORED_TEXT, height, width } from "../../../config/theme";
// // import { RNCamera } from "react-native-camera";
// import BackIcon from "../../screenComponents/BackIcon";
// import { AuthContext } from "../../../Store/context";
// import { StackActions } from "@react-navigation/native";
// import { saveConsole, elementProps } from "@packages/shared";
// import Globalstrings from "../../Localisation/Localisation";
// import { AlertFunction, prePermissionCheck } from "../helper/permission";
// import { request, PERMISSIONS, RESULTS } from "react-native-permissions";
// import { DEVICE_EXTENSION } from "../config/communicationConfig";
// import {
// 	Default_Duration_OFF,
// 	Default_Duration_ON,
// 	Default_HighTemperature,
// 	Default_LowTemperature,
// 	PRODUCT_TYPE,
// } from "../../../constants";
// import LottieView from "lottie-react-native";
// import { toastShow } from "../../screenComponents/All_toast";
// import LocalStrings from "../../../config/localization";

// import { MODE } from "../config/pairingConfig";
// // import { useCameraDevice } from "react-native-vision-camera";
// import { Camera, useCodeScanner, useCameraDevice } from "react-native-vision-camera";
// // import { useScanBarcodes, BarcodeFormat } from "vision-camera-code-scanner";

// const QRScanner = ({ navigation }) => {
// 	const [scanning, scanned] = useState(true);
// 	const [permissionCamera, setPermissionCamera] = useState(false);
// 	const devices_Camera = useCameraDevice("back");
// 	const device_Backing = devices_Camera;
// 	//  const [frameProcessor, barcodes] = useScanBarcodes([BarcodeFormat.QR_CODE], {
// 	//   checkInverted: true,
// 	//  });
// 	const codeScanner = useCodeScanner({
// 		codeTypes: ["qr", "ean-13"],
// 		onCodeScanned: (codes) => {
// 			codes.map((barcode) => {
// 				barcodeRecognized(barcode);
// 			});
// 		},
// 	});
// 	const { loginState, setDevice } = React.useContext(AuthContext);
// 	const { _id } =
// 		loginState.userToken == ""
// 			? loginState.guestDetails
// 				? loginState.guestDetails
// 				: {}
// 			: loginState.userDetails
// 			? loginState.userDetails
// 			: {};
// 	// const data = (e) => {

// 	// };
// 	const infoLog = "[info] ";
// 	const js = "QRScanner";
// 	var StartingTime = new Date().getTime();
// 	const barcodeRecognized = async (barcodes) => {
// 		if (barcodes.type == "qr" || barcodes.type == "org.iso.QRCode") {
// 			if (scanning) {
// 				try {
// 					var finalData = await JSON.parse(barcodes.value);
// 				} catch (error) {
// 					var currentTime = new Date().getTime();

// 					if (currentTime - StartingTime >= 10000) {
// 						toastShow(Globalstrings.invalidQR);
// 						StartingTime = new Date().getTime();
// 					}
// 				}
// 				if (finalData?.serial.startsWith(DEVICE_EXTENSION)) {
// 					scanned(false);
// 					saveConsole(infoLog, js, "final data in QRcode read", finalData);
// 					let data = {};
// 					data.id = _id;
// 					data.serial_no = finalData.serial;
// 					data.device_Id = finalData.devId;
// 					(data.name = finalData.devname),
// 						(data.is_admin = finalData.is_admin),
// 						(data.cur_firm_vrs = finalData.firmvrs),
// 						(data.hw_vrs = finalData.hardvrs),
// 						(data.product_type = finalData.prod),
// 						(data.svr_ota = PRODUCT_TYPE == "5" ? true : false),
// 						(data.max_alaram_supported = finalData.maxalm),
// 						(data.device_OTA_State = finalData.devOTAS),
// 						(data.update_Status = finalData.updaS),
// 						(data.router_ssid = finalData.rinfname),
// 						(data.router_mac = finalData.rinfmac),
// 						(data.heating_dur_usg_limit = Default_Duration_ON),
// 						(data.inverse_schedule_dur = Default_Duration_OFF),
// 						(data.brand_name = finalData.branNa), //- Either empty string or a string trim space
// 						(data.model_name = finalData.modNa),
// 						// data.malfun_notify_recovery = false,
// 						(data.auto_onoff_enable = false),
// 						(data.sch_ovr_auto_onoff = false),
// 						(data.high_temp_thrs = Default_HighTemperature),
// 						(data.low_temp_thrs = Default_LowTemperature),
// 						(data.latitude = finalData.lat),
// 						(data.longitude = finalData.lon),
// 						(data.BLE_mac = finalData.BLInfo),
// 						// data.Wifi_mac = finalData.WiInfo,
// 						(data.capacity = finalData.cap),
// 						(data.room_size = finalData.rom);
// 					data.build_number = finalData.build;
// 					data.IP_add = finalData.IP_add;
// 					(data.low_volt_thrs = finalData.low_volt_thrs),
// 						(data.high_volt_thrsh = finalData.high_volt_thrsh),
// 						(data.enable_low_volt = finalData.enable_low_volt), //0- disable 1-enable
// 						(data.enable_high_volt = finalData.enable_high_volt), //0- disable 1-enable
// 						(data.energy_config_mode = finalData.energy_config_mode),
// 						saveConsole(infoLog, js, "finaldata", data);
// 					await setDevice(data);
// 					navigation.dispatch(StackActions.popToTop());
// 				} else {
// 					saveConsole(infoLog, js, "all data", finalData);
// 				}
// 			}
// 		}
// 	};
// 	const locationPermission = async () => {
// 		try {
// 			let location_permision = await prePermissionCheck(MODE.CONNECTIVITY);
// 			if (location_permision) {
// 				return true;
// 			} else {
// 				return false;
// 			}
// 		} catch (error) {
// 			return false;
// 		}
// 	};
// 	const cameraPermission = async () => {
// 		const perm = await request(
// 			Platform.select({
// 				android: PERMISSIONS.ANDROID.CAMERA,
// 				ios: PERMISSIONS.IOS.CAMERA,
// 			}),
// 		);
// 		if (perm === RESULTS.GRANTED) {
// 			return true;
// 		} else {
// 			return false;
// 		}
// 	};
// 	const perm = async () => {
// 		let camera_permission = await cameraPermission();
// 		if (camera_permission) {
// 			let location_permision = await locationPermission();
// 			if (location_permision) {
// 				setPermissionCamera(true);
// 			} else {
// 				setPermissionCamera(false);
// 				if (Platform.OS === "android") {
// 					AlertFunction(
// 						"Location Services",
// 						`Allow location permission for the ${APP_NAME} to proceed further. It can be enabled by App info > Permissions > Location > Allow Location`,
// 					);
// 				} else {
// 					AlertFunction(
// 						"Location Services",
// 						`Allow location permission for the ${APP_NAME} to proceed further. It can be enabled by APP SETTINGS > PRIVACY & SECURITY > LOCATION SERVICE > ${APP_NAME} > WHILE USING THE APP & PRECISE LOCATION`,
// 					);
// 				}
// 				navigation.pop();
// 			}
// 		} else {
// 			setPermissionCamera(false);
// 			if (Platform.OS == "android") {
// 				AlertFunction(Globalstrings.allowCameraPermission, Globalstrings.allowCameraPermissionDes);
// 			} else {
// 				AlertFunction(Globalstrings.allowCameraPermission, LocalStrings.allowCameraPermissionDes1);
// 			}
// 			navigation.pop();
// 		}
// 	};
// 	useEffect(() => {
// 		perm();
// 	}, []);

// 	const maskRowHeight = Math.round((height - 300) / 20);
// 	const maskColWidth = (width - 300) / 2;
// 	return (
// 		<>
// 			{scanning ? (
// 				<SafeAreaView>
// 					<BackIcon onPress={() => navigation.goBack()} />
// 					{/* <Icon name="close" size={30} color="#900" /> */}
// 					{/* <View>
//       {permissionCamera && (
//        <Camera
//         device={device_Backing}
//         isActive={true}
//         resizeMode="contain"
//         style={{
//          width: "80%",
//          height: "80%",
//          left: "10%",
//          marginTop: "10%",
//         }}
//         codeScanner={codeScanner}
//        >

//         {Platform.OS == "ios" ? (
//          <View style={{ zIndex: 1 }}>
//           <BackIcon onPress={() => navigation.goBack()} />
//          </View>
//         ) : null}
//         <View style={styles.maskOutter}>
//          <View style={[{ flex: maskRowHeight }, styles.maskRow, styles.maskFrame]} />
//          <View style={[{ flex: 30 }, styles.maskCenter]}>
//           <View style={[{ width: maskColWidth }, styles.maskFrame]}></View>
//           <View {...elementProps("QR_Scanner_Scanner")} style={styles.maskInner}></View>
//           <View style={[{ width: maskColWidth }, styles.maskFrame]}></View>
//          </View>
//          <View style={[{ flex: maskRowHeight }, styles.maskRow, styles.maskFrame]}>
//           <View
//            style={{
//             paddingTop: "3%",
//             alignItems: "center",
//             justifyContent: "center",
//            }}
//           >
//            <View>
//             <Text
//              {...elementProps("QR_Scanner_ScanQr_Text")}
//              style={{
//               color: COLORED_TEXT,
//               fontFamily: "ApercuPro-Medium",
//               alignSelf: "flex-end",
//               fontSize: 18,
//               paddingTop: "10%",
//              }}
//             >
//              Scan QR
//             </Text>
//            </View>
//            <View style={{ paddingLeft: 5 }}>
//             <View>
//              <Text
//               {...elementProps("QR_Scanner_Steps_Title")}
//               style={{
//                fontFamily: "ApercuPro-Medium",
//                fontSize: 15,
//                color: COLORED_TEXT,
//               }}
//              >
//               {Globalstrings.steps}
//              </Text>
//             </View>
//             <View style={{ paddingLeft: 10 }}>
//              <Text
//               {...elementProps("QR_Scanner_Steps_Text1")}
//               style={{
//                fontFamily: "ApercuPro-Medium",
//                fontSize: 15,
//                color: "white",
//               }}
//              >
//               {Globalstrings.qRStep1}
//              </Text>
//              <Text
//               {...elementProps("QR_Scanner_Steps_Text2")}
//               style={{
//                fontFamily: "ApercuPro-Medium",
//                fontSize: 15,
//                color: "white",
//               }}
//              >
//               {Globalstrings.qRStep2}
//              </Text>
//              <Text
//               style={{
//                fontFamily: "ApercuPro-Medium",
//                fontSize: 15,
//                color: "white",
//               }}
//              >
//               {Globalstrings.qRStep3}
//              </Text>
//             </View>
//            </View>
//           </View>
//          </View>
//         </View>
//        </Camera>
//       )}
//      </View> */}
// 					{permissionCamera && (
// 						<Camera
// 							device={device_Backing}
// 							isActive={true}
// 							style={{
// 								marginTop: Platform.OS === "android" ? "30%" : "15%",
// 								width: "75%",
// 								height: Platform.OS === "android" ? "40%" : "43%",
// 								right: Platform.OS === "android" ? "0%" : "6%",
// 								alignSelf: "center",
// 							}}
// 							codeScanner={codeScanner}
// 						>
// 							{/* <View style={styles.maskOuter}>
//         <View style={[styles.maskRow, { flex: maskRowHeight }]} />
//         <View style={styles.maskCenter}>
//          <View style={[styles.maskFrame, { width: maskColWidth }]} />
//          <View style={styles.maskInner} />
//          <View style={[styles.maskFrame, { width: maskColWidth }]} />
//         </View>
//         <View style={[styles.maskRow, { flex: maskRowHeight }]} />
//        </View> */}
// 						</Camera>
// 					)}
// 					<View style={styles.textContainer}>
// 						<Text style={styles.scanQrText} {...elementProps("QR_Scanner_ScanQr_Text")}>
// 							Scan QR
// 						</Text>
// 						<View style={styles.stepsContainer}>
// 							<Text style={styles.stepsTitle} {...elementProps("QR_Scanner_Steps_Title")}>
// 								Steps
// 							</Text>
// 							<Text style={styles.stepsText} {...elementProps("QR_Scanner_Steps_Text1")}>
// 								{Globalstrings.qRStep1}
// 							</Text>
// 							<Text style={styles.stepsText} {...elementProps("QR_Scanner_Steps_Text2")}>
// 								{Globalstrings.qRStep2}
// 							</Text>
// 							<Text style={styles.stepsText} {...elementProps("QR_Scanner_Steps_Text3")}>
// 								{Globalstrings.qRStep3}
// 							</Text>
// 						</View>
// 					</View>
// 				</SafeAreaView>
// 			) : (
// 				<View
// 					style={{
// 						flex: 1,
// 						justifyContent: "center",
// 						alignItems: "center",
// 						backgroundColor: "#000",
// 					}}
// 				>
// 					<View style={{ paddingTop: 5 }}>
// 						<LottieView
// 							style={{
// 								height: 400,
// 								width: 800,
// 							}}
// 							source={require("../../commonAssets/lottie/lottie_loading 2.json")}
// 							autoPlay={true}
// 						/>
// 					</View>
// 				</View>
// 			)}
// 		</>
// 	);
// };

// export default QRScanner;

// // const styles = StyleSheet.create({
// //  container: {
// //   flex: 1,
// //  },
// //  cameraView: {
// //   flex: 1,
// //   justifyContent: "flex-start",
// //   borderRadius: 20,
// //  },
// //  maskOutter: {
// //   position: "absolute",
// //   top: 0,
// //   left: 0,
// //   width: "100%",
// //   height: "100%",
// //   // alignItems: "center",
// //   // justifyContent: "space-around",
// //   borderRadius: 20,
// //  },
// //  maskInner: {
// //   width: 300,
// //   backgroundColor: "transparent",
// //   // borderColor: "white",
// //   // borderBottomColor: "blue",
// //   // borderLeftColor: "green",
// //   // borderRightColor: "yellow",
// //   // borderWidth: 5,
// //   // borderRadius: 30,
// //  },
// //  maskFrame: {
// //   backgroundColor: "rgba(1,1,1,0.65)",
// //  },
// //  maskRow: {
// //   width: "100%",
// //  },
// //  maskCenter: { flexDirection: "row" },
// // });

// const styles = StyleSheet.create({
// 	container: {
// 		flex: 1,
// 		// backgroundColor: "transparent",
// 	},
// 	camera: {
// 		// flex: 1,
// 		marginTop: "15%",
// 		width: "75%",
// 		height: "43%",
// 		right: "6%",
// 		alignSelf: "center",
// 		// backgroundColor: "red",
// 		// marginTop: "40%",
// 		// marginBottom: "50%",
// 	},
// 	backIconContainer: {
// 		position: "absolute",
// 		top: 10,
// 		left: 10,
// 		zIndex: 1,
// 	},
// 	maskOuter: {
// 		flex: 1,
// 		flexDirection: "column",
// 		justifyContent: "space-between",
// 	},
// 	maskRow: {
// 		// backgroundColor: "rgba(0, 0, 0, 0.5)",
// 	},
// 	maskCenter: {
// 		flexDirection: "row",
// 	},
// 	maskFrame: {
// 		// backgroundColor: "rgba(0, 0, 0, 0.5)",
// 	},
// 	maskInner: {
// 		flex: 1,
// 	},
// 	textContainer: {
// 		marginTop: "20%",
// 		alignItems: "center",
// 		justifyContent: "center",
// 		padding: 20,
// 	},
// 	scanQrText: {
// 		color: COLORED_TEXT,
// 		fontSize: 18,
// 		fontFamily: "ApercuPro-Medium",
// 		marginTop: "10%",
// 	},
// 	stepsContainer: {
// 		alignItems: "flex-start",
// 		paddingTop: 10,
// 	},
// 	stepsTitle: {
// 		marginBottom: "2%",
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		color: COLORED_TEXT,
// 	},
// 	stepsText: {
// 		marginTop: "1%",
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		color: "#fff",
// 	},
// });
