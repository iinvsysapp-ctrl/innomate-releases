import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_REGULAR, width } from "../config/theme";
import { useSelector } from "react-redux";
import ApartmentIconSVG from "../assets/Svg/apartment_icon_svg";
import { APP_CONFIG } from "@packages/shared";
import LinearGradient from "react-native-linear-gradient";
import { rfFromPx, useResponsive } from "../config/responsiveConvert";
import { elementProps } from "../helper/elementid";
import { getUser } from "../Application_Configuration_Modules/pojoFile/common_pojo";
import { useEffect, useState } from "react";
import HomeIconSVG from "../assets/Svg/home_icon_svg";
import ApartmentSvg from "../assets/Svg/ApartmentSvg";

const FloorCardComponent = ({
	name,
	subtitle,
	onPress,
	index,
	height,
	icon_height,
	icon_width,
	top_space,
	image,
	levelLength,
}) => {
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx } = useResponsive();
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	function removeSpacesFromFilename(filename) {
		return filename ? filename.replace(/\s+/g, "") : "";
	}
	const imageUri =
		APP_CONFIG.BASEURL +
		`users/v2/download-room-images?user_id=${
			shareScreenInfo?.isSharedScreen ? shareScreenInfo?.user_id : getUser()
		}&file_name=${encodeURIComponent(image)}`;

	const styles = StyleSheet.create({
		card: {
			borderRadius: 10,
			// width: "95%",
			overflow: "hidden",
			position: "relative",
		},
		imageStyle: {
			borderRadius: 10,
		},
		fadeOverlay: {
			position: "absolute",
			bottom: 0,
			left: 0,
			right: 0,
			height: 80,
			backgroundColor: "rgba(242, 242, 242, 0.7)",
			borderBottomLeftRadius: 10,
			borderBottomRightRadius: 10,
		},
		innerCard: {
			flex: 1,
			// paddingTop: 36,
			paddingLeft: rfFromPx(isTablet ? 30 : 14),
			justifyContent: "center",
		},
		// iconBox: {
		//   // marginBottom: "10%",
		//   backgroundColor:"red"

		// },
		cardText: {
			//  textTransform: "capitalize",
			fontSize: rfFromPx(isTablet ? 16 : 14),
			// marginBottom: 5,
			color: "#797979",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		fadeGradient: {
			position: "absolute",
			// top: "40%",
			bottom: 0,
			left: 0,
			right: 0,
			height: "55%",
		}, // Gradient covers bottom 30% of image
	});

	return (
		<TouchableOpacity
			{...elementProps(`FloorCard_${index}`)}
			key={index}
			onPress={onPress}
			style={[
				styles.card,
				{
					height: height,
					backgroundColor: image ? "transparent" : THEME.profileBoxColor,
					// marginBottom: 10,
				},
			]}
		>
			{image && (
				<ImageBackground
					{...elementProps("FLoorCard_ImageBackground")}
					source={{ uri: imageUri }}
					style={StyleSheet.absoluteFill}
					imageStyle={styles.imageStyle}
				>
					<LinearGradient
						colors={[
							"transparent",
							app_theme.mode == "dark" ? "rgba(8, 16, 12, 0.33)" : "rgba(8, 16, 12, 0.33)",
							app_theme.mode == "dark" ? "rgba(8, 16, 12, 0.46)" : "rgba(8, 16, 12, 0.46)",
							app_theme.mode == "dark" ? "rgba(8, 16, 12, 0.56)" : "rgba(8, 16, 12, 0.46)",
						]}
						start={{ x: 0, y: 0 }}
						end={{ x: 0, y: 1 }}
						style={styles.fadeGradient}
						locations={[0, 0.4, 0.9, 1]}
						pointerEvents="none"
					/>
				</ImageBackground>
			)}

			<View {...elementProps("FLoorCard_innercard")} style={styles.innerCard}>
				<View>
					{image ? (
						<View style={{ height: icon_height, width: icon_width }}></View>
					) : levelLength == 2 ? (
						<HomeIconSVG
							{...elementProps("Homes_HomeIcon")}
							width={icon_width}
							height={icon_height}
							color={app_theme.mode == "dark" && "rgba(121, 121, 121, 1)"}
						/>
					) : levelLength == 3 ? (
						<ApartmentSvg
							width={icon_width}
							height={icon_height}
							color={app_theme.mode === "dark" ? "rgba(121, 121, 121, 1)" : undefined}
						/>
					) : (
						<ApartmentIconSVG
							color={THEME.mode && "rgba(121, 121, 121, 1)"}
							icon_height={icon_height}
							icon_width={icon_width}
						/>
					)}
				</View>

				<View>
					<Text
						style={[
							styles.cardText,
							{
								color: image ? "#ffff" : THEME.text,
								fontSize: rfFromPx(isTablet ? 16 : 14),
								paddingTop: top_space,
								paddingBottom: isTablet ? 4 : 2,
							},
						]}
						{...elementProps(`FloorCardName_${index}`)}
					>
						{name?.length > 20 ? name?.substring(0, 20) + "..." : name}
					</Text>
					{subtitle && (
						<Text
							style={[styles.cardText, { color: image ? "#ffff" : THEME.secondaryColor }]}
							{...elementProps(`FloorCardSubtitle_${index}`)}
						>
							{subtitle}
						</Text>
					)}
				</View>
			</View>
		</TouchableOpacity>
	);
};

export default FloorCardComponent;
