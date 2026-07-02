// import React, { useEffect, useState } from "react";
// import {
// 	View,
// 	Text,
// 	StyleSheet,
// 	TouchableOpacity,
// 	ScrollView,
// 	Keyboard,
// 	BackHandler,
// 	SafeAreaView,
// } from "react-native";

// import withPreventDoubleClick from "./withPreventDoubleClick";
// import BackIcon from "../screenComponents/BackIcon";
// import ToggleSwitch from "toggle-switch-react-native";
// import { toastShow } from "../screenComponents/All_toast";
// import EventEmitter from "react-native-eventemitter";
// import { Formik } from "formik";
// import * as Yup from "yup";
// import AntDesign from "react-native-vector-icons/AntDesign";
// import {
// 	ASHCOLOR,
// 	BUTTON_BACKGROUND_COLOR,
// 	BUTTON_TEXT_COLOR,
// 	COLOR_1,
// 	COLOR_2,
// 	PRIMARY,
// 	SECONDARY,
// 	SECONDARY_COLOR,
// 	text_color,
// } from "../../config/theme";
// import LocalStrings from "../../config/localization";
// import Globalstrings from "../Localisation/Localisation";
// import { elementProps, auto_OnOff_Temperature , DialogService } from "@packages/shared";
// import { AuthContext } from "../../Store/context";
// import { settingsRedirectPageData } from "../../components/settingsDataHandle";
// import { Energy_Saving_Config, PRODUCT_TYPE } from "../../constants";
// import {
// 	Energy_Mode1_svg,
// 	Energy_Mode2_svg,
// 	Energy_Mode3_svg,
// 	Energy_Selected_SVG,
// } from "../screenComponents/Energy_Saving_Components";
// import { useSelector } from "react-redux";

// import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender";
// const PressableEx = withPreventDoubleClick(TouchableOpacity);
// const Energy_Savings = ({ navigation, route }) => {
// 	const { updateFunc } = route?.params;
// 	const deviceIndex = route?.params?.currentDeviceIndex;
// 	const pageDataKey = route?.params?.pageDataKey;
// 	const statevaluecheck = route?.params?.statevalue;
// 	const pageTitle = settingsRedirectPageData[pageDataKey]?.pageHeading;
// 	const pageDiscription = settingsRedirectPageData[pageDataKey]?.description;
// 	const { loginState } = React.useContext(AuthContext);
// 	const { associative_devices } = loginState;
// 	const [allDevices, setAllDevices] = useState(associative_devices);
// 	const currentToggleValue = associative_devices[deviceIndex]?.energy_config_mode || "0";
// 	const [toggleState, setToggleState] = useState(currentToggleValue);
// 	//  const [toggleState, setToggleState] = useState(route?.params?.toggleValue);

// 	const connectivity = useSelector(
// 		(state) =>
// 			state.deviceStatus_state.connection[allDevices[deviceIndex]?.serial_no]?.connection ||
// 			false,
// 	);
// 	const Single_input_validationSchema = Yup.object().shape({
// 		InputValue: Yup.number()
// 			.required(Globalstrings.PleaseEnterValue)
// 			.test("is-decimal", Globalstrings.cannotEnterDecimalValue, (updatedValue) =>
// 				(updatedValue + "").match(/^\d*\.{0}\d*$/),
// 			)
// 			.positive()
// 			.typeError(Globalstrings.ValueMustBeNumber),
// 	});
// 	const backAction = () => {
// 		if (route.params?.pop_esm) {
// 			navigation.navigate("Home");
// 		} else {
// 			navigation.pop();
// 		}
// 		return true;
// 	};

