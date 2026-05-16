import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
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
	getNotificationCountAPI,
	APP_CONFIG,
	elementProps,
	capitalizeFirstLetter,
	CommonText,
} from "@packages/shared";
import UnlinkedSVG from "../../assets/Svg/unlinked_svg";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import PushNotification from "react-native-push-notification";
import { isTablet } from "react-native-device-info";

export default function Header() {
	const [userDetails, setUserDetails] = useState();
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const navigation = useNavigation();
	const [notificationCount, setNotificationCount] = useState(0);
	const [unlinkedCount, setUnlinkedCount] = useState(0);
	const userState = useSelector((state) => state.user_state);

	useEffect(() => {
		const fetchUserDetails = async () => {
			const result = await getUserInfo();
			dispatch(setProfileInfo(result));
			setUserDetails(result);
		};
		fetchUserDetails();
	}, []);

	useFocusEffect(
		useCallback(() => {
			getnotificationCountFunc();
			unlinkedDeviceCount();
			pushNotificationController();
		}, []),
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
				getnotificationCountFunc();
			},
			foreground: true,
			popInitialNotification: true,
			requestPermissions: true,
			onAction: function (notification) {},
		});
	};

	const getnotificationCountFunc = async () => {
		const count = await getNotificationCountAPI();
		setNotificationCount(count);
	};

	const unlinkedDeviceCount = async () => {
		if (!userState?.shareScreen?.role) {
			const payload = {
				method: "get",
				url: "v3/devices/unlinked-devices/count",
				data: "",
			};
			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status <= 299) {
				setUnlinkedCount(response?.data?.data?.count || 0);
			}
		}
	};

	return (
		<View style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<View>
				<Text style={[styles.name, { color: theme.colors.text }]}>
					{capitalizeFirstLetter(userDetails?.username) || "User"}
				</Text>

				<Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
					Welcome to your {CommonText.SmartEco}
				</Text>
			</View>

			<View style={styles.actions}>
				{/* Notification */}
				<View
					style={[
						styles.iconWrapper,
						{
							backgroundColor: theme.colors.card1,
							overflow: "visible",
						},
					]}
				>
					<NotificationComponent number={notificationCount} />
				</View>

				{/* Manage Device */}
				{/* <View style={[styles.iconWrapper, { backgroundColor: theme.colors.primarybg }]}> */}
				{/* <ManageDeviceIcon /> */}
				{!userState?.shareScreen?.role && (
					<TouchableOpacity
						{...elementProps("Header_UnlinkedDevice_Button")}
						onPress={() => navigation.navigate("UnlinkedDevice")}
					>
						<View
							style={[
								styles.iconWrapper,
								{
									backgroundColor: theme.colors.card1,
									overflow: "visible",
								},
							]}
						>
							<View>
								<UnlinkedSVG count={unlinkedCount} background={theme.colors.card1} />
							</View>
						</View>
					</TouchableOpacity>
				)}
				{/* </View> */}

				{/* Settings */}
				<TouchableOpacity onPress={() => navigation.navigate("profileScreen")}>
					<View
						style={[
							styles.iconWrapper,
							{ backgroundColor: theme.colors.primarybg, borderRadius: 100 },
						]}
					>
						{userDetails?.profile_img != null ? (
							<Image
								{...elementProps("ProfileImage")}
								style={{ objectFit: "cover", height: "100%", width: "100%", borderRadius: 100 }}
								source={{
									uri:
										APP_CONFIG.BASEURL + `users/download-image?file_name=` + userDetails?.profile_img,
								}}
							/>
						) : (
							<View
								style={{
									height: "100%",
									width: "100%",
									borderRadius: 10,
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								<Text
									style={{
										textTransform: "uppercase",
										fontWeight: "400",
										fontSize: rfFromPx(isTablet ? 29 : 15),
										// backgroundColor: theme.colors.card1,
										color: theme.colors.dimGray,
									}}
								>
									{userDetails?.username
										? capitalizeFirstLetter(userDetails.username.slice(0, 1))
										: "U"}
								</Text>
							</View>
						)}
					</View>
				</TouchableOpacity>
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
		overflow: "hidden",
	},
});
