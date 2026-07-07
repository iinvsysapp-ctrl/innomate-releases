import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Entypo from "react-native-vector-icons/Entypo";
import Globalstrings from "../../Localisation/Localisation";
import { elementProps } from "@packages/shared";
import { PRIMARY, PRIMARY_COLOR, FONT_FAMILY_SEMIBOLD } from "../../../config/theme";
import { useSelector } from "react-redux";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { PRODUCT_TYPE } from "../../../constants";
import { FONT_FAMILY_REGULAR } from "../../common_constants";

export function RetryPairingScreen(props) {
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

	return (
		<View
			style={{
				flexDirection: "column",
				justifyContent: "space-evenly",
				height: "100%",
			}}
		>
			<View
				style={{
					flexDirection: "row",
					justifyContent: "center",
				}}
			>
				<Text
					{...elementProps("Retrying_header_line")}
					style={{
						color: THEME.text,
						fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : FONT_FAMILY_SEMIBOLD,
						fontSize: rfFromPx(isTablet ? 24 : 20),
					}}
				>
					{Globalstrings.beforeRetryingRestartTheDevice}
				</Text>
			</View>
			<View
				style={{
					flexDirection: "row",
					justifyContent: "center",
				}}
			>
				<Entypo
					{...elementProps("Retrying_Icon")}
					//  name="refresh"
					//  name={Platform.OS === "ios" ? "refres" : "refresh"}
					name="cw"
					size={80}
					color={THEME.text}
					onPress={props.cancelRetry}
				/>
			</View>
			<View
				style={{
					paddingVertical: 10,
					flexDirection: "row",
					justifyContent: "space-around",
				}}
			>
				<TouchableOpacity
					{...elementProps("Retrying_Cancel_Button")}
					style={{
						backgroundColor: PRIMARY,
						height: hpFromPx(isTablet ? 70 : 55),
						width: wpFromPx(isTablet ? 260 : 181),
						color: THEME.text,
						marginHorizontal: 20,
						borderRadius: PRODUCT_TYPE == "5" ? 10 : 35,
						alignItems: "center",
						justifyContent: "center",
						shadowOffset: {
							width: 2,
							height: 2,
						},
						shadowColor: "black",
						shadowOpacity: 0.2,
						elevation: 5,
						// paddingHorizontal: 40,
						marginVertical: 20,
						// paddingVertical: 10,
					}}
					onPress={() => {
						props.navigation.pop();
					}}
				>
					<Text
						{...elementProps("Retrying_Cancel_Button_Text")}
						style={{
							fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : FONT_FAMILY_SEMIBOLD,
							color: "#FFFFFF",
							fontSize: rfFromPx(isTablet ? 20 : 16),
						}}
					>
						{Globalstrings.cancel}
					</Text>
				</TouchableOpacity>
				<TouchableOpacity
					{...elementProps("Retrying_Retry_Button")}
					style={{
						backgroundColor: PRIMARY,
						height: hpFromPx(isTablet ? 70 : 55),
						width: wpFromPx(isTablet ? 260 : 181),
						color: THEME.text,
						marginHorizontal: 20,
						borderRadius: PRODUCT_TYPE == "5" ? 10 : 35,
						alignItems: "center",
						justifyContent: "center",
						shadowOffset: {
							width: 2,
							height: 2,
						},
						shadowColor: "black",
						shadowOpacity: 0.2,
						elevation: 5,
						// paddingHorizontal: 40,
						marginVertical: 20,
						// paddingVertical: 10,
					}}
					onPress={props.cancelRetry}
				>
					<Text
						{...elementProps("Retrying_Retry_Button_Text")}
						style={{
							fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : FONT_FAMILY_SEMIBOLD,
							color: "#FFFFFF",
							fontSize: rfFromPx(isTablet ? 20 : 16),
						}}
					>
						{Globalstrings.retry}
					</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
}
