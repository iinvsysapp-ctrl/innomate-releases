// import React, { useState, useEffect } from "react";
// import {
// 	View,
// 	Text,
// 	TextInput,
// 	TouchableOpacity,
// 	SafeAreaView,
// 	ScrollView,
// 	Keyboard,
// 	Switch,
// 	TouchableWithoutFeedback,
// 	BackHandler,
// 	StyleSheet,
// } from "react-native";
// import LinearGradient from "react-native-linear-gradient";
// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
// import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
// import { Formik } from "formik";
// import * as Yup from "yup";
// import { StackActions } from "@react-navigation/native";
// import {
// 	deviceConfig,
// 	elementProps,
// 	getAuthStatus,
// 	getQuite_LED_MODE,
// 	saveConsole,
// 	setBluetoothId,
// 	setConnectionSuccess,
// 	setDeviceIp,
// 	setFactoryDefault,
// 	setRouterIp,
// 	store,
// } from "@packages/shared";
// import {
// 	ASHCOLOR,
// 	BUTTON_BACKGROUND_COLOR,
// 	BUTTON_BORDER_COLOR,
// 	BUTTON_TEXT_COLOR,
// 	COLORED_TEXT,
// 	COLOR_1,
// 	COLOR_2,
// 	PRIMARY,
// 	PRIMARY_COLOR,
// 	SECONDARY,
// 	SECONDARY_COLOR,
// 	text_color,
// } from "../config/theme";
// import { sendMessage } from "../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
// import CheckBox from "@react-native-community/checkbox";
// import {
// 	offline_buffer_storage,
// 	offline_replace_storage,
// } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer";
// import {
// 	device_details_update_api,
// 	device_details_overall_editAPI,
// } from "../Application_Configuration_Modules/api/auth/http_api";
// import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
// import {
// 	Low_Temperature,
// 	High_Temperature,
// 	Duration,
// 	Default_HighTemperature,
// 	Default_Duration_ON,
// 	Default_LowTemperature,
// 	Default_Duration_OFF,
// 	Default_Infinity_Toggle,
// } from "../constants";
// import AntDesign from "react-native-vector-icons/AntDesign";
// import EventEmitter from "react-native-eventemitter";
// import { ActivityIndicator } from "react-native";
// import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
// import {
// 	CONSOLE_MODE,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
// import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
// const PressableEx = withPreventDoubleClick(TouchableOpacity);
// const PINexp = /^([0-9]{4})$/;
// const NameRexExp = /^[a-zA-Z0-9]([._-](?![._-])|[a-zA-Z0-9]){1,20}[a-zA-Z0-9]$/;
// const Number = /^([1-9]|[1-5]\d|60)$/;
// const RegistrationvalidationSchema = Yup.object().shape({
// 	//  low_temp_thrs: Yup.number()
// 	//   .required("Minimum temperature is required")
// 	//   .test("is-decimal", "Cannot enter decimal value", (value) =>
// 	//    (value + "").match(/^\d*\.{0}\d*$/)
// 	//   )
// 	//   .max(Low_Temperature?.trailing, "Temperature must be less than or equal to 27")
// 	//   .min(Low_Temperature?.leading, "Temperature must be more than or equal to 16")
// 	//   .typeError("Temperature contains only numbers"),
// 	//  high_temp_thrs: Yup.number()
// 	//   .required("Maximum temperature is required")
// 	//   .test("is-decimal", "Cannot enter decimal value", (value) =>
// 	//    (value + "").match(/^\d*\.{0}\d*$/)
// 	//   )
// 	//   .max(High_Temperature?.trailing, "Temperature must  be less than or equal to 35")
// 	//   .min(High_Temperature?.leading, "Temperature must  be more than or equal to 23")
// 	//   .typeError("Temperature contains only numbers"),
// 	auto_onoff_enable: Yup.bool(),
// 	// auto_off_enable: Yup.bool(),
// 	//  sch_ovr_auto_onoff: Yup.bool(),
// 	dev_led_quiet_mode: Yup.bool(),

// 	// heatingDuration: Yup.string()
// 	//   .required("Duration field is required")
// 	//   .matches(Number, "Duration range only between 1-60"),
// 	// PIN: Yup.string()
// 	//   .required(Globalstrings.PINNumberIsRequired)
// 	//   .matches(PINexp, Globalstrings.PINMustBeContainsDigit),
// });
// const infoLog = "[info] ";
// const warnLog = "[warn] ";
// const errorLog = "[error] ";
// const js = "Home.js ";
// const UserConfig = ({ route, navigation }) => {
// 	const { loginState, deviceStateUpdate } = React.useContext(AuthContext);
// 	const { MobileNumber, UserName, _id } =
// 		loginState.userToken == ""
// 			? loginState.guestDetails
// 				? loginState.guestDetails
// 				: {}
// 			: loginState.userDetails
// 			? loginState.userDetails
// 			: {};
// 	const { associative_devices } = loginState;
// 	// const [allDevices, setAllDevices] = useState(associative_devices);
// 	var data = route.params;
// 	data["appcloseDuringPairing"] = 1;
// 	// const [toggle, setToggle] = useState(true);
// 	const [infinityOn, setInfinityOn] = useState(true);
// 	// const [selectedDeviceIndex, setSelectedDeviceIndex] = useState(0);
// 	const [toggle, setToggle] = useState(route.params.sch_ovr_auto_onoff);
// 	const [quiteModeToggle, setQuiteModeToggle] = useState(getQuite_LED_MODE());
// 	// const [checkBoxState, setCheckBoxState] = useState(false);
// 	// const [autoOnToggle, setAutoOnToggle] = useState(false);
// 	// const [autoOffToggle, setAutoOffToggle] = useState(false);
// 	const [autoOnOffToggle, setAutoOnOffToggle] = useState(route.params.auto_onoff_enable);
// 	const [lowTemp, setLowTemp] = useState(route.params.low_temp_thrs);

