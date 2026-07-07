import { Image, StyleSheet, Text, View } from "react-native";
import React from "react";
import RightArrowSVG from "../Application_Configuration_Modules/commonAssets/svg/right_arrow_svg";
import { useSelector } from "react-redux";
import { AVATARS_BG, FONT_FAMILY_REGULAR } from "../config/theme";
import { getColorFromUserId, toPascalCase } from "../UserControl_Management/helper";
import Tick from "../assets/Svg/Tick";
import { APP_CONFIG, getSubtitle, elementProps } from "@packages/shared";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { useResponsive } from "../config/responsiveConvert";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const SharedListComponent = ({ name, type, image, user_id, isSelected, style, userData }) => {
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	console.error("Image URL:", type.length, type);

	var imageUrl;
	if (image != null) {
		imageUrl = APP_CONFIG.BASEURL + `users/download-image?file_name=` + image;
	}

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			flexDirection: "row",
			height: hpFromPx(isTablet ? 77 : 77),
			paddingLeft: wpFromPx(10),
			alignItems: "center",
			// backgroundColor: "red",
			// padding: 8,
			marginBottom: hpFromPx(5),
			// borderRadius: 2,
		},
		image: {
			width: wpFromPx(60),
			height: hpFromPx(60),
			borderRadius: BORDER_RADIUS.sm,
			backgroundColor: "#D9D9D9",
			alignItems: "center",
			justifyContent: "center",
		},
		name: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "500",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		content: {
			// height: "100%",
			// justifyContent: "space-around",
			paddingLeft: wpFromPx(isTablet ? 26 : 14),
			flex: 1,
			gap: hpFromPx(5),
			// padding: 10,
		},
		icon: {
			width: "10%",
			height: "100%",
			alignItems: "center",
			justifyContent: "center",
		},
	});

	return (
		<View
			{...elementProps("SharedListComponent_Container")}
			style={[styles.container, { backgroundColor: THEME.profileBoxColor }, style]}
		>
			<View style={[styles.image, { backgroundColor: "#D9D9D9" }]}>
				{imageUrl != null ? (
					<Image
						style={{
							height: "100%",
							width: "100%",
							borderRadius: 10,
							resizeMode: "cover",
						}}
						source={{ uri: imageUrl }}
					/>
				) : (
					<Text
						style={{
							textTransform: "uppercase",
							// color: "black",
							fontFamily: FONT_FAMILY_BOLD,
							fontSize: rfFromPx(isTablet ? 29 : 20),
						}}
					>
						{name.charAt(0)}
					</Text>
				)}
			</View>
			<View style={styles.content}>
				<Text style={[styles.name, { color: THEME.text }]}>{toPascalCase(name)}</Text>
				<View style={{ flexDirection: "row", flexWrap: "wrap" }}>
					{userData?.sharedBy ? (
						<Text
							style={{
								color: THEME.themeAutoIconUnSelectedColor,
								fontSize: rfFromPx(isTablet ? 16 : 12),
							}}
						>
							{userData?.pathCount > 0
								? `${userData?.pathCount} Location${userData?.pathCount > 1 ? "s" : ""}  `
								: userData?.deviceCount > 0
								? `${userData?.deviceCount} Device${userData?.deviceCount > 1 ? "s" : ""}  `
								: "No rooms  "}
						</Text>
					) : (
						<Text
							style={{
								color: THEME.themeAutoIconUnSelectedColor,
								fontSize: rfFromPx(isTablet ? 16 : 12),
							}}
						>
							{type?.length > 0
								? `${type?.length} location${type?.length > 1 ? "s" : ""}  `
								: "No rooms"}
						</Text>
					)}

					{type?.length > 3 && (
						<Text style={{ color: THEME.themeAutoIconUnSelectedColor }}>...</Text>
					)}
				</View>
			</View>
			<View style={styles.icon}>
				{isSelected ? <Tick /> : <RightArrowSVG color={THEME.themeAutoIconSelectedColor} />}
			</View>
		</View>
	);
};

export default SharedListComponent;
