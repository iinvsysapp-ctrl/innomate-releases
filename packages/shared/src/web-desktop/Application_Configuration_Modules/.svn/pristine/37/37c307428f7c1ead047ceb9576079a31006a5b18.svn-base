// import React, { useCallback, useEffect } from "react";
// import { StyleSheet, View, Text } from "react-native";
// import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, height, width } from "../../common_constants";
// import { useSelector } from "react-redux";
// import EventEmitter from "react-native-eventemitter";
// import { store } from "../../../Redux_Architecture/store";
// import {
// 	periodic_data_update_ProuctType_five,
// 	reset_periodic_electrical_data1_ProductType_five,
// } from "../../Utility_Layer/home_helper";
// import { rfFromPx, useResponsive } from "../scheduler_component/config";
// import { saveConsole } from "../../applicationLog/console";
// import { useFocusEffect } from "@react-navigation/native";
// import ThreePhaseCard from "./Threephasecard";
// const PeriodicComponent = ({ serial_no, associativeDevice, switchId }) => {
// 	const { app_theme } = useSelector((state) => state.App_Theme);
// 	// const periodic_val = useSelector(
// 	// 	(state) => state.Periodic_Handling_Data.periodic_data[serial_no],
// 	// );

// 	// const periodic_values = periodic_val?.[switchId?.enrg_id];
// 	periodic_val = {
// 		1: {
// 			voltage: 230,
// 			current: 5.2,
// 			power: 1200,
// 			eleTempQueryStatus: true,
// 		},
// 		2: {
// 			voltage: 228,
// 			current: 4.9,
// 			power: 1150,
// 			eleTempQueryStatus: true,
// 		},
// 		3: {
// 			voltage: 231,
// 			current: 5.1,
// 			power: 1180,
// 			eleTempQueryStatus: true,
// 		},
// 	};

// 	const { isTablet } = useSelector((state) => state.SystemInfo);
// 	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

// 	const periodic_data_reset = async (serial_no) => {
// 		let newData = store.getState().Periodic_Handling_Data.periodic_data;
// 		reset_periodic_electrical_data1_ProductType_five(serial_no, associativeDevice, newData);
// 	};

// 	const periodic_data_update = async (data) => {
// 		await periodic_data_update_ProuctType_five(data, associativeDevice);
// 	};
// 	useFocusEffect(
// 		useCallback(() => {
// 			EventEmitter.on("periodic_data_update", periodic_data_update);
// 			EventEmitter.on("periodic_data_reset", periodic_data_reset);

// 			return () => {
// 				EventEmitter.off("periodic_data_update", periodic_data_update);
// 				EventEmitter.off("periodic_data_reset", periodic_data_reset);
// 			};
// 		}, [periodic_data_update]),
// 	);

// 	const styles = StyleSheet.create({
// 		cpvmainview: {
// 			// height: height / 7,
// 			width: "100%",
// 			flexDirection: "column",
// 			alignItems: "center",
// 		},
// 		cpvcenterview: {
// 			height: hpFromPx(isTablet ? 80 : 70),
// 			width: "90%",
// 			borderRadius: 10,
// 			flexDirection: "row",
// 			alignItems: "center",
// 			justifyContent: "space-around",
// 			backgroundColor: "rgba(255, 255, 255, 1)",
// 			marginBottom: hpFromPx(isTablet ? 30 : 15),
// 		},
// 		cpvtextview: {
// 			// padding: 3,
// 			// gap: 5,
// 			flex: 1,
// 			// height: "100%",
// 			// width: "33%",
// 			alignItems: "center",
// 			// justifyContent: "space-around",
// 			borderRightWidth: 1,
// 			// backgroundxColor: "red",
// 		},
// 		fontstyle: {
// 			fontFamily: FONT_FAMILY_REGULAR,
// 		},
// 	});
// 	return (
// 		<ThreePhaseCard periodicVal={periodic_val} app_theme={app_theme} styles={styles} />

