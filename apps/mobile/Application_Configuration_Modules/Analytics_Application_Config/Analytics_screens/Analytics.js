// import React, { useEffect } from "react";
// import { View, ScrollView, ActivityIndicator, Text, Platform } from "react-native";

// import { PRIMARY_COLOR, SPACING, width } from "../../../config/theme";
// import BackIcon from "../../screenComponents/BackIcon";
// // import LottieView from "lottie-react-native";
// import { BlurView } from "@react-native-community/blur";
// import LinearGradient from "react-native-linear-gradient";
// import Globalstrings from "../../Localisation/Localisation";
// import { useState } from "react";
// // import AnalyticsChart from "../components/AnalyticsChart";
// import { AuthContext } from "../../../Store/context";
// import { analytics_retrieve_api, DeviceID_Getting } from "../../api/auth/http_api";
// import { saveConsole, elementProps, get_analytics_sync, getGeyserSocketTemp, getGeyserWaterTemp } from "@packages/shared";
// import { toastShow } from "../../screenComponents/All_toast";

// import EventEmitter from "react-native-eventemitter";
// import { analytical_calculation_Weekly, weekly_Api_local } from "../Analytics_Calculation";
// import AnalyticsChart from "./AnalyticsChart";
// import {
// 	API_IDS,
// 	CONSOLE_MODE,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// } from "../../commonConfiguration/commonConstants";
// import {
// 	analyticsKeyNameFunc,
// 	analyticsAssignNewKeyNameFunc,
// 	analyticsAssignOldKeyNameFunc,
// 	Geyser_data_availability,
// } from "../Analytics_Helper";
// import { offline_index_sync_wait } from "../../commonFunctions/Listeners";
// import { useSelector } from "react-redux";
// import { PRODUCT_TYPE } from "../../../constants";
// import { SafeAreaView } from "react-native-safe-area-context";

// // import { sendMessage } from "../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
// // var infoLog = "[info] ";

// const Analytics = ({ navigation, route }) => {
// 	const [selectedItemIndex, setSelectedItemIndex] = useState(0);
// 	const [selectedWeek, setSelectedWeek] = useState(0);
// 	const [analyticData, setAnalyticData] = useState([]);
// 	const { loginState } = React.useContext(AuthContext);
// 	const { _id } =
// 		loginState.userToken == ""
// 			? loginState.guestDetails
// 				? loginState.guestDetails
// 				: {}
// 			: loginState.userDetails
// 			? loginState.userDetails
// 			: {};
// 	// const {_id}=loginState.userToken==""?loginState.guestDetails:loginState.userDetails

// 	const { associative_devices } = loginState;
// 	const token = loginState.userToken == "" ? true : false;
// 	//  const [isLoading, setLoading] = useState(false);
// 	const [isLoading1, setLoading1] = useState(false);
// 	const [allDevices, setAllDevices] = useState(associative_devices);
// 	const [listSelected, setListSelected] = useState(Globalstrings.recent28days);
// 	const { selectedDevice, statevalue } = route.params;

// 	const connection_type = useSelector((state) => state.deviceStatus_state.connection);

// 	//  const [ResFirst, setResfirst] = useState(statevalue);

// 	const handleTabsChange = (e) => {
// 		// saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[6] + "50", `Data : ${e}`);
// 		setSelectedItemIndex(e);
// 	};
// 	const dataUpdate = (res) => {
// 		if (res) {
// 			setListSelected(Globalstrings.recent28days);
// 			setAnalyticData({ ...res });
// 		} else {
// 			toastShow(Globalstrings.NoDataFound);
// 		}
// 		setLoading1(false);
// 	};
// 	const handleWeekChange = (e) => {
// 		//  saveConsole(infoLog, "index changed to", e);
// 		// saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[6] + "51", `Data : ${e}`);
// 		setSelectedWeek(e);
// 	};

// 	const statevaluefalsefun = (successanderror) => {
// 		// if (!ResFirst) {
// 		toastShow(successanderror);
// 		// } else {
// 		//  setResfirst(false);
// 		// }
// 	};
// 	const concatenateUnique = (arr1, arr2, key) => {
// 		const concatArray = [...arr1, ...arr2];
// 		const uniqueArray = [];
// 		const keys = new Set();
// 		for (const item of concatArray) {
// 			if (!keys.has(item[key])) {
// 				keys.add(item[key]);
// 				uniqueArray.push(item);
// 			}
// 		}
// 		return uniqueArray;
// 	};

