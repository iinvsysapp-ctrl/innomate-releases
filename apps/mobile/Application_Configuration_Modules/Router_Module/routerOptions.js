// import React, { useState } from "react";
// import { View, Text, TouchableOpacity, Platform } from "react-native";
// import { width, MARGIN, PADDING } from "../../config/theme";
// import Globalstrings from "../Localisation/Localisation";

// import { paringLocation_enable } from "../Pairing_Communication_Module/helper/permission";
// import { router_connection_details } from "../Pairing_Communication_Module/Worker_module/Wifi_manager";
// import ConnectionHandler from "../Pairing_Communication_Module/Communication_Module/establish_Communication";
// import withPreventDoubleClick from "../commonScreen/withPreventDoubleClick";
// import {
// 	saveConsole,
// 	setEntered_SSID,
// 	setRouter_status,
// 	elementProps,
// 	DialogService,
// } from "@packages/shared";
// import { toastShow } from "../screenComponents/All_toast";
// import { BLE } from "../Pairing_Communication_Module/config/pairingConfig";
// import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
// import { Image } from "react-native-svg";
// import Entypo from "react-native-vector-icons/Entypo";
// import { useTheme } from "@packages/shared";

// import { PRODUCT_TYPE } from "../../constants";
// const PressableEx = withPreventDoubleClick(TouchableOpacity);

// export const RouterCredentials = ({ allDevices, router_info, setLoading }) => {
// 	const [removeRouter, setRemoverouter] = useState(false);
// 	const { theme } = useTheme();
// 	const [routerDetails, SetRouterDetails] = useState([
// 		{
// 			ssid: "",
// 			bssid: "",
// 			Password: "",
// 			showAddRouterAlert: false,
// 			wifiFrequency: null,
// 			checkbox: false,
// 			nullPassword: false,
// 			ssidEditable: false,
// 			action_cmd: 0, // change as 0/1 router action command
// 			serial_no: allDevices?.serial_no,
// 		},
// 	]);
// 	{
// 		/* Action comand :- 0 - add router, 1 - remove router, 2 - modify router */
// 	}

// 	const renderIcon = () => {
// 		return <Entypo name="info-with-circle" size={20} color={theme.colors.primaryBrand} />;
// 	};

// 	const renderImage = () => {
// 		return (
// 			<Image
// 				source={require("../../Application_Configuration_Modules/commonAssets/images/ios_wifiRouter_image.png")}
// 				style={{ width: 300, height: 150 }}
// 			/>
// 		);
// 	};

// 	const add_Router_details = async () => {
// 		let currentConnection = ConnectionHandler.connectionStatus.get(allDevices?.serial_no);
// 		if (currentConnection != BLE) {
// 			await AbstractForceConnection();
// 			currentConnection = ConnectionHandler.connectionStatus.get(allDevices?.serial_no);
// 		}
// 		if (currentConnection == BLE) {
// 			setLoading(false);
// 			//  saveConsole("routerOptions.js:27 add_Router_details func called", "", "", "");
// 			paringLocation_enable()
// 				.then((response) => {
// 					if (response) {
// 						// saveConsole(
// 						//  "routerOptions.js:30 paringLocation_enable func resp ==> ",
// 						//  response,
// 						//  "",
// 						//  ""
// 						// );
// 						router_connection_details()
// 							.then(async (state) => {
// 								saveConsole(
// 									LOG_TYPE[0],
// 									CONSOLE_MODE[6],
// 									MODULE_NUMBER[8] + "30",
// 									`Data: ${JSON.stringify(state.details)}`,
// 								);
// 								// saveConsole(
// 								//  "routerOptions.js:33 router_connection_details func resp ==> ",
// 								//  state.details.bssid,
// 								//  state.details.ssid,
// 								//  ""
// 								// );
// 								if (state.details.bssid && state.details.ssid) {
// 									var routerTemp = routerDetails ? [...routerDetails] : [];
// 									routerTemp[0].ssid = state.details.ssid;
// 									routerTemp[0].bssid = state.details.bssid;
// 									routerTemp[0].showAddRouterAlert = true;
// 									routerTemp[0].status = "Router " + state.details.ssid + " found successfull";
// 									routerTemp[0].wifiFrequency =
// 										state.details.frequency != undefined
// 											? parseInt((state.details.frequency / 1000).toFixed(0))
// 											: 2;
// 									routerTemp[0].action_cmd = 0;
// 									routerTemp[0].checkbox = false;
// 									//  saveConsole("routerOptions.js:44 SetRouterDetails data ==> ", routerTemp, "", "");
// 									DialogService.show({
// 										model: Platform.OS === "android" ? 1 : 2,
// 										title: Globalstrings.toProvideInternet,
// 										desc: routerDetails[0].ssid,
// 										input2Plac: Globalstrings.enterPassword,
// 										input2Func: (password) => router_password_edit(password),
// 										input2Value: routerDetails[0].Password,
// 										image: renderImage(),
// 										but1Text: "Cancel",
// 										but2Text: "Enter",
// 										checkBoxText: "Show Password",
// 										icon: renderIcon(),
// 										iconText: Globalstrings.wifiCantConnectDesc,
// 										but1Func: () => {},
// 										but2Func: onEntering,
// 									});
// 									SetRouterDetails(routerTemp);
// 								} else {
// 									toastShow(Globalstrings.MakeSureThatRouterWifiConnectionExists);
// 								}
// 							})
// 							.catch((err) => {});
// 					}
// 				})
// 				.catch((error) => {});
// 		} else {
// 			AbstractForceServerConnection();
// 			toastShow(Globalstrings.plsConnectWithBLEandTry);
// 		}
// 	};

