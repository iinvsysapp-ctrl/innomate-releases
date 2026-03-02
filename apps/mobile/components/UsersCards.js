import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Default_Avatar from "../assets/Svg/default_Avatar";
import { AVATARS_BG, FONT_FAMILY_REGULAR } from "../config/theme";
import { getColorFromUserId } from "../UserControl_Management/helper";
import { APP_CONFIG } from "@packages/shared";
import {
	FONT_FAMILY_BOLD,
	PRIMARY_COLOR,
} from "../Application_Configuration_Modules/common_constants";
import { useResponsive } from "../config/responsiveConvert";
import { elementProps } from "../helper/elementid";

const UsersCards = ({ userShared, navigation }) => {
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const [count, setCount] = useState(userShared?.length || 0);
	const [data, setData] = useState(userShared || []);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	useEffect(() => {
		setCount(userShared?.length || 0);
		setData(userShared);
	}, [userShared]);

	const styles = StyleSheet.create({
		container: {
			width: "100%",
			height: hpFromPx(isTablet ? 167 : 133),
			borderRadius: 10,
			borderColor: PRIMARY_COLOR,
			borderWidth: 0.5,
			paddingHorizontal: wpFromPx(isTablet ? 30 : 20),
			paddingBottom: hpFromPx(20),
			// paddingVertical: "3%",
			justifyContent: "flex-end",
			gap: isTablet ? 0 : 15,
		},
		title: {
			fontSize: rfFromPx(isTablet ? 40 : 28),
			fontFamily: FONT_FAMILY_BOLD,
			// paddingTop: hpFromPx(isTablet ? 30 : 15),
		},

		avatarContainer: {
			width: "100%",
			// height: "40%",
			flexDirection: "row",
			// justifyContent: "space-between",
			alignItems: "flex-end",
			gap: 10,
			paddingTop: hpFromPx(isTablet ? 10 : 5),
		},
		avatarOuter: {
			flexDirection: "row",
			alignItems: "center",
			// justifyContent: "flex-start", // optional
		},
		avatar: {
			width: hpFromPx(isTablet ? 51 : 36),
			height: hpFromPx(isTablet ? 51 : 36),
			borderRadius: hpFromPx(isTablet ? 51 : 36) / 2,
			overflow: "hidden",
			borderWidth: 0.5,
		},

		count: {
			flexDirection: "row",
			alignItems: "center",
		},
		number: {
			fontSize: rfFromPx(isTablet ? 40 : 28),
			fontFamily: FONT_FAMILY_BOLD,
			color: "black",
		},
		numberText: {
			fontSize: rfFromPx(isTablet ? 22 : 16),
			marginLeft: 5,
			marginTop: 10,
			color: "#797979",
			fontFamily: FONT_FAMILY_BOLD,
		},
	});

	return (
		<TouchableOpacity
			{...elementProps("UsersCard")}
			onPress={() => navigation.navigate("userControl")}
			style={[styles.container, { backgroundColor: THEME.profileBoxColor }]}
		>
			<View
				style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
			>
				<Text
					{...elementProps("UsersCardTitle")}
					style={[styles.title, { color: THEME.themeAutoIconSelectedColor }]}
				>
					Users
				</Text>
				<Text
					style={{ fontFamily: FONT_FAMILY_BOLD, fontSize: rfFromPx(16), color: PRIMARY_COLOR }}
				>
					Tap to manage
				</Text>
			</View>
			<View {...elementProps("UsersAvatarContainer")} style={styles.avatarContainer}>
				<View {...elementProps("UsersAvatarOuter")} style={[styles.avatarOuter]}>
					{count > 0 ? (
						data.slice(0, 3).map((data, index) => {
							return data.profile_img ? (
								<Image
									{...elementProps(`UserAvatarImage_${index}`)}
									key={index}
									source={{
										uri: APP_CONFIG.BASEURL + `users/download-image?file_name=` + data.profile_img,
									}}
									style={[
										styles.avatar,
										{
											marginLeft: index === 0 ? 0 : -15,
											zIndex: count - index, // later avatars on top
										},
									]}
								/>
							) : (
								<View
									{...elementProps(`UserAvatarFallback_${index}`)}
									key={index}
									style={[
										styles.avatar,
										{
											borderColor: "#323232",
											backgroundColor: "#D9D9D9",
											alignItems: "center",
											justifyContent: "center",
											marginLeft: index === 0 ? 0 : wpFromPx(isTablet ? -15 : -12),
											zIndex: count - index,
										},
									]}
								>
									<Text
										{...elementProps(`UserAvatarInitial_${index}`)}
										style={{
											fontSize: rfFromPx(isTablet ? 18 : 16),
											fontFamily: FONT_FAMILY_BOLD,
											color: "#323232",
										}}
									>
										{data.username ? data.username[0].toUpperCase() : ""}
									</Text>
								</View>
							);
						})
					) : (
						<Default_Avatar {...elementProps("UsersDefaultAvatar")} />
					)}
				</View>

				<View {...elementProps("UsersCountContainer")} style={styles.count}>
					<Text
						{...elementProps("UsersCountNumber")}
						style={[styles.number, { color: THEME.themeAutoIconSelectedColor }]}
					>
						{count}
					</Text>
					<Text {...elementProps("UsersCountLabel")} style={[styles.numberText]}>
						{count > 1 ? "users" : "user"}
					</Text>
				</View>
			</View>
		</TouchableOpacity>
	);
};

export default UsersCards;
