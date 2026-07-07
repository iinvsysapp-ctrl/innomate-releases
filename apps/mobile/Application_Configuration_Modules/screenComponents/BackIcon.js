import { FONT_FAMILY_SEMIBOLD, FONT_FAMILY_BOLD } from "../../config/theme";
import React from "react";
import { View, Text, SafeAreaView, Platform, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/AntDesign";
import { FONT_FAMILY_REGULAR, PRIMARY } from "../common_constants";
import { elementProps } from "@packages/shared";
import { useSelector } from "react-redux";
import { PRODUCT_TYPE } from "../../constants";
import { rfFromPx } from "../Scheduler_Module/scheduler_component/config";

export default function BackIcon({ onPress, title, subTitle }) {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	return (
		<SafeAreaView>
			<View style={{ width: 50, position: "absolute" }}>
				<TouchableOpacity
					{...elementProps("BackIcon_Press_Button")}
					onPress={onPress}
					style={{
						padding: 8,
						marginLeft: 10,
						marginTop: 10,
						zIndex: Platform.OS === "ios" ? 1 : 2,
					}}
				>
					<Icon
						{...elementProps("Device_BackIcon")}
						name="arrowleft"
						size={25}
						color={PRODUCT_TYPE == "5" ? app_theme.text : "#fff"}
					/>
				</TouchableOpacity>
			</View>
			{title ? (
				<View
					style={{
						// width: "100%",
						padding: 20,
						justifyContent: "center",
						alignItems: "center",
						zIndex: Platform.OS === "ios" ? -1 : 1,
					}}
				>
					<Text
						{...elementProps("Header")}
						style={{
							color: PRODUCT_TYPE == "5" ? app_theme.text : "#fff",
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: PRODUCT_TYPE == "5" ? rfFromPx(18) : 13,
						}}
					>
						{title}
					</Text>
				</View>
			) : (
				false
			)}
			{subTitle ? (
				<View
					style={{
						width: "100%",
						paddingHorizontal: 15,
						justifyContent: "center",
						alignItems: "center",
						bottom: 10,
					}}
				>
					<Text
						style={{
							color: PRODUCT_TYPE == "5" ? app_theme.text : "#fff",
							fontFamily: FONT_FAMILY_SEMIBOLD,
						}}
					>
						{subTitle}
					</Text>
				</View>
			) : (
				false
			)}
		</SafeAreaView>
	);
}