// 	const modify_Router_Details = () => {
// 		paringLocation_enable()
// 			.then((response) => {
// 				if (response) {
// 					router_connection_details()
// 						.then(async (state) => {
// 							saveConsole(
// 								LOG_TYPE[0],
// 								CONSOLE_MODE[6],
// 								MODULE_NUMBER[8] + "43",
// 								`Data: ${JSON.stringify(state.details)}`,
// 							);
// 							//  saveConsole(
// 							//   "routerOptions.js router_connection_details func resp modify==> ",
// 							//   state.details.bssid,
// 							//   state.details.ssid,
// 							//   ""
// 							//  );
// 							if (state.details.bssid && state.details.ssid) {
// 								var routerTemp = routerDetails ? [...routerDetails] : [];
// 								routerTemp[0].ssid = state.details.ssid;
// 								routerTemp[0].bssid = state.details.bssid;
// 								routerTemp[0].showAddRouterAlert = true;
// 								routerTemp[0].status = "Router " + state.details.ssid + " found successfull";
// 								routerTemp[0].wifiFrequency =
// 									state.details.frequency != undefined
// 										? parseInt((state.details.frequency / 1000).toFixed(0))
// 										: 2;
// 								routerTemp[0].ssidEditable = true;
// 								routerTemp[0].action_cmd = 2;
// 								routerTemp[0].Password = "";
// 								routerTemp[0].checkbox = false;
// 								// saveConsole("routerOptions.js SetRouterDetails data Modify==> ", routerTemp, "", "");
// 								DialogService.show({
// 									model: Platform.OS === "android" ? 1 : 2,
// 									title: Globalstrings.toProvideInternet,
// 									desc: Platform.OS === "ios" ? routerDetails[0].ssid : "",
// 									input1Plac: routerDetails[0].ssid,
// 									input1Func: (ssid) => router_ssid_edit(ssid),
// 									input1Value: routerDetails[0].ssid,
// 									input2Plac: Globalstrings.enterPassword,
// 									input2Func: (password) => router_password_edit(password),
// 									input2Value: routerDetails[0].Password,
// 									image: renderImage(),
// 									extraTag: true,
// 									but1Text: "Cancel",
// 									but2Text: "Enter",
// 									checkBoxText: "Show Password",
// 									icon: renderIcon(),
// 									iconText: Globalstrings.wifiCantConnectDesc,
// 									but1Func: () => {},
// 									but2Func: onEntering,
// 								});
// 								setEntered_SSID(state.details.ssid);
// 								SetRouterDetails(routerTemp);
// 							} else {
// 								toastShow(Globalstrings.MakeSureThatRouterWifiConnectionExists);
// 							}
// 						})
// 						.catch((err) => {});
// 				}
// 			})
// 			.catch((error) => {});
// 	};

