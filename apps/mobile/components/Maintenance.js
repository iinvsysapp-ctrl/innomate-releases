// import React, { Component, useState, useEffect, useRef } from "react";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { // 	width, // 	height, // 	PRIMARY, // 	SECONDARY, // 	PRIMARY_COLOR, // 	DEVICE_NAME, // 	isDarkMode, // 	textColor, // 	descriptionColor, //, FONT_FAMILY_SEMIBOLD, FONT_FAMILY_REGULAR } from "../config/theme";
// import LinearGradient from "react-native-linear-gradient";
// import { View, Text, Animated, TouchableOpacity, SafeAreaView, FlatList } from "react-native";
// import EventEmitter from "react-native-eventemitter";
// import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
// import Dialog from "react-native-dialog";
// import { sendMessage } from "../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
// import { malfunction_recovery, elementProps, store, saveConsole , DialogService } from "@packages/shared";
// import { AuthContext } from "../Store/context";
// import LottieView from "lottie-react-native";
// import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
// import {
// 	getAsyncStorage,
// 	setAsyncStorage,
// } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
// import LocalStrings from "../config/localization";
// import Entypo from "react-native-vector-icons/Entypo";
// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
// import {
// 	CONSOLE_MODE,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
// const Maintenance = ({ props, navigation, selectedDevice }) => {
// 	const [from_local, setLocal] = useState([]);
// 	const [view, setView] = useState(false);
// 	const [showText, setShowText] = useState(true);
// 	const [ind_value, setIndex] = useState(null);
// 	const [syncdevice, setSyncdevice] = useState(false);
// 	const { loginState } = React.useContext(AuthContext);
// 	const fadeAnim = useRef(new Animated.Value(0)).current;
// 	const { _id } =
// 		loginState.userToken == ""
// 			? loginState.guestDetails
// 				? loginState.guestDetails
// 				: {}
// 			: loginState.userDetails
// 			? loginState.userDetails
// 			: {};
// 	const { associative_devices } = loginState;
// 	const [allDevices, setAllDevices] = useState(associative_devices);

// 	useEffect(() => {
// 		fetchData();
// 		// EventEmitter.on("setConnection", setconnect);
// 		EventEmitter.on("Recoverystatus", Recoverystatus);
// 		EventEmitter.on("Trigger", trigger);
// 		EventEmitter.on("Malfunction_recovery_state", Malfunction_recovery_state);
// 		return () => {
// 			// EventEmitter.off("setConnection", setconnect);
// 			EventEmitter.off("Recoverystatus", Recoverystatus);
// 			EventEmitter.off("Trigger", trigger);
// 			EventEmitter.off("Malfunction_recovery_state", Malfunction_recovery_state);
// 		};
// 	}, []);

// 	useEffect(() => {
// 		storeData();
// 	}, [from_local]);

// 	const trigger = async (data) => {
// 		var is_read = await getAsyncStorage("is_unread", MODULE_NUMBER[11] + "22");
// 		is_read = is_read ? is_read : { notification: false, maintenance: false };
// 		if (is_read.maintenance == true) {
// 			fetchData();
// 		}
// 	};

// 	const Malfunction_recovery_state = async (recoverData) => {
// 		// saveConsole('Malfunction_recovery_state data', recoverData);
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[11] + "11",
// 			`Data: Malfunction_recovery_state func data ${recoverData}`,
// 		);
// 		// var data = [...from_local]
// 		if (recoverData?.device_recover_state == 1) {
// 			var localtemp = await getAsyncStorage("maintenance_event", MODULE_NUMBER[11] + "23");
// 			var data = localtemp ? localtemp : [];
// 			// saveConsole('maintance local storage', data);
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[11] + "12",
// 				`Data: Maintenance local storage ${data}`,
// 			);
// 			data.forEach((ele) => {
// 				if (ele.serial_no == recoverData?.serial_no) {
// 					ele.recover_state = false;
// 				} else {
// 					//  saveConsole("Malfunction_recovery_state else part", data);
// 					saveConsole(
// 						LOG_TYPE[0],
// 						CONSOLE_MODE[6],
// 						MODULE_NUMBER[11] + "13",
// 						`Data: Malfunction_recovery_state else part ${data}`,
// 					);
// 				}
// 			});
// 			//  saveConsole("maintance local storage--------------", data);
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[11] + "14",
// 				`Data: maintenance local storage ${data}`,
// 			);
// 			setLocal(data);
// 			await setAsyncStorage(
// 				["maintenance_event"],
// 				[data],
// 				"Malfunction_recovery_state Maintenance.js",
// 				MODULE_NUMBER[11] + "19",
// 			);
// 			toastShow(Globalstrings.deviceMalfunctionRecovered);
// 		} else {
// 			toastShow(Globalstrings.deviceMalfunctionNotRecovered);
// 		}
// 	};

