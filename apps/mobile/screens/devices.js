// import React from "react";
// import { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   ActivityIndicator,
//   StyleSheet,
//   TouchableOpacity,
//   Keyboard,
//   TouchableWithoutFeedback,
//   SafeAreaView,
// } from "react-native";
// import LinearGradient from "react-native-linear-gradient";
// import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
// import { AuthContext } from "../Store/context.js";
// import { device_Specific_details } from "../Application_Configuration_Modules/api/auth/http_api.js";
// import { BUTTON_BACKGROUND_COLOR, BUTTON_TEXT_COLOR, PRIMARY } from "../config/theme";
// import WaterHeater from "react-native-vector-icons/MaterialCommunityIcons";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import GeyserInfo from "../components/GeyserInfo.js";
// import DeviceInfo from "react-native-device-info";
// import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick.js";

// import OTA_Screen from "../Application_Configuration_Modules/OTA/OTA_Screen.js";
// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation.js";
// import { elementProps, saveConsole } from "@packages/shared";
// const PressableEx = withPreventDoubleClick(TouchableOpacity);
// var infoLog = "[info] ";
// var errorLog = "[err ] ";
// var warningLog = "[warn] ";
// var fileName = "devices.js";

// const Devices = ({ route, navigation }) => {
//   let deviceIndex = route?.params;
//   const { loginState, deviceStateUpdate } = React.useContext(AuthContext);
//   const { _id } =
//     loginState.userToken == ""
//       ? loginState.guestDetails
//         ? loginState.guestDetails
//         : {}
//       : loginState.userDetails
//       ? loginState.userDetails
//       : {};
//   const { associative_devices, userDetails } = loginState;
//   const [isLoading, setIsLoading] = useState(true);
//   const [showView, setShowView] = useState(false);
//   var deviceDetailsInput = {
//     serial_no: associative_devices[deviceIndex]?.serial_no,
//   };

//   const saveFunc = async (data) => {
//     saveConsole("Edited data coming to device.js ==>", data);
//     let deviceDetails_editedData = {
//       brand_name: data.BrandName,
//       model_name: data.ModelName,
//       capacity: data.capacity,
//       room_size: data.room_size,
//       name: data.DeviceName,
//     };
//     await deviceStateUpdate(
//       associative_devices,
//       deviceDetails_editedData,
//       associative_devices[deviceIndex].serial_no
//     );
//     var temp_data = {
//       age: userDetails.age,
//       gender: userDetails.gender,
//       serial_no: associative_devices[deviceIndex]?.serial_no,
//       latitude: associative_devices[deviceIndex]?.latitude,
//       longitude: associative_devices[deviceIndex]?.longitude,
//       brand_name: data.BrandName,
//       model_name: data.ModelName,
//       capacity: data.capacity,
//       name: data.DeviceName,
//       room_size: data.room_size,
//     };
//     loadingfun(false);

//     setShowView(false);
//   };
//   const cancelFunc = () => {
//     setShowView(false);
//   };

//   const requireAppVersion = () => {
//     let currectAppVersion = DeviceInfo.getVersion();
//     saveConsole("currect app version ==> ", currectAppVersion);
//     return currectAppVersion;
//   };
//   var appVersion = requireAppVersion();

//   useEffect(() => {
//     get_device_details();
//     // getDeviceDetailsVal(associative_devices[deviceIndex]);
//     setIsLoading(false);
//   }, []);

//   const get_device_details = async () => {
//     saveConsole("deviceDetailsInput ---->", deviceDetailsInput);
//     device_Specific_details(deviceDetailsInput)
//       .then(async (response) => {
//         saveConsole("file: devices.js:336 , .then , response: ====>", response);
//         if (response) {
//           if (response?.status == "success") {
//             setIsLoading(false);
//             saveConsole(
//               infoLog,
//               "useEffect device info | API response data ==> ",
//               JSON.stringify(response?.resultData)
//             );

