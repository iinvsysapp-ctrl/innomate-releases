import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Default_Avatar from "../assets/Svg/default_Avatar";
import {
	APP_CONFIG,
	getSharedByMeCount,
	getSharedToMe,
	getUserInfo,
	setProfileInfo,
	useTheme,
} from "@packages/shared";
import {
	FONT_FAMILY_BOLD,
	PRIMARY_COLOR,
} from "../Application_Configuration_Modules/common_constants";
import { useResponsive } from "../config/responsiveConvert";
import { elementProps } from "../helper/elementid";

const UsersCards = ({ userShared, navigation }) => {
	const { theme } = useTheme();
	const [count, setCount] = useState(userShared?.length || 0);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const [User, setUsers] = useState([]);

	useEffect(() => {
		const fetchSharedCount = async () => {
			const count = await getSharedByMeCount();
			console.error("Shared by me count:", count);
			setUsers(count);
			setCount(count.length);
		};

		fetchSharedCount();
	}, []);

	const styles = StyleSheet.create({
		container: {
			width: "100%",
			height: hpFromPx(isTablet ? 167 : 133),
			borderRadius: wpFromPx(30),
			paddingHorizontal: wpFromPx(isTablet ? 30 : 20),
			paddingBottom: hpFromPx(20),
			justifyContent: "flex-end",
			gap: isTablet ? 0 : 15,
			shadowBox: {
				shadowColor: "#000",
				shadowOffset: {
					width: 0,
					height: 0,
				},
				shadowOpacity: 0.06,
				shadowRadius: 12,

				elevation: 6,
			},
		},
		title: {
			fontSize: rfFromPx(isTablet ? 34 : 20),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
		},

		avatarContainer: {
			width: "100%",
			flexDirection: "row",
			alignItems: "flex-end",
			gap: 10,
			paddingTop: hpFromPx(isTablet ? 10 : 5),
		},
		avatarOuter: {
			flexDirection: "row",
			alignItems: "center",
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
			color: theme.colors.green,
		},
		numberText: {
			fontSize: rfFromPx(isTablet ? 22 : 16),
			marginLeft: 5,
			marginTop: 10,
			color: "#797979",
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
		},
	});

	return (
		<TouchableOpacity
			{...elementProps("UsersCard")}
			onPress={() => navigation.navigate("userControl")}
			style={[styles.container, { backgroundColor: theme.colors.card1 }]}
		>
			<View
				style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
			>
				<Text {...elementProps("UsersCardTitle")} style={[styles.title]}>
					Users
				</Text>
				<Text
					style={{
						fontFamily: FONT_FAMILY_BOLD,
						fontSize: rfFromPx(14),
						color: theme.colors.primaryBrand,
					}}
				>
					Tap to manage
				</Text>
			</View>
			<View {...elementProps("UsersAvatarContainer")} style={styles.avatarContainer}>
				<View {...elementProps("UsersAvatarOuter")} style={[styles.avatarOuter]}>
					{count > 0 ? (
						User.slice(0, 3).map((data, index) => {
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
											zIndex: count - index,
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
					<Text {...elementProps("UsersCountNumber")} style={[styles.number]}>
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