// 	const router_password_edit = (data) => {
// 		var routerTemp = routerDetails ? [...routerDetails] : [];
// 		routerTemp[0].Password = data;
// 		SetRouterDetails(routerTemp);
// 	};
// 	const routerPopup_hide = () => {
// 		var routerTemp = routerDetails ? [...routerDetails] : [];
// 		routerTemp[0].Password = "";
// 		routerTemp[0].showAddRouterAlert = false;
// 		SetRouterDetails(routerTemp);
// 	};

// 	const changeCheckBoxValue = () => {
// 		var routerTemp = routerDetails ? [...routerDetails] : [];
// 		routerTemp[0].checkbox = !routerTemp[0].checkbox;
// 		SetRouterDetails(routerTemp);
// 	};

// 	const retryDelay = (ms) => new Promise((res) => setTimeout(res, ms));

// 	const AbstractForceConnection = async () => {
// 		switch (PRODUCT_TYPE) {
// 			case "5":
// 				setLoading(true);
// 				await ConnectionHandler.demolishConnection();
// 				await retryDelay(2000);
// 				ConnectionHandler.establishCommunication([allDevices], true);
// 				await retryDelay(20000);
// 				break;
// 			default:
// 				break;
// 		}
// 	};

// 	const AbstractForceServerConnection = async () => {
// 		switch (PRODUCT_TYPE) {
// 			case "5":
// 				setLoading(false);
// 				await ConnectionHandler.demolishConnection();
// 				await retryDelay(2000);
// 				ConnectionHandler.establishCommunication([allDevices], false);
// 				break;
// 			default:
// 				break;
// 		}
// 	};

// 	const onEntering = async () => {
// 		let currentConnection = ConnectionHandler.connectionStatus.get(allDevices?.serial_no);
// 		if (currentConnection != BLE) {
// 			await AbstractForceConnection();
// 			currentConnection = ConnectionHandler.connectionStatus.get(allDevices?.serial_no);
// 		}
// 		if (currentConnection == BLE) {
// 			var routerTemp = routerDetails ? [...routerDetails] : [];
// 			routerTemp[0].showAddRouterAlert = false;
// 			router_info(routerTemp[0]);
// 			routerTemp[0].Password = "";
// 			SetRouterDetails(routerTemp);
// 			setRouter_status({ serial_no: allDevices?.serial_no, state: 1 });
// 		} else {
// 			toastShow(Globalstrings.plsConnectWithBLEandTry);
// 			AbstractForceServerConnection();
// 		}
// 	};

// 	const remove_router = () => {
// 		setRemoverouter(false);
// 		var routerTemp = routerDetails ? [...routerDetails] : [];
// 		routerTemp[0].ssid = allDevices?.router_ssid;
// 		routerTemp[0].bssid = allDevices?.router_mac;
// 		routerTemp[0].action_cmd = 1;

// 		console.log(
// 			" REMOVE_ROUTER CALL — Sending router details:",
// 			JSON.stringify(routerTemp[0]),
// 			"Saved SSID in allDevices:",
// 			allDevices?.router_ssid,
// 			"Saved MAC in allDevices:",
// 			allDevices?.router_mac,
// 		);
// 		router_info(routerTemp[0]);
// 	};

// 	const router_ssid_edit = (data) => {
// 		var routerTemp = routerDetails ? [...routerDetails] : [];
// 		routerTemp[0].ssid = data;
// 		SetRouterDetails(routerTemp);
// 	};