// 	const [highTemp, setHignTemp] = useState(route.params.high_temp_thrs);
// 	const [onMinutes, setOnMinutes] = useState(20);
// 	const [onHours, setOnHours] = useState(0);
// 	const [offMinutes, setOffMinutes] = useState(Default_Duration_OFF);
// 	const [offHours, setOffHours] = useState(0);
// 	const [IncrementId, setIncrementId] = useState(0);
// 	const [IncrementIdMin, setIncrementIdMin] = useState(0);
// 	const [DecrementId, setDecrementId] = useState(0);
// 	const [DecrementIdMin, setDecrementIdMin] = useState(0);
// 	const [Isapicall, setIsapicall] = useState(false);
// 	const increment_min_on = (isSinglePress) => {
// 		if (isSinglePress) {
// 			let temp = onMinutes + 1;
// 			if (temp <= 60) {
// 				setOnMinutes(temp);
// 			}
// 		} else {
// 			let incrementInterval_Id = setInterval(() => {
// 				setOnMinutes((temp) => (temp < 60 ? temp + 1 : temp));
// 				setIncrementIdMin(incrementInterval_Id);
// 			}, 120);
// 		}
// 	};

// 	const clearInDecMin_Interval = () => {
// 		setIncrementIdMin((prev) => {
// 			clearInterval(prev);
// 		});
// 		setDecrementIdMin((prev1) => {
// 			clearInterval(prev1);
// 		});
// 	};

// 	const decrement_min_on = (isSinglePress) => {
// 		if (isSinglePress) {
// 			let temp = onMinutes - 1;
// 			if (temp >= 0) {
// 				setOnMinutes(temp);
// 			}
// 		} else {
// 			let incrementInterval_Id = setInterval(() => {
// 				setOnMinutes((temp) => (temp > 0 ? temp - 1 : temp));
// 				setDecrementIdMin(incrementInterval_Id);
// 			}, 120);
// 		}
// 	};

// 	const increment_hours_on = (isSinglePress) => {
// 		if (isSinglePress) {
// 			let temp = onHours + 1;
// 			if (temp <= 23) {
// 				setOnHours(temp);
// 			}
// 		} else {
// 			let incrementInterval_Id = setInterval(() => {
// 				setOnHours((temp) => (temp < 23 ? temp + 1 : temp));
// 				setIncrementId(incrementInterval_Id);
// 			}, 120);
// 		}
// 	};

// 	const clearInDec_Interval = () => {
// 		setIncrementId((prev) => {
// 			clearInterval(prev);
// 		});
// 		setDecrementId((prev1) => {
// 			clearInterval(prev1);
// 		});
// 	};

// 	const decrement_hours_on = (isSinglePress) => {
// 		if (isSinglePress) {
// 			let temp = onHours - 1;
// 			if (temp >= 0) {
// 				setOnHours(temp);
// 			}
// 		} else {
// 			let DecrementInterval_Id = setInterval(() => {
// 				setOnHours((temp) => (temp > 0 ? temp - 1 : temp));
// 				setDecrementId(DecrementInterval_Id);
// 			}, 120);
// 		}
// 	};

// 	// const increment_min_off = () => {
// 	//   var temp = offMinutes + 5;
// 	//   if (temp <= 60) {
// 	//     setOffMinutes(temp);
// 	//   }
// 	// };

// 	// const decrement_min_off = () => {
// 	//   var temp = offMinutes - 5;
// 	//   if (temp >= 0) {
// 	//     setOffMinutes(temp);
// 	//   }
// 	// };
// 	// const increment_hours_off = () => {
// 	//   var temp = offHours + 1;
// 	//   if (temp <= 16) {
// 	//     setOffHours(temp);
// 	//   }
// 	// };

// 	// const decrement_hours_off = () => {
// 	//   var temp = offHours - 1;
// 	//   if (temp >= 0) {
// 	//     setOffHours(temp);
// 	//   }
// 	// };

