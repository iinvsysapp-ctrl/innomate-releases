// import React, { useState } from "react";
// import { View, Text, StyleSheet, Pressable, SafeAreaView } from "react-native";
// import ToggleSwitch from "toggle-switch-react-native";
// import { AuthContext } from "../../Store/context";
// import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
// import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
// import { PRIMARY } from "../../config/theme";
// import { useSelector } from "react-redux";
// import { elementProps } from "@packages/shared";

// const TouchableCheckBox = (props) => {
// 	const [toggle, setToggle] = useState(props.value);
// 	const [deviceIndex, setDeviceIndex] = useState(props.deviceIndex);
// 	const { loginState, signOut, setOnOFFStatus } = React.useContext(AuthContext);
// 	const { associative_devices } = loginState;
// 	const [allDevices, setAllDevices] = useState(associative_devices);

// 	const connection = useSelector(
// 		(state) =>
// 			state.deviceStatus_state.connection[allDevices[deviceIndex]?.serial_no].connection,
// 	);

// 	const onChangeFunc = async (selectedValue) => {
// 		// var connectivity = connection[allDevices[deviceIndex]?.serial_no].connection;
// 		if (["true", true].includes(allDevices[props.deviceIndex].is_admin)) {
// 			if (connection == true) {
// 				// if(getAuthStatus(allDevices[props.deviceIndex].device_Id)){

// 				setToggle(selectedValue);
// 				props.dataUpdate(selectedValue, props.viewId, props.elementId);
// 				// }else{
// 				//   toastShow("Verification not done, Please try again later")
// 				// }
// 			} else {
// 				toastShow(Globalstrings.ConnectWithDeviceAndUpdateDataAgain);
// 			}
// 		} else {
// 			toastShow(Globalstrings.AdminUerOnlyCanChangeDeviceConfigurations);
// 		}
// 	};

// 	return (
// 		<SafeAreaView
//           {...elementProps("touchableCheckBox_Container")}>
// 			<View>
// 				<Pressable
// 					{...elementProps("TouchableCheckBox_Button")}
// 					style={{
// 						borderBottomWidth: 0,
// 						borderBottomColor: "rgba(255,255,255,0.2)",
// 						paddingVertical: 20,
// 						color: "grey",
// 						flexDirection: "row",
// 						// backgroundColor: "orange",
// 					}}
// 					// onPress={() => onChangeFunc()}
// 					activeOpacity={0.1}
// 					android_ripple={{ color: "#101010", borderless: false }}
// 				>
// 					<Text
// 						style={{
// 							fontFamily: "ApercuPro-Medium",
// 							fontSize: 15,
// 							color: "white",
// 							marginLeft: 15,
// 							marginVertical: 5,
// 							width: "70%",
// 						}}
// 					>
// 						{Globalstrings[props.title]}
// 					</Text>
// 					<View style={styles.child}>
// 						<ToggleSwitch
// 							onColor={PRIMARY}
// 							offColor="#000"
// 							size="medium"
// 							circleColor="#282828"
// 							thumbOnStyle={{ backgroundColor: "#000" }}
// 							thumbOffStyle={{ backgroundColor: PRIMARY }}
// 							isOn={props.value}
// 							onToggle={(e) => {
// 								onChangeFunc(e);
// 							}}
// 						/>
// 					</View>
// 				</Pressable>
// 			</View>
// 		</SafeAreaView>
// 	);
// };

// const styles = StyleSheet.create({
// 	profile: {
// 		paddingRight: 0,
// 		// paddingVertical:15,
// 		// margin:0,
// 		borderRadius: 25,
// 		flexDirection: "row",
// 		justifyContent: "flex-start",
// 		flex: 1,
// 	},
// 	child: {
// 		flexDirection: "row-reverse",
// 		alignItems: "flex-end",
// 		flex: 1,
// 		left: 20,
// 		marginHorizontal: 30,
// 	},
// });

// export default TouchableCheckBox;
