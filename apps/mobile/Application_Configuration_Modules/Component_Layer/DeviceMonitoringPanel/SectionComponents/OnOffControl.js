import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, TouchableOpacity, Text } from "react-native";
import withPreventDoubleClick from "../../../commonScreen/withPreventDoubleClick";
import Switch_SVG_Component from "../../../../components/Switch_SVG_Component";
import SwitchOFF_SVG from "../../../../components/SwitchOFF_SVG";
import { elementProps } from "../../../../helper/elementid";
import { useSelector } from "react-redux";
import Globalstrings from "../../../../Application_Configuration_Modules/Localisation/Localisation";
import DialogService from "../../../Component_Layer/DialogBox/popUpClass";
import {
	disableCurrentRunningSchedule,
	isScheduleRunningNow,
} from "../../../Scheduler_Module/Schedule_Operation";
import { PRODUCT_TYPE } from "../../../../constants";
import { saveConsole } from "../../../applicationLog/console";
import { auto_OnOff_Temperature } from "../../../commonFunctions/functionJson";
import { sendMessage } from "../../../Pairing_Communication_Module/messageSender/messageSender";

const PressableEx = withPreventDoubleClick(TouchableOpacity);

const OnOffControl = (props) => {
	const peri_data = useSelector((state) => state.Periodic_Handling_Data?.periodic_data);
	const connection_type = useSelector((state) => state.Connection_type_status?.connection_type);
	const onOff = useSelector((state) => state.OnOff_status?.onOff_data[props.serial_no]);
	const loading_status = useSelector(
		(state) => state.Loading_status?.loading_data[props.serial_no] || false
	);

	const [currentMode, setCurrentMode] = useState("");
	const [isScheduleActive, setIsScheduleActive] = useState(false);

	const turnOffDevice = () => {
		props.setON();
	};

	/**
	 * @description Function to get the current active mode
	 * @returns {string} Current active mode name
	 */
	const getCurrentMode = async () => {
		const device = props.associative_devices[props.selectedDevice];
		if (!device) return "";

		const scheduleRunning = await isScheduleRunningNow(props.serial_no);
		if (scheduleRunning) {
			setIsScheduleActive(true);
			return "Schedule";
		}
		setIsScheduleActive(false);

		if (device.auto_onoff_enable && (PRODUCT_TYPE == 1 || PRODUCT_TYPE == 6)) {
			return "Auto ON/OFF Temperature";
		}

		if (device.energy_config_mode !== 0) {
			return "Energy Saving";
		}

		if (device.dev_led_quiet_mode) {
			return "LED Quiet Mode";
		}

		return "";
	};

	/**
	 * @description Update current mode when device changes or periodically
	 */
	useEffect(() => {
		const updateMode = async () => {
			const mode = await getCurrentMode();
			setCurrentMode(mode);
		};

		updateMode();

		// Set up interval to check for mode changes every 30 seconds
		const interval = setInterval(updateMode, 30000);

		return () => clearInterval(interval);
	}, [props.selectedDevice, props.associative_devices, props.serial_no]);

	/**
	 * @description Function is used to retrieve current state of schedule running
	 * @package Done by prasanthi at 15-04-2025
	 * @returns props on
	 */
	const handlePress = async () => {
		saveConsole("onoff button clicked");
		if (
			props.associative_devices[props.selectedDevice]?.auto_onoff_enable &&
			(PRODUCT_TYPE == 1 || PRODUCT_TYPE == 6)
		) {
			DialogService.show({
				model: 3,
				title: Globalstrings.autoonoff,
				desc: Globalstrings.disableAutoTemp_to_ONOFF,
				but1Text: Globalstrings.no,
				but2Text: Globalstrings.yes,
				but1Func: () => {},
				but2Func: async () => {
					var data = {
						high_temp_thrs: Number(props.associative_devices[props.selectedDevice]?.high_temp_thrs),
						auto_onoff_enable: !props.associative_devices[props.selectedDevice]?.auto_onoff_enable,
						sch_ovr_auto_onoff: props.associative_devices[props.selectedDevice]?.sch_ovr_auto_onoff,
						low_temp_thrs: Number(props.associative_devices[props.selectedDevice]?.low_temp_thrs),
					};
					data.setorquery = 1;
					var { frame, trancact } = await auto_OnOff_Temperature(data);

					sendMessage(frame, props.associative_devices[props.selectedDevice].serial_no);
					turnOffDevice();
				},
			});
			return;
		} else {
			// else if (onOff) {
			// 	const isRunning = await isScheduleRunningNow(props.serial_no);
			// 	if (isRunning) {
			// 		DialogService.show({
			// 			model: 3,
			// 			title: "Schedule In Progress",
			// 			desc: Globalstrings.AscheduleiscurrentlyactiveTurningoffthedevicewilldisableit,
			// 			but1Text: Globalstrings.cancel,
			// 			but2Text: Globalstrings.TurnOffs,
			// 			but1Func: () => {},
			// 			but2Func: () => {
			// 				disableCurrentRunningSchedule(props.serial_no);
			// 				turnOffDevice();
			// 			},
			// 		});
			// 		return;
			// 	}
			// }
			turnOffDevice();
			return;
		}
	};

	const checkIfAnyModeActive = () => {
		const device = props.associative_devices[props.selectedDevice];
		if (!device) return false;

		return (
			device.auto_onoff_enable ||
			device.energy_config_mode !== 0 ||
			// device.dev_led_quiet_mode ||
			isScheduleActive ||
			false
		);
	};

	return (
		<View
			style={{
				width: "50%",
				height: "100%",
				justifyContent: "flex-start",
				alignItems: "center",
				paddingTop: "5%",
				// backgroundColor: "yellow",
			}}
		>
			{/* {currentMode && (
				<View
					style={{
						marginBottom: 10,
						paddingHorizontal: 12,
						paddingVertical: 6,
						backgroundColor: "rgba(255, 255, 255, 0.1)",
						borderRadius: 15,
						borderWidth: 1,
						borderColor: "rgba(255, 255, 255, 0.2)",
					}}
				>
					<Text
						style={{
							color: "#FFFFFF",
							fontSize: 12,
							fontWeight: "600",
							textAlign: "center",
							textShadowColor: "rgba(0, 0, 0, 0.5)",
							textShadowOffset: { width: 1, height: 1 },
							textShadowRadius: 2,
						}}
					>
						Current Mode: {currentMode}
					</Text>
				</View>
			)} */}

			{(loading_status ||
				!(props.associative_devices[props.selectedDevice]?.auth_status == 2)) && (
				<View
					style={{
						height: "100%",
						position: "absolute",
						zIndex: 1,
						justifyContent: "center",
						alignItems: "center",
						width: "100%",
					}}
				>
					<>
						<ActivityIndicator size={40} color="#fff" />
					</>
				</View>
			)}

			<PressableEx
				{...elementProps("home_main_on_off_swch")}
				disabled={
					!connection_type[props.serial_no]?.connection &&
					!connection_type[props.serial_no]?.localConnection &&
					!connection_type[props.serial_no]?.serverConnection
				}
				style={{
					opacity:
						!connection_type[props.serial_no]?.connection &&
						!connection_type[props.serial_no]?.localConnection &&
						!connection_type[props.serial_no]?.serverConnection
							? 0.5
							: 1,
					//   marginVertical: 10,
				}}
				onPress={handlePress}
			>
				{onOff ? (
					<View {...elementProps("Logout_Title")}>
						<Switch_SVG_Component
							elementProps={elementProps}
							temp_connect_status={
								props.associative_devices[props.selectedDevice]?.temp_connect_status
							}
							temp={peri_data[props.serial_no]?.temp}
							temperQueryStatus={peri_data[props.serial_no]?.temperQueryStatus}
							isModeActive={checkIfAnyModeActive()}
						/>
					</View>
				) : (
					<SwitchOFF_SVG
						elementProps={elementProps}
						temp_connect_status={
							props.associative_devices[props.selectedDevice]?.temp_connect_status
						}
						temp={peri_data[props.serial_no]?.temp}
						temperQueryStatus={peri_data[props.serial_no]?.temperQueryStatus}
						isModeActive={checkIfAnyModeActive()}
					/>
				)}
			</PressableEx>
		</View>
	);
};

export default OnOffControl;