// 	// const setconnect = (data) => {
// 	//   if (allDevices && allDevices.length) {
// 	//     let All_Devices = allDevices;
// 	//     let index = allDevices.findIndex(
// 	//       (device) => device.device_Id == data.serial_no
// 	//     );
// 	//     All_Devices[index].connection = data.data;
// 	//     setAllDevices(All_Devices);
// 	//   }
// 	// };

// 	const Recoverystatus = async (data) => {
// 		// saveConsole("data inside recovry status", data);
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[11] + "15",
// 			`Data: data inside recovry status ${data}`,
// 		);
// 	};

// 	const storeData = async () => {
// 		var local = await setAsyncStorage(
// 			["maintenance_event"],
// 			[from_local],
// 			"storeData Maintenance.js",
// 			MODULE_NUMBER[11] + "20",
// 		);
// 	};

// 	async function fetchData() {
// 		var localtemp = await getAsyncStorage("maintenance_event", MODULE_NUMBER[11] + "24");
// 		var temp = localtemp ? localtemp : [];
// 		// temp.reverse();
// 		// saveConsole("maintenance page entering into maintenance page", temp);
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[11] + "16",
// 			`Data: maintenance page entering into maintenance page ${temp}`,
// 		);
// 		setLocal(temp);
// 		var is_read = await getAsyncStorage("is_unread", MODULE_NUMBER[11] + "25");
// 		is_read = is_read ? is_read : { notification: false, maintenance: false };
// 		is_read.maintenance = false;
// 		await setAsyncStorage(
// 			["is_unread"],
// 			[is_read],
// 			"fetchData Maintenance.js",
// 			MODULE_NUMBER[11] + "21",
// 		);
// 		EventEmitter.emit("Trigger", { maintenance: false });
// 		if (from_local.length == 0 || from_local == null) {
// 			fadeIn();
// 		}
// 	}

// 	const malfunc = async (value) => {
// 		// saveConsole("val from malfunc", value, from_local[ind_value].serial_no);
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[11] + "17",
// 			`Data: val from malfunc ${value} ${from_local[ind_value].serial_no}`,
// 		);
// 		var index = allDevices?.findIndex(function (element) {
// 			return element.serial_no == from_local[ind_value].serial_no;
// 		});
// 		// saveConsole("info", "malfucntion recovery device  id", index, allDevices[index]);
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[11] + "18",
// 			`Data: malfucntion recovery device  id ${index} ${allDevices[index]}`,
// 		);
// 		const connectivity =
// 			store.getState().deviceStatus_state.connection[allDevices[index].serial_no].connection;
// 		if (index >= 0 && connectivity) {
// 			setView(false);
// 			var { data, frame } = await malfunction_recovery({ type: 0, value: 1 });
// 			sendMessage(frame, from_local[ind_value].serial_no);
// 			// var data = [...from_local]
// 			// data[ind_value].recover_state = true
// 			// setLocal(data)
// 			// await AsyncStorage.setItem("maintenance_event", JSON.stringify(data));
// 			// toastShow("Your device has been recovered successfully")
// 		} else {
// 			toastShow(
// 				from_local[ind_value].name +
// 					" " +
// 					Globalstrings.isNotConnectionMakeSureTheConnectionExists,
// 			);
// 		}
// 	};

// 	const fadeIn = () => {
// 		Animated.timing(fadeAnim, {
// 			toValue: 1,
// 			duration: 4000,
// 			useNativeDriver: true,
// 		}).start();
// 	};

