import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import NotificationComponent from "../homeScreen/NotificationComponent";
import { useDispatch, useSelector } from "react-redux";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";

import {
	apiService,
	ManageDeviceIcon,
	SettingsIcon,
	useTheme,
	getUserInfo,
	setProfileInfo,
} from "@packages/shared";
import UnlinkedSVG from "../../assets/Svg/unlinked_svg";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import PushNotification from "react-native-push-notification";

export default function Header() {
	const [userDetails, setUserDetails] = useState();
	const dispatch = useDispatch();
	useEffect(() => {
		const fetchUserDetails = async () => {
			const result = await getUserInfo();
			dispatch(setProfileInfo(result));
			setUserDetails(result);
		};
		fetchUserDetails();
	}, []);
	const { theme } = useTheme();
	const navigation = useNavigation();
	const [notificationCount, setNotificationCount] = useState(0);
	const [unlinkedCount, setUnlinkedCount] = useState(0);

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
		<View style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<View>
				<Text style={[styles.name, { color: theme.colors.text }]}>
					{userDetails?.username || "Alex"}
				</Text>

				<Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
					Welcome to your Home
				</Text>
			</View>

			<View style={styles.actions}>
				{/* Notification */}
				<View style={[styles.iconWrapper, { backgroundColor: theme.colors.primarybg }]}>
					<NotificationComponent number={3} />
				</View>

				{/* Manage Device */}
				{/* <View style={[styles.iconWrapper, { backgroundColor: theme.colors.primarybg }]}> */}
				{/* <ManageDeviceIcon /> */}
				<TouchableOpacity onPress={() => navigation.navigate("UnlinkedDevice")}>
					<UnlinkedSVG count={unlinkedCount} />
				</TouchableOpacity>
				{/* </View> */}

				{/* Settings */}
				<View style={[styles.iconWrapper, { backgroundColor: theme.colors.primarybg }]}>
					<SettingsIcon />
				</View>
			</View>
		</View>
	);
}
const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: hpFromPx(16),
	},

	name: {
		fontSize: rfFromPx(28),
		fontWeight: "700",
		letterSpacing: -0.3,
	},

	sub: {
		fontSize: 11,
		marginTop: 1,
	},

	actions: {
		flexDirection: "row",
		gap: wpFromPx(10),
		alignItems: "center",
	},

	iconWrapper: {
		width: 40,
		height: 40,
		borderRadius: 20,
		justifyContent: "center",
		alignItems: "center",
	},
});