// 	useEffect(() => {
// 		const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
// 		return () => {
// 			backHandler.remove();
// 		};
// 	}, []);
// 	const updateFunc_Data = async (inputData) => {
// 		Keyboard.dismiss();
// 		if (["true", true].includes(allDevices[deviceIndex].is_admin)) {
// 			if (connectivity == true) {
// 				//var updatedValue = inputData;
// 				var data = {
// 					Key: pageDataKey,
// 					updatedValue: toggleState,
// 				};
// 				if (
// 					pageDataKey == "Energy_Saving" &&
// 					toggleState &&
// 					allDevices[deviceIndex].auto_onoff_enable &&
// 					PRODUCT_TYPE == "6"
// 				) {
// 					DialogService.show({
// 						model: 3,
// 						title: Globalstrings.Enable_ESM,
// 						desc: Globalstrings.ESM_Desc,
// 						but2Text: Globalstrings.ok,
// 						but2Func: async () => {
// 							if (route.params?.pop_esm) {
// 								navigation.navigate("Home");
// 							} else {
// 								if (connectivity) {
// 									var data = {
// 										high_temp_thrs: Number(allDevices[deviceIndex]?.high_temp_thrs),
// 										auto_onoff_enable: !allDevices[deviceIndex]?.auto_onoff_enable,
// 										sch_ovr_auto_onoff: allDevices[deviceIndex]?.sch_ovr_auto_onoff,
// 										low_temp_thrs: Number(allDevices[deviceIndex]?.low_temp_thrs),
// 									};
// 									data.setorquery = 1;
// 									var { frame, trancact } = await auto_OnOff_Temperature(data);

// 									sendMessage(frame, allDevices[deviceIndex].serial_no);

// 									var configData = {
// 										Key: pageDataKey,
// 										updatedValue: toggleState,
// 									};

// 									updateFunc(configData);
// 									navigation.pop();
// 								}
// 							}
// 						},
// 					});
// 					return;
// 				}
// 				//setToggleState(inputData?.toggleValue);
// 				// if (route.params.statevalue) {
// 				//  EventEmitter.emit("energySavingUpdate", data);
// 				// } else {
// 				//  updateFunc(data);
// 				// }
// 				updateFunc(data);
// 			} else {
// 				toastShow(Globalstrings.ConnectWithDeviceAndUpdateDataAgain);
// 			}
// 		} else {
// 			toastShow(Globalstrings.AdminUerOnlyCanChangeDeviceConfigurations);
// 		}

// 		if (route.params?.pop_esm) {
// 			navigation.navigate("Home");
// 		} else {
// 			if (connectivity) {
// 				navigation.pop();
// 			}
// 		}
// 	};
// 	return (
// 		<SafeAreaView style={styles.pageContainer}>
// 			<BackIcon
// 				title={Globalstrings[pageTitle]}
// 				onPress={() => {
// 					if (route.params?.pop_esm) {
// 						navigation.navigate("Home");
// 					} else {
// 						navigation.pop();
// 					}
// 				}}
// 			/>
// 			<ScrollView>
// 				<View>
// 					<Formik
// 						initialValues={{
// 							toggleValue: toggleState,
// 						}}
// 						// enableReinitialize={false}
// 						// validationSchema={Single_input_validationSchema}
// 						onSubmit={updateFunc_Data}
// 					>
// 						{({ handleChange, handleSubmit, setFieldValue, touched, errors }) => (
// 							<>
// 								{pageDataKey == "Energy_Saving" && (
// 									<>
// 										<View
// 											style={{
// 												flexDirection: "row",
// 												backgroundColor: "#202020",
// 												borderRadius: 8,
// 												padding: 5,
// 											}}
// 										>
// 											<View
// 												style={{
// 													paddingVertical: 15,
// 													width: "80%",
// 													padding: 12,
// 												}}
// 											>
// 												<Text
// 													{...elementProps("energy_saving")}
// 													style={{
// 														fontFamily: "ApercuPro-Regular",
// 														fontSize: 14,
// 														color: "#fff",
// 													}}
// 												>
// 													{Globalstrings.Energy_Saving_Title}
// 												</Text>
// 											</View>
// 											<View
// 												style={{
// 													borderColor: "rgba(255,255,255,0.25)",
// 													justifyContent: "center",
// 													alignContent: "flex-end",
// 													left: 10,
// 												}}
// 											>
// 												<ToggleSwitch
// 													{...elementProps("AutoPowerON/OFF_Switch")}
// 													onColor={PRIMARY}
// 													offColor="#000"
// 													size="medium"
// 													circleColor="#282828"
// 													thumbOnStyle={{ backgroundColor: "#000" }}
// 													thumbOffStyle={{ backgroundColor: PRIMARY }}
// 													isOn={toggleState == 0 || toggleState == false ? false : true}
// 													onToggle={(e) => {
// 														setFieldValue("toggleValue", 1);
// 														setToggleState(toggleState == 0 || toggleState == false ? 1 : !toggleState);