// 	const deviceDetailsApiFunc = async (deviceDetailsAPI_Input) => {
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[3],
// 		//  MODULE_NUMBER[8] + "13",
// 		//  "SEND " + `API_ID: ${7} ` + `Data: ${deviceDetailsAPI_Input}`
// 		// );
// 		// saveConsole("device_details_update_api input data ==> 7777 ", deviceDetailsAPI_Input, data);
// 		device_details_update_api(deviceDetailsAPI_Input, MODULE_NUMBER[8] + "1")
// 			.then(async (response) => {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[8] + "14",
// 				//  "RECV " + `API_ID: ${7} ` + `Data: ${response}`
// 				// );
// 				// saveConsole(
// 				//  "deviceDetailsApiFunc func Edited device details API response 9999  =================> ",
// 				//  response
// 				// );
// 				setIsapicall(false);
// 				if (response) {
// 					if (response?.status == "success") {
// 						toastShow(Globalstrings.deviceSettingsUpdateSuccess);
// 						// saveConsole("device_details_update_api success");
// 					} else if (response.status_code == 1001) {
// 						// serialNumberUnauthorisedByServer(data?.serial_no);
// 						saveConsole(
// 							infoLog,
// 							fileName,
// 							"serialNumberUnauthorisedByServer called by API ",
// 							data?.serial_no,
// 						);
// 					} else {
// 						await offline_replace_storage({
// 							data: deviceDetailsAPI_Input,
// 							id: 4,
// 						});
// 						// toastShow("Device settings update failure!");
// 						// saveConsole("Edit device info | Undefined API response");
// 					}
// 				} else {
// 					await offline_replace_storage({
// 						data: deviceDetailsAPI_Input,
// 						id: 4,
// 					});
// 					//  saveConsole("Edit device info | Undefined API response 1");
// 				}
// 			})
// 			.catch((err) => {
// 				// saveConsole(
// 				//  LOG_TYPE[2],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[8] + "15",
// 				//  "RECV " + `API_ID: ${7} ` + `Data: ${err}`
// 				// );
// 				setIsapicall(false);
// 				offline_replace_storage({
// 					data: deviceDetailsAPI_Input,
// 					id: 4,
// 				});
// 				// saveConsole("Device details updated failed", err);
// 			});
// 	};

// 	const onSkip = async () => {
// 		setIsapicall(true);
// 		// saveConsole("UserConfig.js:262 , onSkip func 111111111111111111");
// 		let index = associative_devices?.findIndex(
// 			(asso_device) => asso_device.serial_no == data.serial_no,
// 		);
// 		if (index != -1) {
// 			let source = {
// 				high_temp_thrs: highTemp,
// 				low_temp_thrs: lowTemp,
// 				auto_onoff_enable: autoOnOffToggle,
// 				sch_ovr_auto_onoff: toggle,
// 				// dev_led_quiet_mode: false,
// 				dev_led_quiet_mode: getQuite_LED_MODE(),
// 				brand_name: data.brand_name,
// 				model_name: data.model_name,
// 				capacity: data.capacity,
// 				room_size: data.room_size,
// 				heating_dur_usg_limit: Default_Duration_ON,
// 				inverse_schedule_dur: Default_Duration_OFF,
// 				infinityOn_Toggle: Default_Infinity_Toggle,
// 				name: data.name,
// 			};
// 			//  saveConsole("associative_devices ==> ", associative_devices);
// 			await deviceStateUpdate(
// 				associative_devices,
// 				source,
// 				associative_devices[index]?.serial_no,
// 				MODULE_NUMBER[8] + "2",
// 			);
// 			setIsapicall(false);
// 			navigation.dispatch(StackActions.popToTop());
// 			setRouterIp("0");
// 			setDeviceIp("0");
// 			setBluetoothId("0");
// 			setConnectionSuccess(false);
// 			setFactoryDefault({});
// 		} else {
// 			setIsapicall(false);
// 			//  saveConsole(
// 			//   errorLog,
// 			//   js,
// 			//   "index value is -1" + index,
// 			//   "associative_devices" + associative_devices
// 			//  );
// 		}
// 	};
// 	const onSubmit = async (e) => {
// 		setIsapicall(true);
// 		// saveConsole("file: UserConfig.js:210 , onSubmit , e: 1111111111111111111", e);
// 		var on_duration = onHours * 60 + onMinutes;
// 		var off_duration = offHours * 60 + offMinutes;
// 		if (on_duration && off_duration) {
// 			Keyboard.dismiss();
// 			(e.high_temp_thrs = parseInt(e.high_temp_thrs)),
// 				(e.low_temp_thrs = parseInt(e.low_temp_thrs));
// 			let { frame, datas } = await deviceConfig(e, data.name);
// 			//  saveConsole("file: UserConfig.js:217 , onSubmit , frame: =>", frame);
// 			let index = associative_devices?.findIndex(
// 				(asso_device) => asso_device.serial_no == data.serial_no,
// 			);
// 			if (index != -1) {
// 				let source = {
// 					high_temp_thrs: e.high_temp_thrs,
// 					low_temp_thrs: e.low_temp_thrs,
// 					auto_onoff_enable: e.auto_onoff_enable,
// 					sch_ovr_auto_onoff: e.sch_ovr_auto_onoff,
// 					dev_led_quiet_mode: e.dev_led_quiet_mode,
// 					brand_name: data.brand_name,
// 					model_name: data.model_name,
// 					capacity: data.capacity,
// 					room_size: data.room_size,
// 					heating_dur_usg_limit: on_duration,
// 					inverse_schedule_dur: off_duration,
// 					infinityOn_Toggle: infinityOn,
// 					// malfun_notify_recovery: false,
// 					// proper_volt_thrsh: 180,
// 					// low_volt_thrs: 160,
// 					name: data.name,
// 				};
// 				// saveConsole("associative_devices ==> ", associative_devices);