//             let source = {
//               brand_name: response?.resultData?.brand_name,
//               model_name: response?.resultData?.model_name,
//               capacity:
//                 response?.resultData?.capacity == null ? "" : response?.resultData?.capacity,
//               room_size:
//                 response?.resultData?.room_size == null ? "" : response?.resultData?.room_size,
//             };
//             await deviceStateUpdate(
//               associative_devices,
//               source,
//               associative_devices[deviceIndex]?.serial_no
//             );
//           } else if (response.status_code == 1001) {
//             // serialNumberUnauthorisedByServer(data?.serial_no);
//             saveConsole(
//               infoLog,
//               fileName,
//               "serialNumberUnauthorisedByServer called by API ",
//               data?.serial_no
//             );
//           } else {
//           }
//         } else {
//         }
//       })
//       .catch((e) => {
//         setIsLoading(false);

//         saveConsole(errorLog, "device_details api Error:", e);
//       });
//   };

//   const getDeviceDetailsVal = (data) => {
//     saveConsole("file: devices.js:384 , getDeviceDetailsVal , data:", data);
//     var deviceDetailsVal = {
//       brand_name: data?.brand_name,
//       model_name: data?.model_name,
//       capacity: data?.capacity == undefined ? "" : data?.capacity,
//       name: data?.name == undefined ? associative_devices[deviceIndex]?.name : data?.name,
//       room_size: data?.room_size ? data?.room_size : "",
//     };
//     // setDeviceDetails_value(deviceDetailsVal);
//   };

//   const loadingfun = (isTrueFalse) => {
//     setTimeout(() => {
//       setIsLoading(isTrueFalse);
//       saveConsole(infoLog, fileName, "loader ==> ", isTrueFalse);
//     }, 500);
//   };

//   if (isLoading === true) {
//     return (
//       <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
//         <ActivityIndicator size="large" color="#2ebfbf" />
//       </View>
//     );
//   }

//   const showUpdate = () => {
//     setShowView(false);
//   };

//   return (
//     <TouchableWithoutFeedback
//       onPress={() => {
//         Keyboard.dismiss();
//       }}
//     >
//       <LinearGradient
//         start={{ x: 0, y: 0 }}
//         end={{ x: 1, y: 1 }}
//         colors={["#101010", "#101010"]}
//         style={{ flex: 1 }}
//       >
//         <SafeAreaView>
//           <ScrollView>
//             <BackIcon
//               title={Globalstrings.allDevices}
//               onPress={() => {
//                 if (showView) setShowView(false);
//                 else navigation.pop();
//               }}
//             />

//             <View
//               style={{
//                 // flex: 2,
//                 borderTopEndRadius: 50,
//                 borderTopStartRadius: 50,
//                 paddingHorizontal: "2%",
//                 flexDirection: "column",
//               }}
//             >
//               {/* ********** */}
//               {showView ? (
//                 <GeyserInfo
//                   associativeDevices={associative_devices}
//                   deviceIndex={deviceIndex}
//                   dataSave={saveFunc}
//                   dataCancel={cancelFunc}
//                   isloading={loadingfun}
//                   showUpdate={showUpdate}
//                   // placeholderData = {associative_devices}
//                 />
//               ) : (
//                 <>
//                   <View style={styles.profile}>
//                     <View
//                       style={{
//                         flex: 1,
//                         flexDirection: "row",
//                         justifyContent: "flex-start",
//                       }}
//                     >
//                       <WaterHeater
//                         name="watermark"
//                         size={24}
//                         style={{
//                           paddingRight: 10,
//                           zIndex: 1,
//                           alignSelf: "center",
//                         }}
//                         color="#fff"
//                       />