// 	return (
// 		<View style={{ flexDirection: "column" }}>
// 			<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
// 				{allDevices?.router_ssid == "" ? (
// 					<PressableEx
// 						style={{
// 							width: width,
// 							paddingVertical: 10,
// 							paddingRight: 15,
// 							flexDirection: "row",
// 							justifyContent: "space-between",
// 							// borderRadius: 25,
// 						}}
// 						onPress={() => {
// 							add_Router_details();
// 						}}
// 						android_ripple={{ color: "#101010", borderless: false }}
// 					>
// 						<View>
// 							<Text
// 								style={{
// 									fontFamily: "ApercuPro-Medium",
// 									fontSize: 15,
// 									color: "white",
// 									marginLeft: 15,
// 									marginVertical: 5,
// 								}}
// 							>
// 								{Globalstrings.addRouter}
// 							</Text>
// 							<Text
// 								style={{
// 									fontFamily: "ApercuPro-Medium",
// 									fontSize: 13,
// 									color: "#9A9A9B",
// 									marginLeft: 15,
// 									// marginVertical: 0,
// 									bottom: 7,
// 									width: width - PADDING * 4 - MARGIN * 4,
// 									marginTop: 10,
// 								}}
// 							>
// 								{Globalstrings.routerDescription}
// 							</Text>
// 						</View>
// 					</PressableEx>
// 				) : (
// 					<View>
// 						<View
// 							style={{
// 								width: width,
// 								alignSelf: "center",
// 							}}
// 						/>
// 						<View
// 							{...elementProps("ConfiguredRouter")}
// 							style={{
// 								width: width,
// 								paddingVertical: 10,
// 								paddingRight: 15,
// 								flexDirection: "row",
// 								justifyContent: "space-between",
// 								// borderRadius: 25,
// 							}}
// 							android_ripple={{ color: "#101010", borderless: false }}
// 						>
// 							<View
// 								style={{
// 									flexDirection: "column",
// 									alignContent: "space-between",
// 								}}
// 							>
// 								<Text
// 									style={{
// 										fontFamily: "ApercuPro-Medium",
// 										fontSize: 15,
// 										color: "white",
// 										marginLeft: 15,
// 										marginVertical: 5,
// 									}}
// 								>
// 									{Globalstrings.routerNames}
// 								</Text>
// 								<Text
// 									style={{
// 										fontFamily: "ApercuPro-Medium",
// 										fontSize: 13,
// 										// color: "white",
// 										color: "#9A9A9B",
// 										marginLeft: 15,
// 										marginVertical: 5,
// 									}}
// 								>
// 									{allDevices?.router_ssid}
// 								</Text>
// 							</View>
// 						</View>
// 						<View
// 							style={{
// 								borderBottomWidth: 1,
// 								borderBottomColor: "rgba(255,255,255,0.2)",
// 								width: width,
// 								alignSelf: "center",
// 							}}
// 						/>
// 						<PressableEx
// 							{...elementProps("RemoveRouterContx")}
// 							style={{
// 								width: width,
// 								paddingVertical: 10,
// 								paddingRight: 15,
// 								flexDirection: "row",
// 								justifyContent: "space-between",
// 								// borderRadius: 25,
// 							}}
// 							onPress={() => {
// 								setRemoverouter(true);
// 								// DialogService.hide();

// 								DialogService.show({
// 									model: 3,
// 									title: Globalstrings.removeRouter,
// 									desc: Globalstrings.formatString(
// 										Globalstrings.IfYouClickRemoveTheRouterProvisioningOfYourDeviceContainsWillBeRemoved,
// 										allDevices?.router_ssid,
// 									),
// 									but1Text: Globalstrings.cancel,
// 									but2Text: Globalstrings.Remove,
// 									but1Func: () => {},
// 									but2Func: remove_router,
// 								});
// 							}}
// 							android_ripple={{ color: "#101010", borderless: false }}
// 						>
// 							<View
// 								style={{
// 									flexDirection: "column",
// 									alignContent: "space-between",
// 								}}
// 							>
// 								<Text
// 									style={{
// 										fontFamily: "ApercuPro-Medium",
// 										fontSize: 15,
// 										color: "white",
// 										marginLeft: 15,
// 										marginVertical: 5,
// 									}}
// 								>
// 									{Globalstrings.removeRouter}
// 								</Text>

