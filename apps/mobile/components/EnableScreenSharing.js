import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import RightArrowSVG from "../Application_Configuration_Modules/commonAssets/svg/right_arrow_svg";
import { APP_CONFIG, getSharedToMe, IMAGES, useTheme, elementProps } from "@packages/shared";
import {
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
} from "../Application_Configuration_Modules/common_constants";
import { useResponsive } from "../config/responsiveConvert";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
Dimensions.get("window");
const EnableScreenSharing = ({ usersShared }) => {
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const isSharedScreen = shareScreenInfo.isSharedScreen;
	const { theme } = useTheme();
	const navigate = useNavigation();
	const image = isSharedScreen
		? shareScreenInfo?.sharedBy?.profile_img
		: profileInfo?.profile_img;
	const name = isSharedScreen ? shareScreenInfo?.sharedBy?.username : profileInfo?.name;
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	var imageUrl = image ? APP_CONFIG.BASEURL + `users/download-image?file_name=` + image : null;
	const [data, setData] = useState([]);

	useEffect(() => {
		const fetchSharedToMe = async () => {
			const result = await getSharedToMe();
			console.error("Shared To Me Result:", result);
			setData(result ?? []);
		};
		fetchSharedToMe();
	}, []);

	const styles = StyleSheet.create({
		container: {
			width: "100%",
			height: hpFromPx(77),
			flexDirection: "row",
			alignItems: "center",
			borderRadius: BORDER_RADIUS.sm,
			paddingVertical: hpFromPx(10),
			paddingLeft: wpFromPx(10),
			paddingRight: wpFromPx(20),
			marginTop: hpFromPx(isTablet ? 31 : 20),
		},
		image: {
			aspectRatio: 1,
			height: "100%",
			alignItems: "center",
			justifyContent: "center",
			borderRadius: BORDER_RADIUS.sm,
		},
		content: {
			paddingLeft: wpFromPx(isTablet ? 26 : 14),
			flex: 1,
			height: "100%",
			justifyContent: "center",
		},
		title: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "600",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		subtitle: {
			fontSize: rfFromPx(isTablet ? 16 : 12),
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
			paddingTop: hpFromPx(4),
		},
	});

	return (
		<>
			<View>
				<Text
					{...elementProps("EnableScreenSharing_Title")}
					style={[
						{
							fontSize: rfFromPx(isTablet ? 22 : 18),
							fontWeight: "600",
							fontFamily: FONT_FAMILY_BOLD,
							color: theme.colors.text,
							marginTop: hpFromPx(isTablet ? 20 : 15),
						},
					]}
				>
					Shared Hierarchy
				</Text>
			</View>
			<TouchableOpacity
				{...elementProps("EnableScreenSharingCard")}
				style={[styles.container, { backgroundColor: theme.colors.card1 }]}
				onPress={() => {
					navigate.navigate("SharedScreen", {
						sharedData: shareScreenInfo?.sharedBy?.username,
						isSharedScreen: isSharedScreen,
					});
				}}
			>
				<View
					{...elementProps("ProfileImageContainer")}
					style={[styles.image, { backgroundColor: "#D9D9D9" }]}
				>
					{imageUrl != null ? (
						<Image
							{...elementProps("ProfileImage")}
							style={{
								objectFit: "cover",
								height: "100%",
								width: "100%",
								borderRadius: BORDER_RADIUS.sm,
							}}
							source={{ uri: imageUrl }}
						/>
					) : (
						<View
							style={{
								height: "100%",
								width: "100%",
								borderRadius: BORDER_RADIUS.sm,
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<Text
								style={{
									textTransform: "uppercase",
									fontWeight: "bold",
									fontSize: rfFromPx(isTablet ? 29 : 20),
									color: theme.colors.textPrimary,
								}}
							>
								{name ? name.slice(0, 1) : ""}
							</Text>
						</View>
						// <Text
						// 	{...elementProps("ProfileInitial")}
						// 	style={{
						// 		textTransform: "uppercase",
						// 		fontFamily: FONT_FAMILY_BOLD,
						// 		color: "black",
						// 		fontSize: rfFromPx(isTablet ? 26 : 22),
						// 	}}
						// >
						// 	{name ? name[0] : ""}
						// </Text>
					)}
				</View>

				<View {...elementProps("HierarchyTextContainer")} style={styles.content}>
					<Text
						{...elementProps("HierarchyListTitle")}
						style={[styles.title, { color: theme.colors.textPrimary }]}
					>
						{data?.length > 0
							? isSharedScreen
								? `${name}'s Hierarchy List`
								: "My Hierarchy List"
							: "No rooms shared yet"}
					</Text>
					<Text
						{...elementProps("HierarchyListSubtitle")}
						style={[styles.subtitle, { color: theme.colors.textSecondary }]}
					>
						{isSharedScreen
							? "Devices shared by the user to this account"
							: data?.length > 0
							? "For my space"
							: "No one shared rooms with this account"}
					</Text>
				</View>

				<RightArrowSVG {...elementProps("RightArrowIcon")} />
			</TouchableOpacity>
		</>
	);
};

export default EnableScreenSharing;
