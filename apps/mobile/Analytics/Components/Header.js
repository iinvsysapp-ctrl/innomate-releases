import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import BackIconSvg from "../../AccountsManagement/BackIcon";
import { hpFromPx, rfFromPx, useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, TITLE_FONT_SIZE } from "../../config/theme";
import FliterIcon from "../SvgIcon/FilterIconSvg";
import { useSelector } from "react-redux";
import { elementProps } from "../../helper/elementid";
import DownloadIcon_SVG from "../SvgIcon/downloadIconSvg";

const COLORS = {
	background: "#F6F6F6",
	cardBorder: "#D6C6A1",
	cardBg: "#FFF",
	cardText: "#222",
	cardHighlight: "#00C853",
	tabActive: "#D6C6A1",
	tabInactive: "#FFF",
	tabTextActive: "#FFF",
	tabTextInactive: "#222",
	bar: "#D6C6A1",
};

const Header = ({ title, onBack, onFilter, filter, app_theme }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const styles = StyleSheet.create({
		headerContainer: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			//   paddingHorizontal: 16,
			// paddingVertical: hpFromPx(25),
			height: "10%",
			//   backgroundColor: COLORS.background,
			//   borderBottomWidth: 1,
			//   borderBottomColor: COLORS.cardBorder,
		},
		iconButton: {
			padding: 4,
			//   backgroundColor: "#FFFFFF",
			height: hpFromPx(50),
			width: hpFromPx(80),
			alignItems: "center",
			justifyContent: "center",
			borderBottomLeftRadius: 15,
			borderTopLeftRadius: 15,
		},
		downloadButton: {
			padding: 4,
			//   backgroundColor: "#FFFFFF",
			height: hpFromPx(isTablet ? 60 : 50),
			width: hpFromPx(isTablet ? 100 : 80),
			alignItems: "center",
			justifyContent: "center",
			borderBottomLeftRadius: 15,
			borderTopLeftRadius: 15,
			flexDirection: "row",
			gap: wpFromPx(6),
		},
		title: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 40 : 26),
			color: COLORS.cardText,
			flex: 1,
			textAlign: "center",
		},
	});

	return (
		<View style={styles.headerContainer} {...elementProps("Header_Container")}>
			<TouchableOpacity
				onPress={onBack}
				style={[
					styles.iconButton,
					{
						alignItems: "flex-start",
						paddingLeft: hpFromPx(25),
					},
				]}
				{...elementProps("Header_Back_Button_")}
			>
				{/* <Icon name="arrow-back" size={24} color={COLORS.cardText} /> */}
				<BackIconSvg {...elementProps("Header_BackIconSvg_")} />
			</TouchableOpacity>

			<Text
				{...elementProps("Header_Title_")}
				style={[
					styles.title,
					{
						color: app_theme.text,
					},
				]}
			>
				{title}
			</Text>
			{filter ? (
				<View style={[styles.iconButton]} {...elementProps("Header_FilterEmpty")}></View>
			) : (
				<TouchableOpacity
					onPress={onFilter}
					style={[
						styles.downloadButton,
						{
							backgroundColor: app_theme.profileBoxColor,
						},
					]}
					{...elementProps("Header_FilterButton")}
				>
					{/* <Icon name="filter" size={24} color={COLORS.cardText} /> */}
					<DownloadIcon_SVG {...elementProps("Header_FilterIconSvg")} />
					{/* <Text
						style={{
							color: app_theme.text,
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: rfFromPx(isTablet ? 18 : 14),
							textDecorationLine: "underline",
						}}
					>
						Download
					</Text> */}
				</TouchableOpacity>
			)}
		</View>
	);
};

export default Header;
