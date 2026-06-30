import { FONT_FAMILY_SEMIBOLD } from "../../../config/theme";
import { View, Text } from "react-native";
import React from "react";
import { elementProps, useTheme } from "@packages/shared";
import CheckBox from "@react-native-community/checkbox";
import Globalstrings from "../../Localisation/Localisation";
import { PRODUCT_TYPE } from "../../../constants";
import { FONT_FAMILY_REGULAR } from "../../common_constants";
import { useSelector } from "react-redux";
import { useResponsive } from "../scheduler_component/config";

const RepeatWeek = (props) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const AltStyle = PRODUCT_TYPE == 5;
	const { theme } = useTheme();
	return (
		<View
			style={{
				flexDirection: "row",
				display: "flex",
				alignItems: "center",
				justifyContent: AltStyle ? "flex-start" : "center",
				// backgroundColor: "red",
			}}
		>
			<CheckBox
				{...elementProps("Edit_Schedule_RepeatEveryWeek_Icon")}
				type={"checkbox"}
				tintColors={{
					true: theme.colors.primaryBrand,
					false: AltStyle
						? props?.app_theme?.mode == "dark"
							? "rgba(242, 242, 242, 1)"
							: "rgba(50, 50, 50, 1)"
						: "#fff",
				}}
				name="red"
				style={{
					color: "#fff",
					borderColor: "#fff",
					borderRadius: 8,
				}}
				value={props.repeat}
				onValueChange={(nextvalue) => props.setRepeat(nextvalue)}
			/>
			<Text
				{...elementProps("Edit_Schedule_RepeatEveryWeek")}
				style={{
					textAlign: "center",
					color: AltStyle
						? props?.app_theme?.mode == "dark"
							? "rgba(242, 242, 242, 1)"
							: "rgba(50, 50, 50, 1)"
						: "#FFFFFF",
					fontSize: rfFromPx(isTablet ? 18 : 14),
					flexWrap: "wrap",
					fontFamily: AltStyle ? FONT_FAMILY_REGULAR : FONT_FAMILY_SEMIBOLD,
					marginLeft: wpFromPx(14),
				}}
			>
				{Globalstrings.RepeatEveryWeek}
			</Text>
		</View>
	);
};

export default RepeatWeek;
