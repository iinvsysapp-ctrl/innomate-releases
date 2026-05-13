import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import React from "react";
import Notification_with_badge from "../../assets/Svg/Notification";
import Notification_withOut_badge from "../../assets/Svg/Notification_without_badge";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useResponsive } from "../../config/responsiveConvert";
import {
	NotificationIcon, useTheme,
	elementProps
} from "@packages/shared";

const NotificationComponent = ({ number }) => {
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx } = useResponsive();
	const { theme } = useTheme();

	const handleNotification = () => {
		navigation.navigate("Notification");
	};

	const styles = StyleSheet.create({
		container: {
			justifyContent: "center",
			width: "100%",
			height: "100%",
			borderTopLeftRadius: 10,
			borderBottomLeftRadius: 10,
			borderTopRightRadius: 0,
			borderBottomRightRadius: 0,
			paddingLeft: wpFromPx(isTablet ? 37 : 26),
		},
	});

	return (
		<TouchableOpacity
			{...elementProps("Notification_button")}
			onPress={() => handleNotification()}
			// style={[styles.container, { backgroundColor: THEME.profileBoxColor }]}
			 style={{ alignItems: "center", justifyContent: "center", overflow: "visible", }}
		>
			<NotificationIcon background={theme.colors.card1} count={number} />
		</TouchableOpacity>
	);
};

export default NotificationComponent;