// 				await deviceStateUpdate(
// 					associative_devices,
// 					source,
// 					associative_devices[index]?.serial_no,
// 					MODULE_NUMBER[8] + "3",
// 				);
// 				// saveConsole(
// 				//  infoLog,
// 				//  js,
// 				//  "index" + index,
// 				//  "associative_devices[index].localConnection " + associative_devices[index]
// 				// );

// 				let localConnection =
// 					store.getState().deviceStatus_state.connection[associative_devices[index]?.serial_no]
// 						?.localConnection;
// 				let serverConnection =
// 					store.getState().deviceStatus_state.connection[associative_devices[index]?.serial_no]
// 						?.serverConnection;
// 				if (localConnection && getAuthStatus(associative_devices[index]?.serial_no)) {
// 					//  saveConsole("pairng time check on config if");
// 					sendMessage(frame, data.serial_no);
// 					// auth_check(1);
// 				} else if (serverConnection) {
// 					//  saveConsole("Device Config send by through server connectivity");
// 					sendMessage(frame, data.serial_no);
// 				} else {
// 					//  saveConsole("pairng time check on config else", data.serial_no, [
// 					//   { json: datas, ack: 0 },
// 					//  ]);
// 					offline_buffer_storage(data.serial_no, [{ json: datas, ack: 0 }]);
// 				}
// 				var deviceDetailsAPI_Input = {
// 					// brand_name: data.brand_name == "Select Brand" ? "" : data.brand_name,
// 					// model_name: data.model_name,
// 					// capacity: data.capacity,
// 					// room_size: data.room_size,
// 					// heating_dur_usg_limit: on_duration,
// 					// inverse_schedule_dur: off_duration,
// 					low_temp_thrs: e.low_temp_thrs,
// 					high_temp_thrs: e.high_temp_thrs,
// 					auto_onoff_enable: e.auto_onoff_enable,
// 					sch_ovr_auto_onoff: e.sch_ovr_auto_onoff,
// 					// proper_volt_thrsh: 180,
// 					// low_volt_thrs: 160,
// 					serial_no: data.serial_no,
// 					name: data?.name,
// 				};

// 				deviceDetailsApiFunc(deviceDetailsAPI_Input);
// 			} else {
// 				setIsapicall(false);
// 				// saveConsole(
// 				//  errorLog,
// 				//  js,
// 				//  "index value is -1" + index,
// 				//  "associative_devices" + associative_devices
// 				// );
// 			}
// 			// datas[data.serial_no] = associative_devices[index].deviceDetails;
// 			navigation.dispatch(StackActions.popToTop());
// 			setRouterIp("0");
// 			setDeviceIp("0");
// 			setBluetoothId("0");
// 			setConnectionSuccess(false);
// 			setFactoryDefault({});
// 		} else {
// 			setIsapicall(false);
// 			//  saveConsole("ON Duration || OFF Duration", on_duration, off_duration);
// 		}
// 	};
// 	const goBack = () => {
// 		navigation.goBack();
// 		return true;
// 	};
// 	const Un_registered_serial_number_fun = () => {
// 		setIsLoading(false);
// 		navigation.navigate("Home");
// 	};
// 	useEffect(() => {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[8] + "37",
// 			`Data: ${JSON.stringify(route?.params)}`,
// 		);
// 		EventEmitter.on("Un_registered_serial_number", Un_registered_serial_number_fun);
// 		BackHandler.addEventListener("hardwareBackPress", goBack);
// 		return () => {
// 			BackHandler.removeEventListener("hardwareBackPress", goBack);
// 			EventEmitter.off("Un_registered_serial_number", Un_registered_serial_number_fun);
// 		};
// 	}, []);
// 	return (
// 		<SafeAreaView>
// 			<LinearGradient
// 				start={{ x: 0, y: 0 }}
// 				end={{ x: 1, y: 1 }}
// 				colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
// 				style={{
// 					width: "100%",
// 					height: "100%",
// 					flexDirection: "column",
// 					justifyContent: "space-between",
// 				}}
// 			>
// 				<BackIcon title={Globalstrings.deviceSettings} onPress={() => navigation.goBack()} />
// 				{Isapicall && (
// 					<View
// 						style={{
// 							height: "100%",
// 							position: "absolute",
// 							zIndex: 1,
// 							justifyContent: "center",
// 							alignItems: "center",
// 							width: "100%",
// 							backgroundColor: "rgba(0,0,0,0)",
// 						}}
// 					>
// 						<ActivityIndicator size="large" color={PRIMARY} />
// 					</View>
// 				)}
// 				<ScrollView showsVerticalScrollIndicator={false}>
// 					<Formik
// 						enableReinitialize={true}
// 						initialValues={{
// 							//  low_temp_thrs: lowTemp.toString(),
// 							low_temp_thrs: lowTemp != null ? String(lowTemp) : "",