//                       <View
//                         style={{
//                           flexDirection: "column",
//                           justifyContent: "flex-start",
//                         }}
//                       >
//                         <Text
//                           {...elementProps("GeyserInfo_DeviceName")}
//                           style={styles.profileText}
//                         >
//                           {Globalstrings.deviceName}
//                         </Text>
//                         <Text style={styles.profileText1}>
//                           {associative_devices[deviceIndex]?.name}
//                         </Text>
//                       </View>
//                     </View>

//                     <View
//                       style={{
//                         justifyContent: "space-evenly",
//                         padding: 15,
//                         borderRadius: 0,
//                       }}
//                     ></View>

//                     <View
//                       style={{
//                         flexDirection: "row",
//                         justifyContent: "flex-start",
//                       }}
//                     >
//                       <WaterHeater
//                         {...elementProps("GeyserInfo_Icon1")}
//                         name="water-boiler"
//                         size={24}
//                         style={{
//                           paddingRight: 10,
//                           zIndex: 1,
//                           alignSelf: "center",
//                         }}
//                         color="#fff"
//                       />
//                       <View
//                         style={{
//                           flexDirection: "column",
//                           justifyContent: "flex-start",
//                         }}
//                       >
//                         <Text
//                           {...elementProps("GeyserInfo_brandName")}
//                           style={styles.profileText}
//                         >
//                           {Globalstrings.brandName}
//                         </Text>
//                         <Text style={styles.profileText1}>
//                           {/* {onBrandName} */}
//                           {associative_devices[deviceIndex]?.brand_name == "Select Brand"
//                             ? ""
//                             : associative_devices[deviceIndex]?.brand_name}
//                         </Text>
//                       </View>
//                     </View>

//                     <View
//                       style={{
//                         justifyContent: "space-evenly",
//                         padding: 15,
//                         borderRadius: 0,
//                       }}
//                     ></View>
//                     <View
//                       style={{
//                         flexDirection: "row",
//                         justifyContent: "flex-start",
//                       }}
//                     >
//                       <WaterHeater
//                         {...elementProps("GeyserInfo_Icon2")}
//                         name="water-boiler"
//                         size={24}
//                         style={{
//                           paddingRight: 10,
//                           zIndex: 1,
//                           alignSelf: "center",
//                         }}
//                         color="#fff"
//                       />
//                       <View
//                         style={{
//                           flexDirection: "column",
//                           justifyContent: "flex-start",
//                         }}
//                       >
//                         <Text
//                           {...elementProps("GeyserInfo_ModelName")}
//                           style={styles.profileText}
//                         >
//                           {Globalstrings.modelName}
//                         </Text>
//                         <Text style={styles.profileText1}>
//                           {associative_devices[deviceIndex]?.model_name}
//                         </Text>
//                       </View>
//                     </View>

//                     <View
//                       style={{
//                         justifyContent: "space-evenly",
//                         padding: 15,
//                         borderRadius: 0,
//                       }}
//                     ></View>

//                     <View
//                       style={{
//                         flexDirection: "row",
//                         justifyContent: "flex-start",
//                       }}
//                     >
//                       <WaterHeater
//                         {...elementProps("GeyserInfo_Icon3")}
//                         name="water-boiler"
//                         size={24}
//                         style={{
//                           paddingRight: 10,
//                           zIndex: 1,
//                           alignSelf: "center",
//                         }}
//                         color="#fff"
//                       />
//                       <View
//                         style={{
//                           flexDirection: "column",
//                           justifyContent: "flex-start",
//                         }}
//                       >
//                         <Text
//                           {...elementProps("GeyserInfo_Capacity")}
//                           style={styles.profileText}
//                         >
//                           {Globalstrings.capacity}
//                         </Text>
//                         <Text style={styles.profileText1}>
//                           {associative_devices[deviceIndex]?.capacity}
//                         </Text>
//                       </View>
//                     </View>