// 	const Item = ({ title, index, name, recover, hold, time, recover_state }) => (
// 		<View
// 			key={index}
// 			style={{
// 				flex: 1,
// 				height: "100%",
// 				backgroundColor: "transperant",
// 				borderRadius: 10,
// 				margin: 10,
// 				padding: 5,
// 				borderColor: PRIMARY,
// 				borderBottomWidth: 0.4,
// 				justifyContent: "space-around",
// 			}}
// 		>
// 			<View style={{ alignItems: "flex-end", right: 10 }}>
// 				{(() => {
// 					const monthNames = [
// 						"Jan",
// 						"Feb",
// 						"Mar",
// 						"Apr",
// 						"May",
// 						"June",
// 						"July",
// 						"Aug",
// 						"Sep",
// 						"Oct",
// 						"Nov",
// 						"Dec",
// 					];
// 					// var now = Date.now()
// 					var t = new Date(time);
// 					var month = monthNames[t.getMonth()];

// 					var day = t.getDate();

// 					var year = t.getFullYear();

// 					var date = new Date(time);
// 					var hour = ((date.getHours() + 11) % 12) + 1;
// 					var min = date.getMinutes();
// 					var minutes = min > 9 ? min : "0" + min;
// 					var merid = date.getHours() >= 12 ? "PM" : "AM";
// 					var timestring = hour + ":" + minutes + " " + merid;
// 					return (
// 						<View style={{ alignItems: "flex-end", flexDirection: "row" }}>
// 							<Entypo
// 								style={{ paddingHorizontal: 3 }}
// 								name="back-in-time"
// 								color={PRIMARY}
// 								size={15}
// 							/>
// 							<Text
// 								style={{
// 									fontFamily: FONT_FAMILY_SEMIBOLD,
// 									fontSize: 10,
// 									color: "white",
// 								}}
// 							>
// 								{day} {month} {year} {timestring}
// 							</Text>
// 						</View>
// 					);
// 				})()}
// 			</View>
// 			<Text
// 				style={{
// 					fontFamily: FONT_FAMILY_SEMIBOLD,
// 					fontSize: 15,
// 					color: SECONDARY,
// 				}}
// 			>
// 				{title}
// 			</Text>
// 			<View
// 				style={{
// 					flexDirection: "row",
// 					justifyContent: "space-between",
// 					alignItems: "flex-end",
// 				}}
// 			>
// 				<Text
// 					style={{
// 						fontFamily: FONT_FAMILY_SEMIBOLD,
// 						fontSize: 10,
// 						color: "white",
// 					}}
// 				>
// 					{name}
// 				</Text>
// 				{recover_state && (
// 					<TouchableOpacity
// 						{...elementProps("Maintenance_Button")}
// 						style={{
// 							alignItems: "flex-end",
// 							justifyContent: "center",
// 							shadowOffset: { width: 2, height: 2 },
// 							shadowColor: "black",
// 							shadowOpacity: 0.2,
// 							elevation: 5,
// 							paddingHorizontal: 20,
// 							paddingVertical: 10,
// 						}}
// 						onPress={() => {
// 							setView(true), setIndex(index);

// 							DialogService.show({
// 								model: 3,
// 								title: Globalstrings.RecoverFromMalfunctionError,
// 								desc: LocalStrings.maintenanceDescription,
// 								but1Text: Globalstrings.cancel,
// 								but2Text: "RECOVER NOW",
// 								but2Func: () => malfunc(true),
// 							});
// 						}}
// 					>
// 						<Text
// 							style={{
// 								fontFamily: FONT_FAMILY_SEMIBOLD,
// 								fontSize: 15,
// 								color: PRIMARY,
// 							}}
// 						>
// 							{LocalStrings.RecoverYourGeyser}
// 						</Text>
// 					</TouchableOpacity>
// 				)}
// 			</View>
// 		</View>
// 	);
// 	return (
// 		<SafeAreaView style={{ flex: 1 }}>
// 			<LinearGradient
// 				start={{ x: 0, y: 0 }}
// 				end={{ x: 1, y: 1 }}
// 				colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
// 				style={{ width, height }}
// 			>
// 				<View style={{ margin: 10 }}>
// 					<BackIcon title={Globalstrings.maintenance} onPress={() => navigation.goBack()} />
// 				</View>