// 							auto_onoff_enable: autoOnOffToggle,
// 							//  sch_ovr_auto_onoff: toggle,
// 							//  high_temp_thrs: highTemp.toString(),
// 							high_temp_thrs: highTemp != null ? String(highTemp) : "",
// 							dev_led_quiet_mode: quiteModeToggle,
// 							// auto_off_enable: false,
// 						}}
// 						validationSchema={RegistrationvalidationSchema}
// 						onSubmit={onSubmit}
// 					>
// 						{({
// 							handleChange,
// 							handleBlur,
// 							setFieldValue,
// 							handleSubmit,
// 							isValid,
// 							isSubmitting,
// 							touched,
// 							values,
// 							errors,
// 						}) => (
// 							<View
// 								style={{
// 									flexDirection: "column",
// 									paddingVertical: 10,
// 									paddingHorizontal: 15,
// 									width: "100%",
// 									height: "100%",
// 								}}
// 							>
// 								{/* <View
//          style={{
//           flexDirection: "row",
//           justifyContent: "space-between",
//           borderBottomWidth: 1,
//           borderColor: "rgba(255,255,255,0.25)",
//           paddingTop: 5,
//          }}
//         >
//          <View style={{ paddingVertical: 10 }}>
//           <Text
//            {...elementProps("UserConfig_ON/OFF_Temp")}
//            style={{
//             fontFamily: "ApercuPro-Regular",
//             fontSize: 15,
//             color: "#fff",
//            }}
//           >
//            {Globalstrings.DeviceOnOFFTemperature}
//           </Text>
//           <Text
//            style={{
//             fontFamily: "ApercuPro-Regular",
//             fontSize: 15,
//             color: "#fff",
//            }}
//           ></Text>
//          </View>
//          <View
//           style={{
//            borderLeftWidth: 1,
//            borderColor: "rgba(255,255,255,0.25)",
//            alignItems: "center",
//            justifyContent: "center",
//           }}
//          >
//           <Switch
//            {...elementProps("UserConfig_Switch1")}
//            trackColor={{ false: "#8b8b8c", true: PRIMARY }}
//            thumbColor={autoOnOffToggle ? PRIMARY : SECONDARY}
//            value={autoOnOffToggle}
//            onValueChange={(e) => {
//             setFieldValue("auto_onoff_enable", e);
//             if (!e) {
//              setFieldValue("high_temp_thrs", Default_HighTemperature);
//             }
//             setAutoOnOffToggle(e);
//            }}
//           />
//          </View>
//         </View>
//         {errors.auto_onoff_enable && touched.auto_onoff_enable && (
//          <Text style={{ fontSize: 10, color: "#39FFE7" }}>{errors.auto_onoff_enable}</Text>
//         )}
//         {autoOnOffToggle && (
//          <>
//           <View style={{ paddingVertical: 5 }}>
//            <Text
//             style={{
//              fontFamily: "ApercuPro-Regular",
//              fontSize: 15,
//              color: "#fff",
//              paddingVertical: 10,
//             }}
//            >
//             {Globalstrings.AutoPowerONTemperature}
//            </Text>
//            <TextInput
//            	{...elementProps("UserConfig_EnterAValue_Input")}
//             style={{
//              borderWidth: 1,
//              borderColor: "rgba(255,255, 255, 0.3)",
//              borderRadius: 10,
//              height: 52,
//              fontFamily: "ApercuPro-Medium",
//              fontSize: 15,
//              paddingHorizontal: 10,
//              backgroundColor: SECONDARY_COLOR,
//              color: "#ffffff",
//             }}
//             // defaultValue="30"
//             placeholder="Enter a value"
//             maxLength={2}
//             placeholderTextColor={"gray"}
//             value={highTemp.toString()}
//             keyboardType="numeric"
//             name="maxVolume"
//             onChangeText={(data) => {
//              setFieldValue("high_temp_thrs", data);
//              setHignTemp(data);
//             }}
//            />
//            {errors.high_temp_thrs && touched.high_temp_thrs && (
//             <Text style={{ fontSize: 10, color: "#39FFE7" }}>{errors.high_temp_thrs}</Text>
//            )}
//           </View>

//           <View style={{ paddingVertical: 5 }}>
//            <Text
//             style={{
//              fontFamily: "ApercuPro-Regular",
//              fontSize: 15,
//              color: "#fff",
//              paddingVertical: 10,
//             }}
//            >
//             {Globalstrings.AutoPowerOFFTemperature}
//            </Text>
//            <TextInput
//            	{...elementProps("UserConfig_EnterAValue_Input")}
//             style={{
//              borderWidth: 1,
//              borderColor: "rgba(255,255, 255, 0.3)",
//              borderRadius: 10,
//              height: 52,
//              fontFamily: "ApercuPro-Medium",
//              fontSize: 15,
//              paddingHorizontal: 10,
//              backgroundColor: SECONDARY_COLOR,
//              color: "#ffffff",
//             }}
//             placeholder="Enter a value"
//             maxLength={2}
//             placeholderTextColor={"gray"}
//             keyboardType="numeric"
//             value={lowTemp.toString()}
//             onChangeText={(data) => {
//              setFieldValue("low_temp_thrs", data);
//              setLowTemp(data);
//             }}
//            />
//            {errors.low_temp_thrs && touched.low_temp_thrs && (
//             <Text style={{ fontSize: 10, color: "#39FFE7" }}>{errors.low_temp_thrs}</Text>
//            )}
//           </View>
//          </>
//         )} */}