//                     <View
//                       style={{
//                         justifyContent: "space-evenly",
//                         padding: 15,
//                       }}
//                     />
//                     <View
//                       style={{
//                         flexDirection: "row",
//                         justifyContent: "flex-start",
//                       }}
//                     >
//                       <Icon
//                         {...elementProps("GeyserInfo_Icon4")}
//                         name="room-preferences"
//                         size={24}
//                         style={{
//                           paddingRight: 10,
//                           zIndex: 1,
//                           alignSelf: "center",
//                         }}
//                         color="#fff"
//                       />
//                       <View
//                         style={{
//                           flexDirection: "column",
//                           justifyContent: "flex-start",
//                         }}
//                       >
//                         <Text
//                           {...elementProps("GeyserInfo_RoomSize")}
//                           style={styles.profileText}
//                         >
//                           {Globalstrings.roomSize}
//                         </Text>
//                         <Text style={styles.profileText1}>
//                           {associative_devices[deviceIndex]?.room_size}
//                         </Text>
//                       </View>
//                     </View>

//                     {associative_devices[deviceIndex]?.is_admin && (
//                       <PressableEx
//                         style={styles.EditDetailsButton}
//                         onPress={() => setShowView(true)}
//                         activeOpacity={0.1}
//                         {...elementProps("GeyserInfo_Button")}
//                       >
//                         <Text
//                           {...elementProps("GeyserInfo_ButtonText")}
//                           style={{
//                             fontFamily: "ApercuPro-Medium",
//                             fontSize: 15,
//                             color: BUTTON_TEXT_COLOR,
//                           }}
//                         >
//                           {Globalstrings.editDeviceDetails}
//                         </Text>
//                       </PressableEx>
//                     )}