// 														//   setFieldValue("InputValue", currentValue);
// 													}}
// 												/>
// 											</View>
// 										</View>
// 										<View style={styles.profile}>
// 											<Text style={styles.discriptionTextStyle}>{Globalstrings[pageDiscription]}</Text>
// 										</View>
// 										{toggleState != 0 && (
// 											<>
// 												<View style={styles.profile}>
// 													<Text style={styles.selection_mode_Text}>{Globalstrings.Energy_mode_text}</Text>
// 												</View>
// 												<View
// 													style={{
// 														flexDirection: "row",
// 														marginTop: "1%",
// 														backgroundColor: "#202020",
// 														borderRadius: 8,
// 														// padding: "5%",
// 														flexDirection: "row",
// 														justifyContent: "space-around",
// 													}}
// 												>
// 													<View
// 														style={{
// 															flexDirection: "column",
// 															alignItems: "center",
// 															marginBottom: "8%",
// 															marginTop: "3%",
// 														}}
// 													>
// 														<Text style={styles.energy_saving_Text}>
// 															Upto {Energy_Saving_Config.E_Mode1.percent}%
// 														</Text>
// 														<Text style={styles.energy_saving_Text}>Saving</Text>
// 														<TouchableOpacity
// 															{...elementProps("EnergySavings_Button1")}
// 															style={{ alignItems: "center", marginTop: "10%" }}
// 															onPress={() => setToggleState(1)}
// 														>
// 															<Energy_Mode1_svg
// 																elementProps={elementProps}
// 																enable={toggleState == 1 ? true : false}
// 															/>
// 															<View style={{ marginTop: "9%" }}>
// 																<Energy_Selected_SVG enable={toggleState == 1 ? true : false} />
// 															</View>
// 														</TouchableOpacity>
// 													</View>
// 													<View
// 														style={{
// 															flexDirection: "column",
// 															alignItems: "center",
// 															marginTop: "3%",
// 														}}
// 													>
// 														<Text style={styles.energy_saving_Text}>
// 															Upto {Energy_Saving_Config.E_Mode2.percent}%
// 														</Text>
// 														<Text style={styles.energy_saving_Text}>Saving</Text>
// 														<TouchableOpacity
// 															{...elementProps("EnergySavings_Button2")}
// 															style={{ alignItems: "center", marginTop: "10%" }}
// 															onPress={() => setToggleState(2)}
// 														>
// 															<Energy_Mode2_svg
// 																elementProps={elementProps}
// 																enable={toggleState == 2 ? true : false}
// 															/>
// 															<View style={{ marginTop: "9%" }}>
// 																<Energy_Selected_SVG enable={toggleState == 2 ? true : false} />
// 															</View>
// 														</TouchableOpacity>
// 													</View>
// 													<View
// 														style={{
// 															flexDirection: "column",
// 															alignItems: "center",
// 															marginTop: "3%",
// 														}}
// 													>
// 														<Text style={styles.energy_saving_Text}>
// 															Upto {Energy_Saving_Config.E_Mode3.percent}%
// 														</Text>
// 														<Text style={styles.energy_saving_Text}>Saving</Text>
// 														<TouchableOpacity
// 															{...elementProps("EnergySavings_Button3")}
// 															style={{ alignItems: "center", marginTop: "10%" }}
// 															onPress={() => setToggleState(3)}
// 														>
// 															<Energy_Mode3_svg
// 																elementProps={elementProps}
// 																enable={toggleState == 3 ? true : false}
// 															/>
// 															<View style={{ marginTop: "9%" }}>
// 																<Energy_Selected_SVG enable={toggleState == 3 ? true : false} />
// 															</View>
// 														</TouchableOpacity>
// 													</View>
// 												</View>
// 												{toggleState == 1 ? (
// 													<View style={styles.profile}>
// 														<Text style={styles.discriptionTextStyle}>
// 															{Globalstrings.EnergySaveDescription_mode1}
// 														</Text>
// 													</View>
// 												) : toggleState == 2 ? (
// 													<View style={styles.profile}>
// 														<Text style={styles.discriptionTextStyle}>
// 															{Globalstrings.EnergySaveDescription_mode2}
// 														</Text>
// 													</View>
// 												) : toggleState == 3 ? (
// 													<View style={styles.profile}>
// 														<Text style={styles.discriptionTextStyle}>
// 															{Globalstrings.EnergySaveDescription_mode3}
// 														</Text>
// 													</View>
// 												) : (
// 													<></>
// 												)}
// 											</>
// 										)}
// 										<View>
// 											<PressableEx
// 												{...elementProps("DeviceON/OFF_Ok_Button")}
// 												android_ripple={{ color: "#101010", borderless: false }}
// 												style={styles.buttonStyle}
// 												onPress={handleSubmit}
// 											>
// 												<Text
// 													{...elementProps("DeviceON/OFF_Ok_ButtonText")}
// 													style={styles.buttonTextStyle}
// 												>
// 													{Globalstrings.ok}
// 												</Text>
// 											</PressableEx>
// 										</View>
// 									</>
// 								)}
// 							</>
// 						)}
// 					</Formik>
// 				</View>
// 			</ScrollView>
// 		</SafeAreaView>
// 	);
// };

