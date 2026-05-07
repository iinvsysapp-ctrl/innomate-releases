import React, { useCallback, useState } from "react";
import { SafeAreaView, View, Dimensions, Text, TouchableOpacity } from "react-native";

import NotificationComponent from "./homeScreen/NotificationComponent";
import NameComponent from "./homeScreen/NameComponent";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useResponsive } from "../config/responsiveConvert";
import { useSelector } from "react-redux";
import PushNotification from "react-native-push-notification";
import UnlinkedSVG from "../assets/Svg/unlinked_svg";
import { apiService, elementProps } from "@packages/shared";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const HeaderComponent = () => {
	const navigation = useNavigation();
	const [notificationCount, setNotificationCount] = useState(0);
	const [unlinkedCount, setUnlinkedCount] = useState(0);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx } = useResponsive();

	useFocusEffect(
		useCallback(() => {
			notificationCountFunc();
			unlinkedDeviceCount();
			pushNotificationController();
		}, [])
	);

	const createChannel = () => {
		PushNotification.createChannel({
			channelId: "default-channel", // Unique ID
			channelName: "Default Channel",
			channelDescription: "A default channel",
			importance: 4,
			vibrate: true,
		});
	};

	const pushNotificationController = () => {
		createChannel();
		PushNotification.checkPermissions((permissions) => {});
		PushNotification.configure({
			onNotification: function (notification) {
				notificationCountFunc();
			},
			foreground: true,
			popInitialNotification: true,
			requestPermissions: true,
			onAction: function (notification) {},
		});
	};

	const notificationCountFunc = async () => {
		const payload = {
			method: "get",
			url: "users/notifications-count",
			data: "",
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			setNotificationCount(response?.data?.total_unread_notification_count || 0);
		}
	};

	const unlinkedDeviceCount = async () => {
		const payload = {
			method: "get",
			url: "v3/devices/unlinked-devices/count",
			data: "",
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			setUnlinkedCount(response?.data?.data?.count || 0);
		}
	};

	return (
		<View
          {...elementProps("HeaderComponent_Container")}
			style={{
				paddingLeft: isTablet ? wpFromPx(20) : wpFromPx(20),
				width: screenWidth,
				// height: screenHeight * 0.1,
				flexDirection: "row",
				// alignItems: "center",
				// backgroundColor: "red",
				justifyContent: "space-between",
				paddingTop: hpFromPx(isTablet ? 45 : 15),
				paddingBottom: hpFromPx(isTablet ? 35 : 20),
			}}
		>
			<View style={{ width: "65%" }}>
				<NameComponent />
			</View>
			<TouchableOpacity {...elementProps("HeaderComponent_UnlinkedDevice_Button")} onPress={() => navigation.navigate("UnlinkedDevice")}>
				<UnlinkedSVG count={unlinkedCount} />
			</TouchableOpacity>
			<View
				style={{
					width: wpFromPx(isTablet ? 127 : 79),
					height: hpFromPx(isTablet ? 70 : 50),
				}}
			>
				<NotificationComponent number={notificationCount} />
			</View>
		</View>
	);
};

export default HeaderComponent;
