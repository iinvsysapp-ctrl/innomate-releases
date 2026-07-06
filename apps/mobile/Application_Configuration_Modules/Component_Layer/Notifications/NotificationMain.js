// import React, { useRef, useEffect, useState, useCallback } from "react";
// import { width, height, PRIMARY, SECONDARY, PRIMARY_COLOR } from "../../../config/theme";
// import { View, Animated, FlatList, SafeAreaView, TouchableOpacity, Text } from "react-native";
// import LinearGradient from "react-native-linear-gradient";
// import Globalstrings from "../../Localisation/Localisation";

// import BackIcon from "../../screenComponents/BackIcon";
// import LottieView from "lottie-react-native";
// import {
// 	saveConsole,
// 	elementProps,
// 	getNotificationsAPI,
// 	NOTIFY_TAB,
// 	sourceFlagForTab,
// 	FONT_FAMILY_SEMIBOLD,
// } from "@packages/shared";
// import {
// 	CONSOLE_MODE,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// } from "../../commonConfiguration/commonConstants";

// import { EmptyComponent, ItemComponent } from "./UIComponent/NotifyReuseComp";

// // Tabs shown on the notification page. The one that opens is decided by the
// // tapped notification's "Triggered By" value (owner → Users, device/system →
// // Devices), passed in via route.params.tab.
// const TABS = [NOTIFY_TAB.USERS, NOTIFY_TAB.DEVICES];

// const isValidTab = (tab) => TABS.includes(tab);

// const Notification = ({ route, navigation }) => {
// 	const routedTab = route?.params?.tab;
// 	const [selectedTab, setSelectedTab] = useState(
// 		isValidTab(routedTab) ? routedTab : NOTIFY_TAB.USERS,
// 	);
// 	const [from_local, setLocal] = useState([]);
// 	const [loading, setLoading] = useState(false);
// 	const fadeAnim = useRef(new Animated.Value(0)).current;

// 	// If the screen is already mounted and the user taps another notification,
// 	// honour the newly routed tab.
// 	useEffect(() => {
// 		if (isValidTab(routedTab)) setSelectedTab(routedTab);
// 	}, [routedTab]);

// 	const fetchdata = useCallback(async (tab) => {
// 		setLoading(true);
// 		try {
// 			const result = await getNotificationsAPI(sourceFlagForTab(tab), 1);
// 			const items = result?.notifications ?? [];
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[11] + "8",
// 				`Data: Notification page fetch (${tab}) ${JSON.stringify(items)}`,
// 			);
// 			setLocal(items);
// 			if (items.length === 0) fadeIn();
// 		} finally {
// 			setLoading(false);
// 		}
// 	}, []);

// 	useEffect(() => {
// 		fetchdata(selectedTab);
// 	}, [selectedTab, fetchdata]);

// 	const fadeIn = () => {
// 		fadeAnim.setValue(0);
// 		Animated.timing(fadeAnim, {
// 			toValue: 1,
// 			duration: 4000,
// 			useNativeDriver: true,
// 		}).start();
// 	};

// 	const onTabPress = (tab) => {
// 		if (tab === selectedTab) return;
// 		setLocal([]);
// 		setSelectedTab(tab);
// 	};

// 	return (
// 		<SafeAreaView {...elementProps("NotificationMain_Container")}>
// 			<LinearGradient
// 				start={{ x: 0, y: 0 }}
// 				end={{ x: 1, y: 1 }}
// 				colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
// 				style={{ width, height }}
// 			>
// 				<View style={{ padding: 10, paddingBottom: 15 }}>
// 					<BackIcon title={Globalstrings.notifications} onPress={() => navigation.goBack()} />
// 				</View>

// 				{/* Tabs — Users / Devices */}
// 				<View
// 					style={{
// 						flexDirection: "row",
// 						marginHorizontal: 10,
// 						marginBottom: 8,
// 						borderBottomWidth: 0.5,
// 						borderBottomColor: PRIMARY,
// 					}}
// 				>
// 					{TABS.map((tab) => {
// 						const isActive = selectedTab === tab;
// 						return (
// 							<TouchableOpacity
// 								{...elementProps(`NotificationMain_Tab_${tab}`)}
// 								key={tab}
// 								onPress={() => onTabPress(tab)}
// 								style={{
// 									flex: 1,
// 									paddingVertical: 12,
// 									alignItems: "center",
// 									borderBottomWidth: 2,
// 									borderBottomColor: isActive ? PRIMARY : "transparent",
// 								}}
// 							>
// 								<Text
// 									style={{
// 										fontFamily: FONT_FAMILY_SEMIBOLD,
// 										fontSize: 14,
// 										color: isActive ? PRIMARY : SECONDARY,
// 									}}
// 								>
// 									{tab}
// 								</Text>
// 							</TouchableOpacity>
// 						);
// 					})}
// 				</View>

// 				{loading && (
// 					<View
// 						style={{
// 							position: "absolute",
// 							justifyContent: "center",
// 							alignItems: "center",
// 							alignSelf: "center",
// 							zIndex: 4,
// 						}}
// 					>
// 						<LottieView
// 							style={{ width: 500, height: 500 }}
// 							source={require("lottieAssets/sync.json")}
// 							autoPlay
// 							resizeMode="contain"
// 						/>
// 					</View>
// 				)}

// 				<FlatList
// 					data={from_local}
// 					extraData={selectedTab}
// 					ListEmptyComponent={() =>
// 						!loading ? (
// 							<EmptyComponent
// 								fadeAnim={fadeAnim}
// 								animationSource={require("lottieAssets/notification.json")}
// 								noDataText={Globalstrings.noNotificationsFound}
// 								PRIMARY={PRIMARY}
// 								SECONDARY={SECONDARY}
// 							/>
// 						) : null
// 					}
// 					showsVerticalScrollIndicator={false}
// 					showsHorizontalScrollIndicator={false}
// 					contentContainerStyle={{ paddingBottom: 30 }}
// 					keyExtractor={(item, index) => String(item.id ?? item.index ?? index)}
// 					scrollIndicatorInsets={true}
// 					renderItem={({ item, index }) => (
// 						<ItemComponent
// 							title={item.content ?? Globalstrings[item.title] ?? item.title}
// 							time={item.created_at ?? item.time}
// 							name={item.path ? item.path.replace(/\\/g, "/") : item.name}
// 							index={item.id ?? item.index ?? index}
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