// 	const calculationModeDecider = async (data, time, id) => {
// 		if (PRODUCT_TYPE == "1") {
// 			var geyzerSocketTemp = await getGeyserSocketTemp();
// 			if (geyzerSocketTemp == null) {
// 				geyzerSocketTemp = await Geyser_data_availability(0);
// 			}
// 			var all_SocketSessions = [];
// 			if (geyzerSocketTemp && geyzerSocketTemp[id]) {
// 				all_SocketSessions = geyzerSocketTemp[id];
// 			}
// 			var geyzerWaterTemp = await getGeyserWaterTemp();
// 			if (geyzerWaterTemp == null) {
// 				geyzerWaterTemp = await Geyser_data_availability(1);
// 			}
// 			var all_WaterSessions = [];
// 			if (geyzerWaterTemp && geyzerWaterTemp[id]) {
// 				all_WaterSessions = geyzerWaterTemp[id];
// 			}
// 			var keyMap = await analyticsAssignOldKeyNameFunc();
// 			var power_consumption = await analyticsKeyNameFunc(data.power_consumption, keyMap);
// 			const result = concatenateUnique(all_SocketSessions, data.power_consumption, "skt_on_time");
// 			const waterSession = concatenateUnique(
// 				all_WaterSessions,
// 				data.water_consumption,
// 				"tap_open_time",
// 			);
// 			saveConsole("result, waterSession=====>", result, waterSession);
// 			var res1 = await analytical_calculation_Weekly(result, waterSession, time);
// 			saveConsole("res1 response", res1);
// 			dataUpdate(res1);
// 		} else {
// 			var geyzerSocketTemp = await getGeyserSocketTemp();
// 			if (geyzerSocketTemp == null) {
// 				geyzerSocketTemp = await Geyser_data_availability(0);
// 			}
// 			var all_SocketSessions = [];
// 			if (geyzerSocketTemp && geyzerSocketTemp[id]) {
// 				all_SocketSessions = geyzerSocketTemp[id];
// 			}
// 			var keyMap = await analyticsAssignOldKeyNameFunc();
// 			var power_consumption = await analyticsKeyNameFunc(data.power_consumption, keyMap);
// 			const result = concatenateUnique(all_SocketSessions, power_consumption, "skt_on_time");
// 			var res1 = await analytical_calculation_Weekly(result, [], time);

// 			dataUpdate(res1);
// 		}
// 	};

// 	//  const calculationModeDecider = async (data, time, id) => {
// 	//   try {
// 	//    if (PRODUCT_TYPE == "1") {
// 	//     var geyzerSocketTemp = await getGeyserSocketTemp();
// 	//     if (geyzerSocketTemp == null) {
// 	//      geyzerSocketTemp = await Geyser_data_availability(0);
// 	//     }
// 	//     var all_SocketSessions = [];
// 	//     if (geyzerSocketTemp && geyzerSocketTemp[id]) {
// 	//      all_SocketSessions = geyzerSocketTemp[id];
// 	//     }

// 	//     var geyzerWaterTemp = await getGeyserWaterTemp();
// 	//     if (geyzerWaterTemp == null) {
// 	//      geyzerWaterTemp = await Geyser_data_availability(1);
// 	//     }
// 	//     var all_WaterSessions = [];
// 	//     if (geyzerWaterTemp && geyzerWaterTemp[id]) {
// 	//      all_WaterSessions = geyzerWaterTemp[id];
// 	//     }

// 	//     var keyMap = await analyticsAssignOldKeyNameFunc();
// 	//     var power_consumption = await analyticsKeyNameFunc(data.power_consumption, keyMap);

// 	//     const result = concatenateUnique(
// 	//      all_SocketSessions,
// 	//      data.power_consumption,
// 	//      "skt_on_time"
// 	//     );
// 	//     const waterSession = concatenateUnique(
// 	//      all_WaterSessions,
// 	//      data.water_consumption,
// 	//      "tap_open_time"
// 	//     );

// 	//     saveConsole("result, waterSession=====>", result, waterSession);

// 	//     const res1 = await analytical_calculation_Weekly(result, waterSession, time);
// 	//     saveConsole("res1 response", res1);

// 	//     dataUpdate(res1);
// 	//    } else {
// 	//     var geyzerSocketTemp = await getGeyserSocketTemp();
// 	//     if (geyzerSocketTemp == null) {
// 	//      geyzerSocketTemp = await Geyser_data_availability(0);
// 	//     }
// 	//     var all_SocketSessions = [];
// 	//     if (geyzerSocketTemp && geyzerSocketTemp[id]) {
// 	//      all_SocketSessions = geyzerSocketTemp[id];
// 	//     }