// 								{/* <View
//                   style={{
//                     flexDirection: "row",
//                     justifyContent: "space-between",
//                     borderBottomWidth: 1,
//                     borderColor: "rgba(255,255,255,0.25)",
//                     paddingTop: 5,
//                   }}
//                 >
//                   <View style={{ paddingVertical: 10 }}>
//                     <Text
//                       style={{
//                         fontFamily: "ApercuPro-Regular",
//                         fontSize: 15,
//                         color: "#fff",
//                       }}
//                     >
//                       {Globalstrings.AutoPowerOFF}
//                     </Text>
//                     <Text
//                       style={{
//                         fontFamily: "ApercuPro-Regular",
//                         fontSize: 15,
//                         color: "#fff",
//                       }}
//                     ></Text>
//                   </View>
//                   <View
//                     style={{
//                       borderLeftWidth: 1,
//                       borderColor: "rgba(255,255,255,0.25)",
//                       alignItems: "center",
//                       justifyContent: "center",
//                     }}
//                   >
//                     <Switch
//                       trackColor={{ false: "#8b8b8c", true: PRIMARY }}
//                       thumbColor={autoOffToggle ? PRIMARY : SECONDARY}
//                       value={autoOffToggle}
//                       onValueChange={(e) => {
//                         setFieldValue("auto_off_enable", e);
//                         if (!e) {
//                           setFieldValue(
//                             "low_temp_threshold",
//                             Default_LowTemperature
//                           );
//                         }
//                         setAutoOffToggle(e);
//                       }}
//                     />
//                   </View>
//                 </View> */}
// 								{/* {errors.auto_off_enable && touched.auto_off_enable && (
//                   <Text style={{ fontSize: 10, color: "#39FFE7" }}>
//                     {errors.auto_off_enable}
//                   </Text>
//                 )} */}
// 								{/* {autoOffToggle && (
//                   <View style={{ paddingVertical: 5 }}>
//                     <Text
//                       style={{
//                         fontFamily: "ApercuPro-Regular",
//                         fontSize: 15,
//                         color: "#fff",
//                         paddingVertical: 10,
//                       }}
//                     >
//                       {Globalstrings.AutoPowerOFFTemperature}
//                     </Text>
//                     <TextInput
//                     	{...elementProps("UserConfig_EnterAValue_Input")}
//                       style={{
//                         borderWidth: 1,
//                         borderColor: "rgba(255,255, 255, 0.3)",
//                         borderRadius: 10,
//                         height: 52,
//                         fontFamily: "ApercuPro-Medium",
//                         fontSize: 15,
//                         paddingHorizontal: 10,
//                         backgroundColor: SECONDARY_COLOR,
//                         color: "#ffffff",
//                       }}
//                       placeholder="Enter a value"
//                       maxLength={2}
//                       placeholderTextColor={"gray"}
//                       keyboardType="numeric"
//                       value={lowTemp.toString()}
//                       onChangeText={(data) => {
//                         setFieldValue("low_temp_threshold", data);
//                         setLowTemp(data);
//                       }}
//                     />
//                     {errors.low_temp_threshold &&
//                       touched.low_temp_threshold && (
//                         <Text style={{ fontSize: 10, color: "#39FFE7" }}>
//                           {errors.low_temp_threshold}
//                         </Text>
//                       )}
//                   </View>
//                 )} */}

// 								{/* <View
//          style={{
//           flexDirection: "row",
//           justifyContent: "space-between",
//           borderBottomWidth: 1,
//           borderColor: "rgba(255,255,255,0.25)",
//           paddingTop: 5,
//          }}
//         >
//          <View style={{ paddingVertical: 10 }}>
//           <Text
//            {...elementProps("UserConfig_auto_power-off")}
//            style={{
//             fontFamily: "ApercuPro-Regular",
//             fontSize: 15,
//             color: "#fff",
//            }}
//           >
//            {Globalstrings.SchedulerDurationOverrideAutoPowerOFF}
//           </Text>
//           <Text
//            style={{
//             fontFamily: "ApercuPro-Regular",
//             fontSize: 15,
//             color: "#fff",
//            }}
//           ></Text>
//          </View>
//          <View
//           style={{
//            borderLeftWidth: 1,
//            borderColor: "rgba(255,255,255,0.25)",
//            alignItems: "center",
//            justifyContent: "center",
//           }}
//          >
//           <Switch
//            {...elementProps("UserConfig_Switch2")}
//            trackColor={{ false: "#8b8b8c", true: PRIMARY }}
//            thumbColor={toggle ? PRIMARY : SECONDARY}
//            value={toggle}
//            onValueChange={(e) => {
//             setFieldValue("sch_ovr_auto_onoff", e);
//             setToggle(e);
//            }}
//           />
//          </View>
//         </View>
//         {errors.sch_ovr_auto_onoff && touched.sch_ovr_auto_onoff && (
//          <Text style={{ fontSize: 10, color: "#39FFE7" }}>{errors.sch_ovr_auto_onoff}</Text>
//         )} */}