// 				{(from_local.length == 0 || from_local == null) && (
// 					<View
// 						style={{
// 							flex: 1,
// 							alignContent: "flex-end",
// 							alignItems: "center",
// 							justifyContent: "flex-end",
// 							width: "100%",
// 						}}
// 					>
// 						<LottieView
// 							{...elementProps("Maintenance_Image")}
// 							style={{ width: 200, height: 200 }}
// 							source={require("../Application_Configuration_Modules/commonAssets/lottie/tick.json")}
// 							autoPlay
// 							loop={false}
// 							speed={0.5}
// 							colorFilters={[
// 								{
// 									keypath: "Shape Layer 3",
// 									color: SECONDARY,
// 								},
// 								{
// 									keypath: "BG",
// 									color: PRIMARY,
// 								},
// 							]}
// 						/>
// 						<Animated.View style={[{ opacity: fadeAnim }]}>
// 							<Text
// 								{...elementProps("Maintenance_YourAcWorksGood")}
// 								style={{
// 									paddingVertical: 10,
// 									fontFamily: FONT_FAMILY_REGULAR,
// 									fontSize: 14,
// 									color: PRIMARY,
// 								}}
// 							>
// 								{Globalstrings.yourGeyserWorksGood}
// 							</Text>
// 						</Animated.View>
// 					</View>
// 				)}

// 				<FlatList
// 					data={from_local}
// 					keyExtractor={(item) => item.index}
// 					showsVerticalScrollIndicator={false}
// 					showsHorizontalScrollIndicator={false}
// 					contentContainerStyle={{ paddingBottom: 30 }}
// 					renderItem={({ item, index }) => (
// 						<Item
// 							title={Globalstrings[item.title]}
// 							name={item.name}
// 							index={index}
// 							recover={item.recover}
// 							time={item.time}
// 							hold={item.hold}
// 							recover_state={item.recover_state}
// 						/>
// 					)}
// 				/>

// 				{syncdevice && (
// 					<>
// 						<View
// 							style={{
// 								position: "absolute",
// 								justifyContent: "center",
// 								alignItems: "center",
// 								alignSelf: "center",
// 							}}
// 						>
// 							<LottieView
// 								style={{ width: 500, height: 500 }}
// 								source={require("../Application_Configuration_Modules/commonAssets/lottie/sync.json")}
// 								autoPlay
// 								resizeMode="contain"
// 							/>
// 						</View>
// 					</>
// 				)}
// 				{/* {view && (
//      <View>
//       <Dialog.Container contentStyle={{ backgroundColor: "#FFFFFF" }} visible={view}>
//        <Dialog.Title
//         {...elementProps("Maintenance_RecoverFromMalfunctionError")}
//         style={{
//          //  color: SECONDARY,
//          color: textColor,
//          fontSize: 18,
//          fontFamily: FONT_FAMILY_SEMIBOLD,
//         }}
//        >
//         {Globalstrings.RecoverFromMalfunctionError}
//        </Dialog.Title>
//        <Dialog.Description>
//         <Text
//          style={{
//           fontSize: 16,
//           color: descriptionColor,
//           fontFamily: FONT_FAMILY_REGULAR,
//          }}
//         >
//          {LocalStrings.maintenanceDescription}
//         </Text>
//        </Dialog.Description>
//        <View
//         style={{
//          justifyContent: "space-between",
//          alignItems: "center",
//         }}
//        >
//         {/* commented temporarily by the request of QA senthil */}
// 				{/* <Dialog.Button
//                   style={{fontFamily: FONT_FAMILY_SEMIBOLD}}
//                   label="Service Nearby"
//                   onPress={() => saveConsole('service nearby function called')}
//                 /> */}
// 				{/* <Dialog.Button
//          style={{ fontFamily: FONT_FAMILY_SEMIBOLD }}
//          label={`RECOVER NOW`}
//          onPress={() => malfunc(true)}
//         />
//        </View>
//        <View
//         style={{
//          alignItems: "flex-start",
//          justifyContent: "flex-start",
//          flexDirection: "row",
//          paddingTop: 10,
//         }}
//        >
//         <Dialog.Button
//          style={{ fontFamily: FONT_FAMILY_SEMIBOLD, color: "#ff4500" }}
//          label="Cancel"
//          onPress={() => setView(false)}
//         />
//        </View>
//       </Dialog.Container>
//      </View> */}
// 				{/* )}  */}
// 			</LinearGradient>
// 		</SafeAreaView>
// 	);
// };
// export default Maintenance;
