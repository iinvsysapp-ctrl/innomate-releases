// import React, { useRef, useEffect, useState } from "react";
// import { width, height, PRIMARY, SECONDARY, PRIMARY_COLOR } from "../../../config/theme";
// import { View, Animated, FlatList, SafeAreaView } from "react-native";
// import LinearGradient from "react-native-linear-gradient";
// import Globalstrings from "../../Localisation/Localisation";

// import BackIcon from "../../screenComponents/BackIcon";
// import EventEmitter from "react-native-eventemitter";
// import LottieView from "lottie-react-native";
// import {
// 	getAsyncStorage,
// 	setAsyncStorage,
// } from "../../commonFunctions/common_appStateHandler";
// import { saveConsole, elementProps } from "@packages/shared";
// import {
// 	CONSOLE_MODE,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// } from "../../commonConfiguration/commonConstants";

// import { EmptyComponent, ItemComponent } from "./UIComponent/NotifyReuseComp";

// const Notification = ({ props, navigation }) => {
// 	const [from_local, setLocal] = useState([]);
// 	const [loading, setLoading] = useState(false);
// 	const fadeAnim = useRef(new Animated.Value(0)).current;

// 	useEffect(() => {
// 		fetchdata();
// 		EventEmitter.on("Trigger", trigger);
// 		return () => {
// 			EventEmitter.off("Trigger", trigger);
// 		};
// 	}, []);

// 	const trigger = async (data) => {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[11] + "1",
// 			`Data: EventEmitter trigger function called`,
// 		);
// 		var is_read = await getAsyncStorage("is_unread", MODULE_NUMBER[11] + "4");
// 		is_read = is_read ? is_read : { notification: false, maintenance: false };
// 		if (is_read.notification == true) {
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[11] + "2",
// 				`Data: EventEmitter trigger func called inside if ${is_read}`,
// 			);
// 			fetchdata();
// 		}
// 	};

// 	async function fetchdata() {
// 		var localtemp = await getAsyncStorage("Notifications", MODULE_NUMBER[11] + "5");
// 		var temp = localtemp ? localtemp : [];

// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[11] + "8",
// 			`Data: Notification page fetch data ${JSON.stringify(temp)}`,
// 		);
// 		temp = temp.reverse();

// 		setLocal(temp);
// 		var is_read = await getAsyncStorage("is_unread", MODULE_NUMBER[11] + "6");
// 		is_read = is_read ? is_read : { notification: false, maintenance: false };
// 		is_read.notification = false;
// 		await setAsyncStorage(
// 			["is_unread"],
// 			[is_read],
// 			"fetchData Notification.js",
// 			MODULE_NUMBER[11] + "7",
// 		);
// 		EventEmitter.emit("Trigger", { notification: false });
// 		if (from_local.length == 0 || from_local == null) {
// 			fadeIn();
// 		}
// 	}

// 	const fadeIn = () => {
// 		Animated.timing(fadeAnim, {
// 			toValue: 1,
// 			duration: 4000,
// 			useNativeDriver: true,
// 		}).start();
// 	};

// 	return (
// 		<SafeAreaView
//           {...elementProps("NotificationMain_Container")}>
// 			<LinearGradient
// 				start={{ x: 0, y: 0 }}
// 				end={{ x: 1, y: 1 }}
// 				colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
// 				style={{ width, height }}
// 			>
// 				<View style={{ padding: 10, paddingBottom: 15 }}>
// 					<BackIcon title={Globalstrings.notifications} onPress={() => navigation.goBack()} />
// 				</View>
// 				{loading && (
// 					<>
// 						<View
// 							style={{
// 								position: "absolute",
// 								justifyContent: "center",
// 								alignItems: "center",
// 								alignSelf: "center",
// 								zIndex: 4,
// 							}}
// 						>
// 							<LottieView
// 								style={{ width: 500, height: 500 }}
// 								source={require("../../commonAssets/lottie/sync.json")}
// 								autoPlay
// 								resizeMode="contain"
// 							/>
// 						</View>
// 					</>
// 				)}
// 				<FlatList
// 					data={from_local}
// 					ListEmptyComponent={() => (
// 						<EmptyComponent
// 							fadeAnim={fadeAnim}
// 							animationSource={require("../../commonAssets/lottie/notification.json")}
// 							noDataText={Globalstrings.noNotificationsFound}
// 							PRIMARY={PRIMARY}
// 							SECONDARY={SECONDARY}
// 						/>
// 					)}
// 					showsVerticalScrollIndicator={false}
// 					showsHorizontalScrollIndicator={false}
// 					contentContainerStyle={{ paddingBottom: 30 }}
// 					keyExtractor={(item) => item.index}
// 					scrollIndicatorInsets={true}
// 					renderItem={({ item }) => (
// 						<ItemComponent
// 							title={Globalstrings[item.title]}
// 							time={item.time}
// 							name={item.name}
// 							index={item.index}
// 							PRIMARY={PRIMARY}
// 							SECONDARY={SECONDARY}
// 							saveConsole={saveConsole}
// 							LOG_TYPE={LOG_TYPE}
// 							CONSOLE_MODE={CONSOLE_MODE}
// 							MODULE_NUMBER={MODULE_NUMBER}
// 						/>
// 					)}
// 				/>
// 			</LinearGradient>
// 		</SafeAreaView>
// 	);
// };
// export default Notification;