// const styles = StyleSheet.create({
// 	pageContainer: {
// 		flex: 1,
// 		marginHorizontal: "2%",
// 	},
// 	profile: {
// 		//   padding: 18,
// 		marginTop: "5%",
// 		marginLeft: "5%",
// 	},
// 	energy_saving_Text: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontWeight: "bold",
// 		fontSize: 14,
// 		color: "#fff",
// 	},
// 	selection_mode_Text: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 13,
// 		color: "#fff",
// 		opacity: 0.6,
// 		//   paddingBottom: "10%",
// 	},
// 	textInputStyle: {
// 		color: "#fff",
// 		borderWidth: 1,
// 		borderColor: "rgba(255,255, 255, 0.3)",
// 		borderRadius: 10,
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		paddingVertical: "4.5%",
// 		paddingHorizontal: 15,
// 		backgroundColor: "#202020",
// 	},
// 	formErrorText: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 13,
// 		color: "#d64045",
// 		textAlign: "left",
// 	},
// 	PriviousDataText: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 17,
// 		color: "#ffffff",
// 		textAlign: "center",
// 	},
// 	discriptionTextStyle: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 13,
// 		color: "#fff",
// 		opacity: 0.6,
// 		paddingBottom: "10%",
// 	},
// 	buttonViewStyle: {},
// 	buttonStyle: {
// 		flexDirection: "row",
// 		justifyContent: "center",
// 		alignItems: "center",
// 		alignSelf: "center",
// 		backgroundColor: BUTTON_BACKGROUND_COLOR,
// 		height: 50,
// 		borderRadius: 35,
// 		marginTop: "1%",
// 		width: "50%",
// 	},
// 	buttonTextStyle: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		color: "black",
// 	},
// 	durationInputStyle: {
// 		width: "45%",
// 		textAlign: "center",
// 		color: "#fff",
// 		borderWidth: 1,
// 		borderColor: "rgba(255,255, 255, 0.3)",
// 		borderRadius: 10,
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		backgroundColor: SECONDARY_COLOR,
// 		justifyContent: "center",
// 		alignItems: "center",
// 		paddingVertical: 10,
// 	},
// 	button: {
// 		height: 50,
// 		color: "#fff",
// 		borderRadius: 35,
// 		alignItems: "center",
// 		justifyContent: "center",
// 		paddingHorizontal: 40,
// 		marginVertical: "3%",
// 		paddingVertical: 10,
// 	},
// 	PriviousDataText_dur: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 17,
// 		color: "#ffffff",
// 		// textAlign: "left",
// 		// paddingLeft: "5%",
// 		paddingTop: "5%",
// 	},
// });

// export default Energy_Savings;