// 	//     var keyMap = await analyticsAssignOldKeyNameFunc();
// 	//     var power_consumption = await analyticsKeyNameFunc(data.power_consumption, keyMap);

// 	//     const result = concatenateUnique(all_SocketSessions, power_consumption, "skt_on_time");

// 	//     const res1 = await analytical_calculation_Weekly(result, [], time);

// 	//     dataUpdate(res1);
// 	//    }
// 	//   } catch (error) {

// 	//   }
// 	//  };

// 	const call_local_api_analytics = async (device_Id, epoch, id, res) => {
// 		// var epoch = Math.round(new Date() / 1000);
// 		// var id = allDevices[selectedDevice].serial_no;
// 		// var res = await weekly_Api_local(epoch, id, token);
// 		var data = {
// 			user_id: _id,
// 			device_Id: device_Id,
// 			epoch: epoch,
// 		};
// 		analytics_retrieve_api(data)
// 			.then(async (response) => {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[6] + "101",
// 				//  `RECV API_ID: ${API_IDS[28]}  Data : ${JSON.stringify(response)}`
// 				// );
// 				if (response) {
// 					if (response?.status == "success") {
// 						calculationModeDecider(response, epoch, id);
// 					}
// 					//  else {
// 					//   dataUpdate(res);
// 					//  }
// 				}
// 				// else {
// 				//  dataUpdate(res);
// 				//  statevaluefalsefun(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 				// }
// 			})
// 			.catch((error) => {
// 				// statevaluefalsefun(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 				// dataUpdate(res);
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[3],
// 					MODULE_NUMBER[6] + "100",
// 					`RECV API_ID: ${API_IDS[28]}  Data : ${JSON.stringify(error)}`,
// 				);
// 			});
// 	};

// 	const call_local_api = async () => {
// 		setLoading1(true);
// 		var epoch = Math.round(new Date() / 1000);
// 		var id = allDevices[selectedDevice].serial_no;
// 		var res = await weekly_Api_local(epoch, id, token);

// 		dataUpdate(res);

// 		if (allDevices[selectedDevice].device_Id) {
// 			call_local_api_analytics(allDevices[selectedDevice].device_Id, epoch, id, res);
// 		} else {
// 			DeviceID_Getting(
// 				{ serial_no: allDevices[selectedDevice].serial_no },
// 				MODULE_NUMBER[6] + "110",
// 			)
// 				.then(async (response) => {
// 					//  saveConsole(
// 					//   LOG_TYPE[0],
// 					//   CONSOLE_MODE[3],
// 					//   MODULE_NUMBER[6] + "111",
// 					//   `RECV API_ID: ${API_IDS[29]} Data : ${JSON.stringify(response)}`
// 					//  );
// 					if (response) {
// 						if (response?.status == "success") {
// 							call_local_api_analytics(response.data.device_Id, epoch, id, res);
// 							//  call_server_api(time, index, month_arr, res.data.device_Id);
// 						}
// 						// else {
// 						//  dataUpdate(res);
// 						// }
// 					} else {
// 						// dataUpdate(res);
// 						// statevaluefalsefun(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 					}
// 				})
// 				.catch((e) => {
// 					//  dataUpdate(res);
// 					//  statevaluefalsefun(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 					saveConsole(
// 						LOG_TYPE[2],
// 						CONSOLE_MODE[3],
// 						MODULE_NUMBER[6] + "112",
// 						`RECV API_ID: ${API_IDS[29]} Data : ${JSON.stringify(e)}`,
// 					);
// 				});
// 		}
// 	};

// 	const call_server_api = async (time, index, month_arr, deviceID) => {
// 		var data = {
// 			user_id: _id,
// 			device_Id: deviceID,
// 			epoch: time,
// 		};

// 		analytics_retrieve_api(data)
// 			.then(async (response) => {
// 				if (response) {
// 					if (response?.status == "success") {
// 						var res;
// 						saveConsole("server data ", res);
// 						// for smazer how would the water consumption data will send to analytics calculation ?
// 						var keyMap = await analyticsAssignOldKeyNameFunc();
// 						var power_consumption = await analyticsKeyNameFunc(response.power_consumption, keyMap);
// 						if (PRODUCT_TYPE == "1") {
// 							res = await analytical_calculation_Weekly(
// 								power_consumption,
// 								response.water_consumption,
// 								time,
// 							);
// 						} else {
// 							res = await analytical_calculation_Weekly(power_consumption, [], time);
// 						}

