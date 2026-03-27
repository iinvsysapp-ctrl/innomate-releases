import { View, Text } from "react-native";
import React from "react";
import { height, PRIMARY } from "../../../config/theme";
import { elementProps } from "../../../helper/elementid";
import ScrollPicker from "react-native-wheel-scrollview-picker";
import { saveConsole } from "../../applicationLog/console";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../../commonConfiguration/commonConstants";
import { generate_Hours, generate_Minutes } from "@packages/shared";

const TimePicker = (props) => {
	const ScrollHoursIndex = generate_Hours()?.findIndex(
		(item) => Number(item) === props.CurrentHours,
	);
	const ScrollMinutesIndex = generate_Minutes()?.findIndex(
		(item) => Number(item) === props.currentMinutes,
	);

	const dataAMPM = ["AM", "PM"];

	const ScrollAMPMIndex = dataAMPM?.findIndex((item) => item === props.currentAMPM);

	const WrapperHeighofscroll = height * 0.165;
	const EachScrollHeight = 43;
	const activeItemTextStyle = 25;
	const itemTextStyle = 20;

	return (
		<View
			style={{
				display: "flex",
				justifyContent: "center",
				alignItems: "center",

				height: height / 3.5,
				width: "90%",
				borderColor: PRIMARY,
				borderWidth: 1,
				borderRadius: 5,
			}}
		>
			<View
				style={{
					width: "100%",
					paddingTop: 10,
					paddingLeft: 15,
					position: "absolute",
					top: 0,
				}}
			>
				<Text
					style={{
						color: "white",
						fontSize: 13,
						fontWeight: "bold",
						fontFamily: "ApercuPro-Medium",
					}}
				>
					{`${props.timerType}`}
				</Text>
			</View>

			<View
				style={{
					height: "100%",
					width: "65%",
					flexDirection: "row",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				<Text
					style={{
						color: "white",
						fontSize: 13,
						fontWeight: "bold",
						fontFamily: "ApercuPro-Medium",
						display: "flex",
						//  alignItems: "flex-start",
						justifyContent: "flex-start",
						// backgroundColor: "red",
					}}
				></Text>
				<View
					style={{ height: "60%", width: "33%" }}
					//  {...elementProps("ScrollPicker_Hours")}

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
						highlightColor="#908181"
						highlightBorderWidth={1}
						activeItemTextStyle={{
							color: PRIMARY,
							fontSize: activeItemTextStyle,
						}}
						itemTextStyle={{ color: "#E3E0E0", fontSize: itemTextStyle }}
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
				<View
					style={{ height: "60%", width: "33%" }}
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
						highlightColor="#908181"
						highlightBorderWidth={1}
						activeItemTextStyle={{
							color: PRIMARY,
							fontSize: activeItemTextStyle,
						}}
						itemTextStyle={{ color: "#E3E0E0", fontSize: itemTextStyle }}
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
					style={{ height: "60%", width: "33%" }}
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
						highlightColor="#908181"
						highlightBorderWidth={1}
						activeItemTextStyle={{
							color: PRIMARY,
							fontSize: activeItemTextStyle,
						}}
						itemTextStyle={{ color: "#E3E0E0", fontSize: itemTextStyle }}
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

export default TimePicker;