//                     <View
//                       style={{
//                         alignItems: "center",
//                         paddingTop: "3%",
//                         top: "3%",
//                       }}
//                     >
//                       <Text
//                         {...elementProps("GeyserInfo_Bottom")}
//                         style={{
//                           color: "white",
//                           fontFamily: "ApercuPro-Medium",
//                           fontSize: 10,
//                         }}
//                       >
//                         App Version : {appVersion} {"     "} Firmware Version :{" "}
//                         {associative_devices[deviceIndex]?.cur_firm_vrs}
//                       </Text>
//                     </View>
//                   </View>
//                 </>
//               )}
//             </View>
//             <OTA_Screen
//               // associative_devices={associative_devices}
//               deviceIndex={deviceIndex}
//               // currentSegmentNum={currentSegmentNum}
//               // totalSegmentNum={totalSegmentNum}
//               // OTA_Inprogress_Flag={OTA_Inprogress_Flag}
//               // isBinFileAvailable={isBinFileAvailable}
//               // connectionType={connectionType}
//               // isOTA_downloading={isOTA_downloading}
//               // latest_build_num_state={latest_build_num_state}
//               // userDetails={userDetails}
//               // updateBinFunc={updateBinFunc}
//               // downloadBinFunction={downloadBinFunction}
//               // ServerState={ServerState}
//               // OTACheckNoInternet={OTACheckNoInternet}
//               // device_version_update_flag={device_version_update_flag}
//             />
//           </ScrollView>
//         </SafeAreaView>
//       </LinearGradient>
//     </TouchableWithoutFeedback>
//   );
// };
// const styles = StyleSheet.create({
//   profile: {
//     flex: 1,
//     flexDirection: "column",
//     justifyContent: "flex-start",
//     marginHorizontal: "5%",
//     marginTop: "5%",
//     padding: "5%",
//     paddingHorizontal: "5%",
//     borderRadius: 25,
//     backgroundColor: "#202020",
//   },
//   profileText: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 13,
//     color: "white",
//     opacity: 0.7,
//     // paddingTop:10,
//   },
//   profileText1: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 17,
//     color: "white",
//   },
//   TextInput: {
//     color: "#fff",
//     borderWidth: 1,
//     borderColor: "rgba(255,255, 255, 0.3)",
//     borderRadius: 10,
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 15,
//     paddingVertical: "4.5%",
//     paddingHorizontal: 15,
//     backgroundColor: "#202020",
//   },
//   formErrorText: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 13,
//     color: "#d64045",
//     textAlign: "left",
//     paddingLeft: "5%",
//   },
//   pickerStyle: {
//     borderWidth: 1,
//     borderColor: "rgba(255,255, 255, 0.3)",
//     color: "#fff",
//     borderRadius: 10,
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 15,
//     paddingHorizontal: 10,
//     backgroundColor: "#202020",
//   },
//   PrimaryButtonText: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 15,
//     color: "black",
//   },
//   PrimaryButton: {
//     backgroundColor: PRIMARY,
//     height: 50,
//     color: "#fff",
//     marginHorizontal: 20,
//     borderRadius: 35,
//     alignItems: "center",
//     justifyContent: "center",
//     paddingHorizontal: 40,
//     marginVertical: 20,
//     paddingVertical: 10,
//   },
//   SecondaryButtonText: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 15,
//     color: PRIMARY,
//   },
//   SecondaryButton: {
//     height: 50,
//     color: PRIMARY,
//     marginHorizontal: 20,
//     borderRadius: 35,
//     borderColor: PRIMARY,
//     borderWidth: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     paddingHorizontal: 40,
//     marginVertical: 20,
//     paddingVertical: 10,
//   },
//   HorizontalButtonStyle: {
//     paddingVertical: 10,
//     flexDirection: "row",
//     justifyContent: "space-around",
//     color: "white",
//   },
//   EditDetailsButton: {
//     flex: 1,
//     // width: "60%",
//     backgroundColor: BUTTON_BACKGROUND_COLOR,
//     marginTop: "5%",
//     paddingVertical: "5%",
//     borderRadius: 25,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   DownloadBinButton: {
//     // width: "80%",
//     backgroundColor: PRIMARY,
//     marginTop: "5%",
//     paddingVertical: "5%",
//     borderRadius: 25,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   OtaBinDownloadingAlert: {
//     borderRadius: 5,
//     padding: "5%",
//     marginHorizontal: "3%",
//     backgroundColor: "#fff",
//     zIndex: 2,
//     flexDirection: "column",
//   },
//   OtaBinDownloadingAlertTitle: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 20,
//     paddingHorizontal: 10,
//     color: "#000",
//   },
//   OtaBinDownloadingAlertDescription: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 13,
//     paddingHorizontal: 10,
//     color: "#000",
//     marginVertical: "2%",
//   },
//   progressbar: {
//     padding: 15,
//     // width: width,
//     // height:3,
//     right: 13,
//     marginBottom: 10,
//     borderRadius: 25,
//   },
//   softwareUpdateButtonText: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 15,
//     color: "#fff",
//   },
//   softwareUpdateViewText: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 13,
//     color: "#fff",
//   },
//   softwareUpdateViewHeading: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 18,
//     color: "#fff",
//     paddingBottom: "5%",
//   },
//   softwareUpdateViewPosition: {
//     flexDirection: "column",
//     justifyContent: "flex-start",
//   },
//   logButton: {
//     padding: "3%",
//     borderRadius: 25,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   softwareUpdateProgressViewText: {
//     fontFamily: "ApercuPro-Medium",
//     fontSize: 13,
//     color: "#fff",
//     paddingTop: "3%",
//   },
//   progressBarStyle: {
//     border: 30,
//     borderRadius: "25%",
//   },
//   checkingForUpdatesStyle: {
//     flexDirection: "row",
//     justifyContent: "center",
//     // paddingHorizontal: "3%",
//     // height: 30,
//     alignItems: "center",
//     flex: 1,
//     // flexDirection: "column",
//     // justifyContent: "flex-start",
//     marginHorizontal: "5%",
//     marginTop: "5%",
//     padding: "5%",
//     paddingHorizontal: "5%",
//     borderRadius: 25,
//     backgroundColor: "#202020",
//   },
// });

// export default Devices;