// 								<View
// 									style={{
// 										flexDirection: "row",
// 										justifyContent: "space-between",
// 										borderBottomWidth: 1,
// 										borderColor: "rgba(255,255,255,0.25)",
// 										paddingTop: 5,
// 									}}
// 								>
// 									<View style={{ paddingVertical: 10 }}>
// 										<Text
// 											{...elementProps("UserConfig_LED_quite_mode")}
// 											style={{
// 												fontFamily: "ApercuPro-Regular",
// 												fontSize: 15,
// 												color: "#fff",
// 											}}
// 										>
// 											{Globalstrings.LEDQuietMode}
// 										</Text>
// 										<Text
// 											style={{
// 												fontFamily: "ApercuPro-Regular",
// 												fontSize: 15,
// 												color: "#fff",
// 											}}
// 										></Text>
// 									</View>
// 									<View
// 										style={{
// 											borderLeftWidth: 1,
// 											borderColor: "rgba(255,255,255,0.25)",
// 											alignItems: "center",
// 											justifyContent: "center",
// 										}}
// 									>
// 										<Switch
// 											{...elementProps("UserConfig_Switch3")}
// 											trackColor={{ false: "#8b8b8c", true: PRIMARY }}
// 											thumbColor={quiteModeToggle ? PRIMARY : SECONDARY}
// 											value={quiteModeToggle}
// 											onValueChange={(e) => {
// 												setFieldValue("dev_led_quiet_mode", e);
// 												setQuiteModeToggle(e);
// 												// setToggle(e);
// 											}}
// 										/>
// 									</View>
// 								</View>
// 								<View
// 									style={{
// 										paddingTop: 20,
// 									}}
// 								>
// 									<Text
// 										{...elementProps("UserConfig_DefaultPowerONDuration")}
// 										style={{
// 											fontFamily: "ApercuPro-Regular",
// 											fontSize: 15,
// 											color: "#fff",
// 											paddingVertical: 10,
// 										}}
// 									>
// 										{Globalstrings.DefaultPowerONDuration}
// 									</Text>
// 								</View>

// 								<View
// 									style={{
// 										flexDirection: "row",
// 										justifyContent: "space-between",
// 										borderBottomWidth: 1,
// 										borderColor: "rgba(255,255,255,0.25)",
// 										paddingTop: 5,
// 										// backgroundColor:'red'
// 									}}
// 								>
// 									<View style={{ paddingVertical: 10 }}>
// 										<Text
// 											{...elementProps("UserConfig_InfinitePowerON")}
// 											style={{
// 												fontFamily: "ApercuPro-Regular",
// 												fontSize: 15,
// 												color: "#fff",
// 											}}
// 										>
// 											{Globalstrings.InfinitePowerON}
// 										</Text>
// 										<Text
// 											style={{
// 												fontFamily: "ApercuPro-Regular",
// 												fontSize: 15,
// 												color: "#fff",
// 											}}
// 										></Text>
// 									</View>
// 									<View
// 										style={{
// 											borderLeftWidth: 1,
// 											borderColor: "rgba(255,255,255,0.25)",
// 											alignItems: "center",
// 											justifyContent: "center",
// 										}}
// 									>
// 										<Switch
// 											{...elementProps("UserConfig_Switch4")}
// 											trackColor={{ false: "#8b8b8c", true: PRIMARY }}
// 											thumbColor={toggle ? PRIMARY : SECONDARY}
// 											value={infinityOn}
// 											onValueChange={(e) => {
// 												setInfinityOn(e);
// 												// setFieldValue("dev_led_quiet_mode", e);
// 												// setToggle(e);
// 											}}
// 										/>
// 									</View>
// 								</View>
// 								{!infinityOn && (
// 									<>
// 										<View style={{ paddingVertical: 5 }}>
// 											<View
// 												style={{
// 													flexDirection: "row",
// 												}}
// 											>
// 												<Text
// 													style={{
// 														color: text_color,
// 														fontSize: 17,
// 														fontFamily: FONT_FAMILY_BOLD,
// 														width: 80,
// 														top: 10,
// 													}}
// 												>
// 													{Globalstrings.Hours}
// 												</Text>
// 												<View
// 													style={{
// 														flexDirection: "row",
// 														justifyContent: "center",
// 														alignItems: "center",
// 													}}
// 												>
// 													<TouchableOpacity
// 														{...elementProps("UserConfig_Button1")}
// 														onPress={() => decrement_hours_on(true)}
// 														onLongPress={() => decrement_hours_on(false)}
// 														onPressOut={() => clearInDec_Interval(false)}
// 													>
// 														<AntDesign
// 															name="minuscircle"
// 															size={25}
// 															color={onHours == 0 ? ASHCOLOR : SECONDARY}
// 															style={{ paddingRight: 10 }}
// 														/>
// 													</TouchableOpacity>
// 													<TextInput
// 														{...elementProps("UserConfig_EnterAValue_Input")}
// 														style={styles.durationInputStyle}
// 														placeholder="Enter a value"
// 														maxLength={2}
// 														placeholderTextColor={"gray"}
// 														// value={onHours.toString()}
// 														value={onHours != null ? onHours.toString() : ""}
// 														keyboardType="numeric"
// 														name="maxVolume"
// 														editable={false}
// 														multiline={true}
// 													/>
// 													<TouchableOpacity
// 														{...elementProps("UserConfig_Button2")}
// 														onPress={() => increment_hours_on(true)}
// 														onLongPress={() => increment_hours_on(false)}
// 														onPressOut={() => clearInDec_Interval(true)}
// 													>
// 														<AntDesign
// 															name="pluscircle"
// 															size={25}
// 															color={onHours == 23 ? ASHCOLOR : SECONDARY}
// 															style={{ paddingLeft: 10 }}
// 														/>
// 													</TouchableOpacity>
// 												</View>
// 											</View>
// 											<View
// 												style={{
// 													flexDirection: "row",
// 													paddingTop: 10,
// 												}}
// 											>
// 												<Text
// 													style={{
// 														color: text_color,
// 														fontSize: 17,
// 														fontFamily: FONT_FAMILY_BOLD,
// 														width: 80,
// 														top: 10,
// 													}}
// 												>
// 													{Globalstrings.Minutes}
// 												</Text>
// 												<View
// 													style={{
// 														flexDirection: "row",
// 														justifyContent: "center",
// 														alignItems: "center",
// 													}}
// 												>
// 													<TouchableOpacity
// 														{...elementProps("UserConfig_Button3")}
// 														onPress={() => decrement_min_on(true)}
// 														onLongPress={() => decrement_min_on(false)}
// 														onPressOut={() => clearInDecMin_Interval(false)}
// 													>
// 														<AntDesign
// 															name="minuscircle"
// 															size={25}
// 															color={onMinutes == 0 ? ASHCOLOR : SECONDARY}
// 															style={{ paddingRight: 10 }}
// 														/>
// 													</TouchableOpacity>
// 													<TextInput
// 														{...elementProps("UserConfig_EnterAValue_Input")}
// 														style={styles.durationInputStyle}
// 														placeholder="Enter a value"
// 														maxLength={2}
// 														placeholderTextColor={"gray"}
// 														// value={onMinutes.toString()}
// 														value={onMinutes != null ? onMinutes.toString() : ""}
// 														keyboardType="numeric"
// 														name="maxVolume"
// 														editable={false}
// 														multiline={true}
// 													/>
// 													<TouchableOpacity
// 														{...elementProps("UserConfig_Button4")}
// 														onPress={() => increment_min_on(true)}
// 														onLongPress={() => increment_min_on(false)}
// 														onPressOut={() => clearInDecMin_Interval(true)}
// 													>
// 														<AntDesign
// 															name="pluscircle"
// 															size={25}
// 															color={onMinutes == 60 ? ASHCOLOR : SECONDARY}
// 															style={{ paddingLeft: 10 }}
// 														/>
// 													</TouchableOpacity>
// 												</View>
// 											</View>
// 											<View
// 												style={{
// 													justifyContent: "center",
// 													alignItems: "center",
// 													left: 10,
// 												}}
// 											>
// 												<Text
// 													style={{
// 														color: "red",
// 														fontFamily: "ApercuPro-Medium",
// 														fontSize: 10,
// 														opacity: 1,
// 													}}
// 												>
// 													{onMinutes == 0 && onHours == 0 ? Globalstrings.durationCannotBeZero : null}
// 												</Text>
// 											</View>
// 										</View>
// 									</>
// 								)}