// 								<Text
// 									style={{
// 										fontFamily: "ApercuPro-Medium",
// 										fontSize: 13,
// 										color: "#9A9A9B",
// 										marginLeft: 15,
// 										marginVertical: 0,
// 										bottom: 7,
// 										width: width - PADDING * 4 - MARGIN * 4,
// 										marginTop: 10,
// 									}}
// 								>
// 									{Globalstrings.removeRouterDescription}
// 								</Text>
// 							</View>
// 						</PressableEx>
// 						<View
// 							style={{
// 								borderBottomWidth: 1,
// 								borderBottomColor: "rgba(255,255,255,0.2)",
// 								width: width,
// 								alignSelf: "center",
// 							}}
// 						/>
// 						<PressableEx
// 							{...elementProps("changeSSISpaswdx")}
// 							style={{
// 								width: width,
// 								paddingVertical: 10,
// 								paddingRight: 15,
// 								flexDirection: "row",
// 								justifyContent: "space-between",
// 								// borderRadius: 25,
// 							}}
// 							onPress={modify_Router_Details}
// 							android_ripple={{ color: "#101010", borderless: false }}
// 						>
// 							<View>
// 								<Text
// 									style={{
// 										fontFamily: "ApercuPro-Medium",
// 										fontSize: 15,
// 										color: "white",
// 										marginLeft: 15,
// 										marginVertical: 5,
// 									}}
// 								>
// 									{Globalstrings.changeSSIDPassword}
// 								</Text>
// 								{/* <Text style>{""}</Text> */}
// 								<Text
// 									style={{
// 										fontFamily: "ApercuPro-Medium",
// 										fontSize: 13,
// 										color: "#9A9A9B",
// 										marginLeft: 15,
// 										marginVertical: 0,
// 										bottom: 7,
// 										width: width - PADDING * 4 - MARGIN * 4,
// 										marginTop: 10,
// 									}}
// 								>
// 									{Globalstrings.changeSSIDPasswordDescription}
// 								</Text>
// 							</View>
// 						</PressableEx>
// 					</View>
// 				)}

// 				{/* {removeRouter && (
//      <View>
//       <Dialog.Container
//        contentStyle={{ backgroundColor: "#FFFFFF" }}
//        visible={removeRouter}
//        onRequestClose={() => {
//         setRemoverouter(false);
//        }}
//       >
//        <Dialog.Title
//         style={{
//          //  color: "#000",
//          color: textColor,
//          fontSize: 20,
//          fontFamily: "ApercuPro-Medium",
//          fontWeight: "bold",
//          // fontWeight:'800'
//         }}
//        >
//         {Globalstrings.removeRouter}
//        </Dialog.Title>
//        <Dialog.Description>
//         <Text
//          style={{
//           fontSize: 16,
//           // color: "rgba(0, 0, 0, 0.8)",
//           color: descriptionColor,
//           fontFamily: "ApercuPro-Regular",
//          }}
//         >

//          {Globalstrings.formatString(
//           Globalstrings.IfYouClickRemoveTheRouterProvisioningOfYourDeviceContainsWillBeRemoved,
//           allDevices?.router_ssid
//          )}
//         </Text>
//        </Dialog.Description>
//        <Dialog.Button
//         style={{ fontFamily: "ApercuPro-Medium" }}
//         label={Globalstrings.cancel}
//         onPress={() => setRemoverouter(false)}
//        />
//        <Dialog.Button
//         style={{ fontFamily: "ApercuPro-Medium" }}
//         label={Globalstrings.Remove}
//         onPress={() => remove_router()}
//        />
//       </Dialog.Container>
//      </View>
//     )} */}

// 				{/* <RouterPopUp
//      showAddRouterAlert={routerDetails[0].showAddRouterAlert}
//      ssidEditable={routerDetails[0].ssidEditable}
//      wifiFrequency={routerDetails[0].wifiFrequency}
//      ssid={routerDetails[0].ssid}
//      checkbox={!routerDetails[0].checkbox}
//      handleChangepassword={router_password_edit}
//      handleChangeSSID={router_ssid_edit}
//      Password={routerDetails[0].Password}
//      routerCancelButton={routerPopup_hide}
//      onEnter={onEntering}
//      changeCheckBoxValue={changeCheckBoxValue}
//     /> */}
// 			</View>
// 		</View>
// 	);
// };
