import React, { useCallback, useEffect } from "react";
import { StyleSheet, View, Text } from "react-native";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, height, width } from "../../common_constants";
import { useSelector } from "react-redux";
import EventEmitter from "react-native-eventemitter";
import { store } from "../../../Redux_Architecture/store";
import {
	periodic_data_update_ProuctType_five,
	reset_periodic_electrical_data1_ProductType_five,
} from "../../Utility_Layer/home_helper";
import { rfFromPx, useResponsive } from "../scheduler_component/config";
import { saveConsole } from "../../applicationLog/console";
import { useFocusEffect } from "@react-navigation/native";
const PeriodicComponent = ({ serial_no, associativeDevice, switchId }) => {
	const { app_theme } = useSelector((state) => state.App_Theme);
	const periodic_val = useSelector(
		(state) => state.Periodic_Handling_Data.periodic_data[serial_no]
	);

	const periodic_values = periodic_val?.[switchId?.enrg_id];
	const { isTablet } = useSelector((state) => state.SystemInfo);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

	const periodic_data_reset = async (serial_no) => {
		let newData = store.getState().Periodic_Handling_Data.periodic_data;
		reset_periodic_electrical_data1_ProductType_five(serial_no, associativeDevice, newData);
	};

	const periodic_data_update = async (data) => {
		await periodic_data_update_ProuctType_five(data, associativeDevice);
	};
	useFocusEffect(
		useCallback(() => {
			EventEmitter.on("periodic_data_update", periodic_data_update);
			EventEmitter.on("periodic_data_reset", periodic_data_reset);

			return () => {
				EventEmitter.off("periodic_data_update", periodic_data_update);
				EventEmitter.off("periodic_data_reset", periodic_data_reset);
			};
		}, [periodic_data_update])
	);

	const styles = StyleSheet.create({
		cpvmainview: {
			// height: height / 7,
			width: "100%",
			flexDirection: "column",
			alignItems: "center",
		},
		cpvcenterview: {
			height: hpFromPx(isTablet ? 80 : 70),
			width: "90%",
			borderRadius: 10,
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-around",
			backgroundColor: "rgba(255, 255, 255, 1)",
			marginBottom: hpFromPx(isTablet ? 30 : 15),
		},
		cpvtextview: {
			// padding: 3,
			// gap: 5,
			flex: 1,
			// height: "100%",
			// width: "33%",
			alignItems: "center",
			// justifyContent: "space-around",
			borderRightWidth: 1,
			// backgroundxColor: "red",
		},
		fontstyle: {
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});
	return (
		<View style={styles.cpvmainview}>
			<View
				style={[
					styles.cpvcenterview,
					{
						backgroundColor:
							app_theme.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
					},
				]}
			>
				<View
					// key={index}
					style={[
						styles.cpvtextview,
						//  isLastItem && { borderRightWidth: 0 },
						{
							borderColor: "rgba(121, 121, 121, 1)",
						},
					]}
				>
					<Text
						style={[
							styles.fontstyle,
							{
								color: "rgba(121, 121, 121, 1)",
								fontSize: rfFromPx(isTablet ? 16 : 12),
							},
						]}
					>
						Current
					</Text>
					<Text
						style={[
							styles.fontstyle,
							{
								fontSize: rfFromPx(isTablet ? 22 : 16),
								color: "rgba(121, 121, 121, 1)",
								fontFamily: FONT_FAMILY_BOLD,
							},
						]}
					>
						{periodic_values?.current?.toString() ? periodic_values?.current + " " + "A" : "-"}
					</Text>
				</View>
				<View
					// key={index}
					style={[
						styles.cpvtextview,
						//  isLastItem && { borderRightWidth: 0 },
						{
							borderColor: "rgba(121, 121, 121, 1)",
						},
					]}
				>
					<Text
						style={[
							styles.fontstyle,
							{
								color: "rgba(121, 121, 121, 1)",
								fontSize: rfFromPx(isTablet ? 16 : 12),
							},
						]}
					>
						Power
					</Text>
					<Text
						style={[
							styles.fontstyle,
							{
								fontSize: rfFromPx(isTablet ? 22 : 16),
								color: "rgba(121, 121, 121, 1)",
								fontFamily: FONT_FAMILY_BOLD,
							},
						]}
					>
						{periodic_values?.power?.toString() ? periodic_values?.power + " " + "W" : "-"}
					</Text>
				</View>
				<View
					// key={index}
					style={[
						styles.cpvtextview,
						//  isLastItem && { borderRightWidth: 0 },
						{
							borderColor: "rgba(121, 121, 121, 1)",
							borderRightWidth: 0,
						},
					]}
				>
					<Text
						style={[
							styles.fontstyle,
							{
								color: "rgba(121, 121, 121, 1)",
								fontSize: rfFromPx(isTablet ? 16 : 12),
							},
						]}
					>
						Voltage
					</Text>
					<Text
						style={[
							styles.fontstyle,
							{
								fontSize: rfFromPx(isTablet ? 22 : 16),
								color: "rgba(121, 121, 121, 1)",
								fontFamily: FONT_FAMILY_BOLD,
							},
						]}
					>
						{periodic_values?.voltage?.toString() ? periodic_values?.voltage + " " + "V" : "-"}
					</Text>
				</View>
			</View>
		</View>
	);
};

export default PeriodicComponent;