// 		// <View style={styles.cpvmainview}>
// 		// 	<View
// 		// 		style={[
// 		// 			styles.cpvcenterview,
// 		// 			{
// 		// 				backgroundColor:
// 		// 					app_theme.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
// 		// 			},
// 		// 		]}
// 		// 	>
// 		// 		<View
// 		// 			// key={index}
// 		// 			style={[
// 		// 				styles.cpvtextview,
// 		// 				//  isLastItem && { borderRightWidth: 0 },
// 		// 				{
// 		// 					borderColor: "rgba(121, 121, 121, 1)",
// 		// 				},
// 		// 			]}
// 		// 		>
// 		// 			<Text
// 		// 				style={[
// 		// 					styles.fontstyle,
// 		// 					{
// 		// 						color: "rgba(121, 121, 121, 1)",
// 		// 						fontSize: rfFromPx(isTablet ? 16 : 12),
// 		// 					},
// 		// 				]}
// 		// 			>
// 		// 				Current
// 		// 			</Text>
// 		// 			<Text
// 		// 				style={[
// 		// 					styles.fontstyle,
// 		// 					{
// 		// 						fontSize: rfFromPx(isTablet ? 22 : 16),
// 		// 						color: "rgba(121, 121, 121, 1)",
// 		// 						fontFamily: FONT_FAMILY_BOLD,
// 		// 					},
// 		// 				]}
// 		// 			>
// 		// 				{periodic_values?.current?.toString() ? periodic_values?.current + " " + "A" : "-"}
// 		// 			</Text>
// 		// 		</View>
// 		// 		<View
// 		// 			// key={index}
// 		// 			style={[
// 		// 				styles.cpvtextview,
// 		// 				//  isLastItem && { borderRightWidth: 0 },
// 		// 				{
// 		// 					borderColor: "rgba(121, 121, 121, 1)",
// 		// 				},
// 		// 			]}
// 		// 		>
// 		// 			<Text
// 		// 				style={[
// 		// 					styles.fontstyle,
// 		// 					{
// 		// 						color: "rgba(121, 121, 121, 1)",
// 		// 						fontSize: rfFromPx(isTablet ? 16 : 12),
// 		// 					},
// 		// 				]}
// 		// 			>
// 		// 				Power
// 		// 			</Text>
// 		// 			<Text
// 		// 				style={[
// 		// 					styles.fontstyle,
// 		// 					{
// 		// 						fontSize: rfFromPx(isTablet ? 22 : 16),
// 		// 						color: "rgba(121, 121, 121, 1)",
// 		// 						fontFamily: FONT_FAMILY_BOLD,
// 		// 					},
// 		// 				]}
// 		// 			>
// 		// 				{periodic_values?.power?.toString() ? periodic_values?.power + " " + "W" : "-"}
// 		// 			</Text>
// 		// 		</View>
// 		// 		<View
// 		// 			// key={index}
// 		// 			style={[
// 		// 				styles.cpvtextview,
// 		// 				//  isLastItem && { borderRightWidth: 0 },
// 		// 				{
// 		// 					borderColor: "rgba(121, 121, 121, 1)",
// 		// 					borderRightWidth: 0,
// 		// 				},
// 		// 			]}
// 		// 		>
// 		// 			<Text
// 		// 				style={[
// 		// 					styles.fontstyle,
// 		// 					{
// 		// 						color: "rgba(121, 121, 121, 1)",
// 		// 						fontSize: rfFromPx(isTablet ? 16 : 12),
// 		// 					},
// 		// 				]}
// 		// 			>
// 		// 				Voltage
// 		// 			</Text>
// 		// 			<Text
// 		// 				style={[
// 		// 					styles.fontstyle,
// 		// 					{
// 		// 						fontSize: rfFromPx(isTablet ? 22 : 16),
// 		// 						color: "rgba(121, 121, 121, 1)",
// 		// 						fontFamily: FONT_FAMILY_BOLD,
// 		// 					},
// 		// 				]}
// 		// 			>
// 		// 				{periodic_values?.voltage?.toString() ? periodic_values?.voltage + " " + "V" : "-"}
// 		// 			</Text>
// 		// 		</View>
// 		// 	</View>
// 		// </View>
// 	);
// };

// export default PeriodicComponent;

import React, { useCallback, useEffect, useState } from "react";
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
import ThreePhaseCard from "./Threephasecard";

const PeriodicComponent = ({ serial_no, associativeDevice, switchId }) => {
	const { app_theme } = useSelector((state) => state.App_Theme);
	const periodic_val = useSelector(
		(state) => state.Periodic_Handling_Data.periodic_data[serial_no],
	);

	const periodic_values = periodic_val?.[switchId?.enrg_id];

	// Get panel info to check node_type
	const panelInfo = useSelector((state) => state.PanelInformation?.panelInfo?.[serial_no]);

	// State to track if this is a three-phase device
	const [isThreePhase, setIsThreePhase] = useState(false);

	const { isTablet } = useSelector((state) => state.SystemInfo);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

	// Check node_type on mount and when panelInfo changes
	useEffect(() => {
		if (panelInfo?.node_type) {
			// node_type 4 means 3-phase motor control
			const isThreePhaseMotor = panelInfo.node_type === 4 || panelInfo.node_type === "4";
			setIsThreePhase(isThreePhaseMotor);
			saveConsole(
				"PeriodicComponent - Node Type Check",
				{
					node_type: panelInfo.node_type,
					isThreePhase: isThreePhaseMotor,
					serial_no: serial_no,
				},
				"",
				"",
			);
		}
	}, [panelInfo?.node_type, serial_no]);

	// Listen for panel_info updates from EventEmitter
	useEffect(() => {
		const handlePanelInfo = (data) => {
			if (data?.serialNo === serial_no && data?.node_type) {
				const isThreePhaseMotor = data.node_type === 4 || data.node_type === "4";
				setIsThreePhase(isThreePhaseMotor);
				saveConsole(
					"PeriodicComponent - Panel Info Event",
					{
						node_type: data.node_type,
						isThreePhase: isThreePhaseMotor,
						serial_no: serial_no,
					},
					"",
					"",
				);
			}
		};

		EventEmitter.on("panel_info", handlePanelInfo);

		return () => {
			EventEmitter.off("panel_info", handlePanelInfo);
		};
	}, [serial_no]);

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
		}, []),
	);

	const styles = StyleSheet.create({
		cpvmainview: {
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
			flex: 1,
			alignItems: "center",
			borderRightWidth: 1,
		},
		fontstyle: {
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});

	// Conditional rendering based on node_type
	if (isThreePhase) {
		// Pass the three-phase data (keys 1, 2, 3 from periodic_val)
		return (
			<ThreePhaseCard periodicVal={periodic_values} app_theme={app_theme} serial_no={serial_no} />
		);
	}

	// Single-phase UI (node_type 1, 2, or 3)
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
					style={[
						styles.cpvtextview,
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
					style={[
						styles.cpvtextview,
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
					style={[
						styles.cpvtextview,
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