// 						setListSelected(month_arr[index]);

// 						setAnalyticData(res);

// 						setLoading1(false);
// 					} else {
// 						setLoading1(false);
// 						if (response?.message) {
// 							statevaluefalsefun(Globalstrings.NoDataFound);
// 						}
// 					}
// 				} else {
// 					setLoading1(false);
// 					//  statevaluefalsefun(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 				}
// 			})
// 			.catch((error) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[3],
// 					MODULE_NUMBER[6] + "49",
// 					`RECV API_ID: ${API_IDS[28]}  Data : ${JSON.stringify(error)}`,
// 				);

// 				setLoading1(false);
// 				// statevaluefalsefun(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 			});
// 	};

// 	const device_id_check_fetch_server_analytics = (time, index, month_arr) => {
// 		setLoading1(true);
// 		if (allDevices[selectedDevice]?.device_Id) {
// 			call_server_api(time, index, month_arr, allDevices[selectedDevice]?.device_Id);
// 		} else {
// 			DeviceID_Getting(
// 				{ serial_no: allDevices[selectedDevice].serial_no },
// 				MODULE_NUMBER[6] + "110",
// 			)
// 				.then(async (res) => {
// 					//  saveConsole(
// 					//   LOG_TYPE[0],
// 					//   CONSOLE_MODE[3],
// 					//   MODULE_NUMBER[6] + "111",
// 					//   `RECV API_ID: ${API_IDS[29]} Data : ${JSON.stringify(res)}`
// 					//  );
// 					if (res) {
// 						if (res?.status == "success") {
// 							call_server_api(time, index, month_arr, res.data.device_Id);
// 						} else {
// 							setLoading1(false);
// 						}
// 					} else {
// 						setLoading1(false);
// 						// statevaluefalsefun(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 					}
// 				})
// 				.catch((e) => {
// 					setLoading1(false);
// 					//  statevaluefalsefun(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 					saveConsole(
// 						LOG_TYPE[2],
// 						CONSOLE_MODE[3],
// 						MODULE_NUMBER[6] + "112",
// 						`RECV API_ID: ${API_IDS[29]} Data : ${JSON.stringify(e)}`,
// 					);
// 				});
// 		}
// 	};
// 	// Getting API DATA
// 	const onMonthChange = (selectedItem, index, month_arr) => {
// 		var montharr = [];
// 		var current = Math.round(new Date().getTime() / 1000);
// 		for (var i = 0; i < 12; i++) {
// 			let t = current - montharr.length * 2419200;
// 			montharr.push(t);
// 		}
// 		// call_server_api(montharr[index] + 86400 ,index,month_arr)
// 		index == 0
// 			? call_local_api(montharr[index], index, month_arr)
// 			: device_id_check_fetch_server_analytics(montharr[index] + 86400, index, month_arr);
// 	};

// 	const Analytic_Sync_Checking = (data, serial) => {
// 		//  saveConsole("file: Analytics.js:119 , Analytic_Sync_Checking , data:", data, serial);
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[6] + "52",
// 		//  `Data : ${JSON.stringify(data)} serial : ${serial}`
// 		// );
// 		if (allDevices[selectedDevice].serial_no == serial) {
// 			if (data === true) {
// 				loaderFunction(true);
// 			} else {
// 				call_local_api();
// 				loaderFunction(false);
// 			}
// 		} else {
// 			//  saveConsole(
// 			//   infoLog,
// 			//   "file: Analytics.js:128 , Analytic_Sync_Checking , data:",
// 			//   data,
// 			//   serial
// 			//  );
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[6] + "53",
// 				`Data : ${JSON.stringify(allDevices[selectedDevice].serial_no)} serial : ${serial}`,
// 			);
// 		}
// 	};
// 	const loaderFunction = (data) => {
// 		//  saveConsole("file: Analytics.js:132 , loaderFunction , data:", data);
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[6] + "54",
// 		//  `Data : ${JSON.stringify(data)}`
// 		// );
// 		if (data) {
// 			setLoading1(data);
// 			setTimeout(() => {
// 				isLoading1 ? setLoading1(false) : "";
// 			}, 10000);
// 		} else {
// 			setLoading1(data);
// 		}
// 	};