// 								<View
// 									style={{
// 										paddingVertical: 10,
// 										flexDirection: "row",
// 										justifyContent: "space-around",
// 									}}
// 								>
// 									<PressableEx onPress={handleSubmit}>
// 										<LinearGradient
// 											colors={[COLOR_1, COLOR_2]}
// 											style={styles.button}
// 											{...elementProps("UserConfig_Submit_Button")}
// 										>
// 											<Text
// 												{...elementProps("UserConfig_Submit_ButtonText")}
// 												style={{
// 													fontFamily: "ApercuPro-Medium",
// 													fontSize: 15,
// 													color: BUTTON_TEXT_COLOR,
// 												}}
// 											>
// 												{Globalstrings.submit}
// 											</Text>
// 										</LinearGradient>
// 									</PressableEx>
// 									<PressableEx {...elementProps("UserConfig_Skip_Button")} onPress={onSkip}>
// 										<LinearGradient colors={[COLOR_1, COLOR_2]} style={styles.button}>
// 											<Text
// 												{...elementProps("UserConfig_Skip_ButtonText")}
// 												style={{
// 													fontFamily: "ApercuPro-Medium",
// 													fontSize: 15,
// 													color: BUTTON_TEXT_COLOR,
// 												}}
// 											>
// 												{Globalstrings.skip}
// 											</Text>
// 										</LinearGradient>
// 									</PressableEx>
// 								</View>
// 							</View>
// 						)}
// 					</Formik>
// 				</ScrollView>
// 			</LinearGradient>
// 		</SafeAreaView>
// 	);
// };
// const styles = StyleSheet.create({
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
// 		paddingVertical: 10,
// 	},
// 	button: {
// 		height: 50,
// 		color: "#fff",
// 		marginHorizontal: 20,
// 		borderRadius: 35,
// 		alignItems: "center",
// 		justifyContent: "center",
// 		shadowOffset: { width: 2, height: 2 },
// 		shadowColor: "black",
// 		shadowOpacity: 0.2,
// 		elevation: 5,
// 		paddingHorizontal: 40,
// 		marginVertical: 20,
// 		paddingVertical: 10,
// 	},
// });
// export default UserConfig;
