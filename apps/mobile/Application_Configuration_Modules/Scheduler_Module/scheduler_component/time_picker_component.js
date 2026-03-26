import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { FONT_FAMILY_REGULAR, height, PRIMARY } from "../../../config/theme";
import { elementProps } from "../../../helper/elementid";
import ScrollPicker from "react-native-wheel-scrollview-picker";
import { saveConsole } from "../../applicationLog/console";
import { generate_Hours, generate_Minutes } from "../Schedule_Constant";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../../commonConfiguration/commonConstants";
import { useSelector } from "react-redux";
import { rfFromPx, useResponsive } from "./config";
import { FONT_FAMILY_BOLD } from "../../common_constants";

const TimePickerComponent = (props) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const ScrollHoursIndex = generate_Hours()?.findIndex(
		(item) => Number(item) === props.CurrentHours,
	);
	const ScrollMinutesIndex = generate_Minutes()?.findIndex(
		(item) => Number(item) === props.currentMinutes,
	);

	const dataAMPM = ["AM", "PM"];

	const ScrollAMPMIndex = dataAMPM?.findIndex((item) => item === props.currentAMPM);

	const WrapperHeighofscroll = isTablet ? height * 0.1 : height * 0.165;
	const EachScrollHeight = rfFromPx(isTablet ? 35 : 35);
	const activeItemTextStyle = rfFromPx(isTablet ? 18 : 16);
	const itemTextStyle = rfFromPx(isTablet ? 18 : 16);

	const styles = StyleSheet.create({
		scrollview: {
			height: isTablet ? height / 7 : height / 4.5,
			width: "100%",
			// justifyContent: "space-around",
			// backgroundColor: "red",
			// paddingBottom: hpFromPx(isTablet ? 10 : 10),
		},
		timePickerOverallView: {
			justifyContent: "center",
			height: isTablet ? "75%" : "75%",
			width: "65%",
			flexDirection: "row",
			// backgroundColor: "blue",

			// paddingBottom: hpFromPx(isTablet ? 10 : 10),
		},
		timePicker: {
			height: "90%",
			width: "33%",
		},
		colonView: {
			// height: "90%",
			justifyContent: "center",
		},
	});

	return (
		<View
			style={[
				styles.scrollview,
				{
					borderColor:
						app_theme?.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 0.2)",
					// borderBottomWidth: 1,
				},
			]}
		>
			<Text
				style={{
					color: props?.SelectedColor,
					fontSize: rfFromPx(isTablet ? 22 : 16),
					fontFamily: FONT_FAMILY_BOLD,
					paddingVertical: hpFromPx(isTablet ? 0 : 20),
				}}
			>
				{`${props.timerType}`}
			</Text>
			<View style={styles.timePickerOverallView}>
				<View
					style={styles.timePicker}
					{...(props.timerType == "Start Time"
						? elementProps("ScrollPicker_Hours_start")
						: elementProps("ScrollPicker_Hours_end"))}
				>
					<ScrollPicker
						dataSource={generate_Hours()}
						selectedIndex={ScrollHoursIndex}
						wrapperHeight={WrapperHeighofscroll}
						wrapperBackground="transparent"
						itemHeight={EachScrollHeight}
						highlightColor="transparent"
						// highlightBorderWidth={1}
						activeItemTextStyle={{
							color: props?.SelectedColor,
							fontSize: activeItemTextStyle,
							fontWeight: "500",
						}}
						itemTextStyle={{ color: props?.UnselectedColor, fontSize: itemTextStyle }}
						onValueChange={(data, selectedIndex) => {
							props.setScrollhours(data);
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE[6],
								MODULE_NUMBER[12] + "17",
								`Data: ${JSON.stringify(data)} Data1: ${selectedIndex}`,
							);
						}}
					/>
				</View>
				<View style={styles.colonView}>
					<Text
						style={{
							fontSize: activeItemTextStyle,
							color: props?.SelectedColor,
							fontWeight: "500",
						}}
					>
						:
					</Text>
				</View>
				<View
					style={styles.timePicker}
					//  {...elementProps("ScrollPicker_Minutes")}

					{...(props.timerType == "Start Time"
						? elementProps("ScrollPicker_Minutes_start")
						: elementProps("ScrollPicker_Minutes_end"))}
				>
					<ScrollPicker
						dataSource={generate_Minutes()}
						selectedIndex={ScrollMinutesIndex}
						wrapperHeight={WrapperHeighofscroll}
						wrapperBackground="transparent"
						itemHeight={EachScrollHeight}
						highlightColor="transparent"
						// highlightBorderWidth={1}
						activeItemTextStyle={{
							color: props?.SelectedColor,
							fontSize: activeItemTextStyle,
							fontWeight: "500",
						}}
						itemTextStyle={{ color: props?.UnselectedColor, fontSize: itemTextStyle }}
						onValueChange={(data, selectedIndex) => {
							props.setScrollminutes(Number(data));
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE[6],
								MODULE_NUMBER[12] + "18",
								`Data: ${JSON.stringify(data)} Data1: ${selectedIndex}`,
							);
						}}
					/>
				</View>
				<View
					style={styles.timePicker}
					//  {...elementProps("ScrollPicker_AM_PM")}

					{...(props.timerType == "Start Time"
						? elementProps("ScrollPicker_AM_PM_start")
						: elementProps("ScrollPicker_AM_PM_end"))}
				>
					<ScrollPicker
						dataSource={dataAMPM}
						selectedIndex={ScrollAMPMIndex}
						wrapperHeight={WrapperHeighofscroll}
						wrapperBackground="transparent"
						itemHeight={EachScrollHeight}
						highlightColor="transparent"
						// highlightBorderWidth={1}
						activeItemTextStyle={{
							color: props?.SelectedColor,
							fontSize: activeItemTextStyle,
							fontWeight: "500",
						}}
						itemTextStyle={{ color: props?.UnselectedColor, fontSize: itemTextStyle }}
						onValueChange={(data, selectedIndex) => {
							props.setScrollAMPM(data);
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE[6],
								MODULE_NUMBER[12] + "19",
								`Data: ${JSON.stringify(data)} Data1: ${selectedIndex}`,
							);
						}}
					/>
				</View>
			</View>
		</View>
	);
};

export default TimePickerComponent;