// 	const InstantAnalyticUpdate = async (serial_no) => {
// 		// QA need to validate the instant update in smazer and szephyr
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[6] + "91",
// 		//  "Data:" + JSON.stringify(associative_devices[selectedDevice])
// 		// );
// 		const data = {
// 			serialNo: serial_no,
// 			instantUpdate: true,
// 		};
// 		if (connection_type[selectedDevice]?.connection || false) {
// 			await offline_index_sync_wait(data);
// 		}
// 	};

// 	useEffect(() => {
// 		let syncCheck = get_analytics_sync(allDevices[selectedDevice].serial_no);
// 		InstantAnalyticUpdate(allDevices[selectedDevice].serial_no);
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[6] + "55",
// 		//  `Data : ${JSON.stringify(syncCheck)}`
// 		// );
// 		syncCheck?.loaderSate ? loaderFunction(true) : "";
// 		call_local_api();
// 		//Get offline data from local and set it in Pojo await
// 		EventEmitter.on("Analytic_Sync_Check", Analytic_Sync_Checking);
// 		return () => {
// 			//Get Pojo data and set in in local storage
// 			EventEmitter.off("Analytic_Sync_Check", Analytic_Sync_Checking);
// 		};
// 	}, []);

// 	//  if (isLoading === true) {
// 	//   return (
// 	//    <View
// 	//     style={{
// 	//      flex: 1,
// 	//      justifyContent: "center",
// 	//      alignItems: "center",
// 	//      backgroundColor: "rgba(255, 255, 255, 0.1)",
// 	//     }}
// 	//    >
// 	//     <Text style={{ color: "#fff", fontSize: 20 }}>Syncing in progress, please wait...</Text>
// 	//     <ActivityIndicator size="large" color="#39FFE7" />
// 	//    </View>
// 	//   );
// 	//  }

// 	//  saveConsole("geting analytics data", analyticData);
// 	//  saveConsole("geting analytics data", JSON.stringify(analyticData, null, 2));

// 	return (
// 		<SafeAreaView
//           {...elementProps("Analytics_Container")} style={{ flex: 1 }}>
// 			<ScrollView
// 				showsVerticalScrollIndicator={false}
// 				showsHorizontalScrollIndicator={false}
// 				contentContainerStyle={{ flexGrow: 1 }} // Ensure content stretches
// 			>
// 				<LinearGradient
// 					start={{ x: 0, y: 0 }}
// 					end={{ x: 1, y: 1 }}
// 					colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
// 					style={{ flex: 1, position: "relative" }}
// 				>
// 					<BackIcon
// 						title={Globalstrings.Analytics}
// 						subTitle={allDevices[selectedDevice]?.name}
// 						onPress={() => navigation.goBack()}
// 					/>

// 					{Platform.OS === "android" && (
// 						<View style={{ width: "100%", alignItems: "center", marginTop: 10 }} />
// 					)}

// 					{/* Overlay for Loading */}
// 					{isLoading1 && (
// 						<>
// 							<BlurView
// 								style={{
// 									position: "absolute",
// 									top: 0,
// 									left: 0,
// 									right: 0,
// 									bottom: 0,
// 									justifyContent: "center",
// 									alignItems: "center",
// 									// zIndex: 1,
// 								}}
// 								blurAmount={1}
// 								overlayColor={"rgba(0, 0, 0, 0.1)"}
// 								reducedTransparency
// 								fallbackColor="black"
// 							/>
// 							<View
// 								style={{
// 									position: "absolute",
// 									top: 65,
// 									left: 0,
// 									right: 0,
// 									bottom: 0,
// 									justifyContent: "center",
// 									alignItems: "center",
// 									zIndex: 2,
// 									gap: 30,
// 								}}
// 							>
// 								<Text style={{ color: "#fff", fontSize: 20 }}>
// 									Syncing in progress, please wait...
// 								</Text>
// 								<ActivityIndicator size="large" color="#39FFE7" />
// 							</View>
// 						</>
// 					)}

// 					{/* Analytics Data */}
// 					{analyticData && (
// 						<View style={{ width: width - SPACING * 2, margin: SPACING }}>
// 							<AnalyticsChart
// 								chartType={selectedItemIndex}
// 								analyticData={analyticData}
// 								weekSelected={selectedWeek}
// 								setChartType={handleTabsChange}
// 								setWeek={handleWeekChange}
// 								onMonthChange={onMonthChange}
// 								onList={listSelected}
// 							/>
// 						</View>
// 					)}
// 				</LinearGradient>
// 			</ScrollView>
// 		</SafeAreaView>
// 	);
// };

// export default Analytics;
