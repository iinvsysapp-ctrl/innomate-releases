import React, { useEffect, useState, useReducer, useLayoutEffect } from "react";
import {
	dyn_version_check_API1,
	factoryResetAlert,
	find_divice_Name_index1,
	RedirectButtonFunc,
	router_credentials_update1,
	routerDetailsData_handler1,
	send_router_credentials1,
	settings_API_update_func1,
	SwitchButtonFunc1,
	updateRouterDetails1,
} from "../Application_Configuration_Modules/Utility_Layer/Settings_Helper";
import {
	View,
	Text,
	StyleSheet,
	SafeAreaView,
	ScrollView,
	TouchableOpacity,
	Platform,
	ActivityIndicator,
} from "react-native";
import ToggleSwitch from "toggle-switch-react-native";
import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
import { height, width, PADDING, MARGIN, Button_Text_Font } from "../config/theme";
import { AuthContext } from "../Store/context";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import EventEmitter from "react-native-eventemitter";
import SelectDropdown from "react-native-select-dropdown";
import { PRIMARY } from "../config/theme";
import { RouterCredentials } from "../Application_Configuration_Modules/Router_Module/routerOptions";
import LottieView from "lottie-react-native";
import { BlurView } from "@react-native-community/blur";
import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { elementProps } from "../helper/elementid";

import {
	DeviceConfigurationButtons,
	DeviceFactoryResetButton,
	dropdown,
} from "../Application_Configuration_Modules/Component_Layer/Settings/ReusableComponents/SettingsPageButtons";
import { PRODUCT_TYPE } from "../constants";
const PressableEx = withPreventDoubleClick(TouchableOpacity);

var infoLog = "[info] ";
var errorLog = "[err ] ";
var warningLog = "[warn] ";
var Js = "settings.js";
var router_fallback;
var perform = 0;

const Settings = ({ route, navigation }) => {
	//  const [energySaveLoading, setEnergySaveLoading] = useState(false);

	//  let deviceIndex = route.params;
	let deviceIndex =
		route.params.energySaveModeState || route.params.tempAutoONOFFState
			? route.params.selectedDevice
			: route.params;

	const { loginState, removeDevice, deviceStateUpdate, userDetailUpdate } =
		React.useContext(AuthContext);
	const { associative_devices, userDetails } = loginState;
	const [allDevices, setAllDevices] = useState(associative_devices);
	const [selectedDevice, setSelctedDevice] = useState("");
	const [selectedDeviceIndex, setSelctedDeviceIndex] = useState(deviceIndex);
	const [pairedDeviceName_Array, setPairedDeviceName_Array] = useState([]);
	const [pairedDeviceId_Array, setPairedDeviceId_Array] = useState([]);
	const [noOfDvicePaired, setNoOfDevicePaired] = useState("");
	const [loading, setLoading] = useState(false);
	const [loading1, setLoading1] = useState(false);
	const [, forceUpdate] = useReducer((x) => x + 1, 0);
	const { _id, firmwareAutoDownload, firmwareAutoUpload } =
		loginState.userToken == ""
			? loginState.guestDetails
				? loginState.guestDetails
				: {}
			: loginState.userDetails
			? loginState.userDetails
			: {};
	var deviceIDLocal = associative_devices[selectedDeviceIndex]?.serial_no;
	var transactionID = null;

	var removeDeviceData = {
		serial_no: deviceIDLocal,
		user_id: _id,
	};

	/**
	 * @description Handles the redirection process for a button by invoking the `RedirectButtonFunc` function.
	 * This function processes the updated data and manages device state updates, associative device data,
	 * and the selected device's information during the redirection operation.
	 *
	 * - Processes the updated data and triggers the redirection functionality.
	 * - Updates the device state, handles paired device information, and ensures proper selection of the device.
	 *
	 * @param {object} updatedData - The updated data used for the redirection process.
	 * @returns {void}
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 */

	const RedirectButtonFunc1 = (updatedData) => {
		RedirectButtonFunc(
			updatedData,
			deviceStateUpdate,
			associative_devices,
			deviceIDLocal,
			selectedDeviceIndex,
			pairedDeviceId_Array,
			selectedDevice ? selectedDevice : associative_devices[selectedDeviceIndex].serial_no
		);
	};

	/**
	 * @description Triggers a factory reset alert by invoking the `factoryResetAlert` function.
	 * This function processes device information, such as the list of all devices, device index,
	 * and selected device index, while managing device removal actions and associated data.
	 *
	 * - Initiates a factory reset process for the specified device.
	 * - Removes the device from the list and updates associated device states.
	 * - Synchronizes the device list, selected device index, and other related data.
	 *
	 * @returns {void}
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 */

	const factoryResetAlert1 = () => {
		factoryResetAlert(
			allDevices,
			deviceIndex,
			deviceIDLocal,
			associative_devices,
			selectedDeviceIndex,
			removeDevice,
			removeDeviceData,
			navigation
		);
	};

	/**
	 * @description Updates application or device settings by invoking the `settings_API_update_func1` function.
	 * This function processes the provided update value to ensure settings are modified as required.
	 *
	 * - Handles the update of specific settings based on the provided value.
	 * - Invokes the underlying API function for applying the update.
	 *
	 * @param {any} updateValue - The value to update the settings with. Can be of any type based on the setting being updated.
	 * @returns {void}
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 */

	const settings_API_update_func = (updateValue) => {
		settings_API_update_func1(updateValue);
	};

	useLayoutEffect(() => {
		Energy_Redirect_Func();
	}, []);

	useEffect(() => {
		EventEmitter.on("routerDetails", routerDetailsData_handler);
		EventEmitter.on("routerDetailsUpdate", router_credentials_update);
		return () => {
			EventEmitter.off("routerDetails", routerDetailsData_handler);
			EventEmitter.off("routerDetailsUpdate", router_credentials_update);
		};
	}, []);

	useEffect(() => {
		dyn_version_check_API();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[8] + "4",
			`Data: ${JSON.stringify(associative_devices)}`
		);
	}, [route.params]);

	useEffect(() => {
		async function effectAsync() {
			await find_divice_Name_index();
		}
		effectAsync();
	}, [selectedDeviceIndex]);

	const Energy_Redirect_Func = () => {
		if (route.params && route.params?.energySaveModeState) {
			setLoading1(true);
			let toggle_Value = String(
				associative_devices[selectedDeviceIndex]?.energy_config_mode || "0"
			);
			// Navigate directly to Energy_Savings page with correct props

			setTimeout(() => {
				navigation.navigate("Energy_Saving", {
					updateFunc: RedirectButtonFunc1, // This is the function the Energy_Savings page needs
					currentDeviceIndex: selectedDeviceIndex,
					pageDataKey: "Energy_Saving",
					toggleValue: toggle_Value,
					currentToggleState: toggle_Value,
					pop_esm: true,
				});
				// setLoading1(false);
			}, 350);
		} else if (route.params && route.params?.tempAutoONOFFState) {
			setLoading1(true);
			let toggle_Value = String(
				associative_devices[selectedDeviceIndex]?.auto_onoff_enable || "0"
			);
			// Navigate directly to Energy_Savings page with correct props

			setTimeout(() => {
				navigation.navigate("UsageLimit", {
					updateFunc: RedirectButtonFunc1, // This is the function the Energy_Savings page needs
					currentDeviceIndex: selectedDeviceIndex,
					pageDataKey: "AutoONtemperature",
					toggleValue: toggle_Value,
					currentToggleState: associative_devices[selectedDeviceIndex]?.auto_onoff_enable,
					currentValue: associative_devices[selectedDeviceIndex]?.high_temp_thrs,
					currentValue1: associative_devices[selectedDeviceIndex]?.low_temp_thrs,
					label: "AutoONtemperature",
					ElementProps1: "DeviceSetting_AutoONtemperature",
					ElementProps2: "DeviceSetting_AutoONtemperature_Icon",
					pop_esm: true,
				});
				// setLoading1(false);
			}, 350);
		}
	};

	/**
	 * @description Updates router details by invoking the `updateRouterDetails1` function.
	 * This function processes the provided data and ensures the device state is updated,
	 * while also triggering a forced UI update if necessary.
	 *
	 * - Updates router details using the provided data.
	 * - Ensures the device state remains synchronized with the latest details.
	 * - Utilizes a force update mechanism to refresh the UI.
	 *
	 * @param {object} data - The router details data to be updated.
	 * @returns {void}
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 */
	const updateRouterDetails = (data) => {
		updateRouterDetails1(data, deviceStateUpdate, forceUpdate);
	};

	/**
	 * @description Processes and handles router details data by invoking the `routerDetailsData_handler1` function.
	 * This function manages the provided data while updating device states, managing the list of all devices,
	 * and controlling the loading state.
	 *
	 * - Processes incoming router details and ensures device state synchronization.
	 * - Updates the list of devices and manages loading status during the operation.
	 *
	 * @param {object} data - The router details data to be processed.
	 * @returns {void}
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 */

	const routerDetailsData_handler = (data) => {
		routerDetailsData_handler1(
			data,
			deviceStateUpdate,
			allDevices,
			setLoading,
			associative_devices,
			selectedDeviceIndex,
			true
		);
	};

	/**
	 * @description Checks the dynamic version of a device by invoking the `dyn_version_check_API1` function.
	 * This function utilizes device state updates, associative device data, and the selected device index
	 * to ensure the current version aligns with the expected configuration.
	 *
	 * - Handles version verification for dynamically managed devices.
	 * - Updates the state and associative data for the selected device index.
	 *
	 * @returns {void}
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 */
	const dyn_version_check_API = () => {
		dyn_version_check_API1(deviceStateUpdate, associative_devices, selectedDeviceIndex);
	};

	/**
	 * @description Finds the name and index of a device by invoking the `find_divice_Name_index1` function.
	 * This function processes the list of all devices and updates relevant states, such as the number of paired devices,
	 * paired device names, IDs, and the selected device index.
	 *
	 * - Iterates through the list of devices to determine the paired devices.
	 * - Updates state variables for device pairing and selection.
	 * - Synchronizes the selected device information and its index.
	 *
	 * @returns {void}
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 */

	const find_divice_Name_index = () => {
		find_divice_Name_index1(
			allDevices,
			setNoOfDevicePaired,
			setPairedDeviceName_Array,
			setPairedDeviceId_Array,
			setSelctedDevice,
			setSelctedDeviceIndex,
			selectedDeviceIndex
		);
	};

	/**
	 * @description Handles the functionality of a switch button by invoking the `SwitchButtonFunc1` function.
	 * This function processes the provided data and updates the device state, using additional parameters such as
	 * view ID, element ID, and device-specific information.
	 *
	 * - Accepts updated data along with optional view and element IDs.
	 * - Ensures the current device state is synchronized and updated as necessary.
	 * - Handles interactions between devices, associative device states, and local device information.
	 *
	 * @param {object} updatedData - The updated data to be processed for the switch button action.
	 * @param {string} [viewId="44"] - Optional view identifier; defaults to "44" if not provided.
	 * @param {string} [elementId="33"] - Optional element identifier; defaults to "33" if not provided.
	 * @returns {void}
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 */

	const SwitchButtonFunc = (updatedData, viewId = "44", elementId = "33") => {
		SwitchButtonFunc1(
			updatedData,
			(viewId = "44"),
			(elementId = "33"),
			allDevices,
			selectedDeviceIndex,
			deviceStateUpdate,
			associative_devices,
			deviceIDLocal
		);
	};

	saveConsole("associative", associative_devices);

	/**
	 * @description Sends router credentials by calling the `send_router_credentials1` function.
	 * This function handles the process of passing the provided data to the underlying logic
	 * while managing the state for all devices and the loading indicator.
	 *
	 * - The function receives user-defined data and ensures it is processed with the current list of devices.
	 * - It updates the loading state during the operation for better UI feedback.
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 *
	 * @param {object} datas - The data object containing router credentials to be sent.
	 * @returns {void}
	 */

	const send_router_credentials = (datas) => {
		send_router_credentials1(
			datas,
			allDevices,
			setLoading,
			forceUpdate,
			associative_devices,
			selectedDeviceIndex
		);
	};

	/**
	 * @description Updates the router credentials by invoking the `router_credentials_update1` function.
	 * It handles the device communication status, updates device states, manages loading indicators,
	 * and sets the state for all devices. This function acts as a centralized point for managing router
	 * credential updates.
	 *
	 * - The function receives multiple parameters for state management and updates.
	 * - It ensures smooth synchronization of communication status and device information.
	 *
	 * @copyright
	 * Last modified 04/12/2024 Muthu Selvam
	 *
	 * @param {object} communicationStatusData - Data object containing the current communication status.
	 * @param {function} deviceStateUpdate - Callback function to update a specific device's state.
	 * @param {function} setAllDevices - State updater function to manage the list of all devices.
	 * @param {function} setLoading - State updater function to manage the loading state.
	 * @param {array} allDevices - An array of all devices being managed.
	 * @returns {void}
	 */

	const router_credentials_update = (communicationStatusData) => {
		router_credentials_update1(
			communicationStatusData,
			deviceStateUpdate,
			setAllDevices,
			setLoading,
			allDevices,
			selectedDeviceIndex,
			true
		);
	};

	const DeviceConfigurationButtonsItem = () => {
		let desicsioned_Data;
		switch (PRODUCT_TYPE) {
			case "0":
				desicsioned_Data = DeviceConfigurationButtonsData2;
				break;
			case "1":
				desicsioned_Data = DeviceConfigurationButtonsData3;
				break;
			case "6":
				desicsioned_Data = DeviceConfigurationButtonsData1;
				break;
			default:
				desicsioned_Data = DeviceConfigurationButtonsData2;
				break;
		}
		return desicsioned_Data;
	};

	const DeviceConfigurationButtonsData1 = [
		{
			PageName: "UsageLimit",
			PageDataKey: "lowVoltageConfig",
			CurrentToggleState: associative_devices[selectedDeviceIndex]?.enable_low_volt,
			CurrentValue: associative_devices[selectedDeviceIndex]?.low_volt_thrs,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_highVoltageConfig",
			ElementProps2: "DeviceSetting_highVoltageConfig_Arrow ",
			label: "lowVoltageConfig",
		},

		{
			PageName: "UsageLimit",
			PageDataKey: "highVoltageConfig",
			CurrentToggleState: associative_devices[selectedDeviceIndex]?.enable_high_volt,
			CurrentValue: associative_devices[selectedDeviceIndex]?.high_volt_thrsh,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_AutoONtemperature",
			ElementProps2: "DeviceSetting_AutoONtemperature_Arrow ",
			label: "highVoltageConfig",
		},
		{
			PageName: "UsageLimit",
			PageDataKey: "heatingDurationOn",
			CurrentValue: associative_devices[selectedDeviceIndex]?.heating_dur_usg_limit,
			CurrentValue1: associative_devices[selectedDeviceIndex]?.infinityOn_Toggle,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_DurationforON",
			ElementProps2: "DeviceSetting_DurationforON_Icon",
			label: "heatingDurationUsageLimitOn",
		},
		{
			PageName: "UsageLimit",
			PageDataKey: "AutoONtemperature",
			CurrentToggleState: associative_devices[selectedDeviceIndex]?.auto_onoff_enable,
			CurrentValue: associative_devices[selectedDeviceIndex]?.high_temp_thrs,
			CurrentValue1: associative_devices[selectedDeviceIndex]?.low_temp_thrs,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_AutoONtemperature",
			ElementProps2: "DeviceSetting_AutoONtemperature_Icon",
			label: "AutoONtemperature",
		},
		{
			PageName: "Energy_Saving",
			PageDataKey: "Energy_Saving",
			ToggleValue: String(associative_devices[selectedDeviceIndex]?.energy_config_mode),
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_energysaving",
			ElementProps1: "DeviceSetting_energysaving_Icon",
			label: "Energy_Saving",
		},
	];
	const DeviceConfigurationButtonsData2 = [
		{
			PageName: "UsageLimit",
			PageDataKey: "lowVoltageConfig",
			CurrentToggleState: associative_devices[selectedDeviceIndex]?.enable_low_volt,
			CurrentValue: associative_devices[selectedDeviceIndex]?.low_volt_thrs,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_highVoltageConfig",
			ElementProps2: "DeviceSetting_highVoltageConfig_Arrow ",
			label: "lowVoltageConfig",
		},

		{
			PageName: "UsageLimit",
			PageDataKey: "highVoltageConfig",
			CurrentToggleState: associative_devices[selectedDeviceIndex]?.enable_high_volt,
			CurrentValue: associative_devices[selectedDeviceIndex]?.high_volt_thrsh,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_AutoONtemperature",
			ElementProps2: "DeviceSetting_AutoONtemperature_Arrow ",
			label: "highVoltageConfig",
		},

		{
			PageName: "UsageLimit",
			PageDataKey: "heatingDurationOn",
			CurrentValue: associative_devices[selectedDeviceIndex]?.heating_dur_usg_limit,
			CurrentValue1: associative_devices[selectedDeviceIndex]?.infinityOn_Toggle,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_DurationforON",
			ElementProps2: "DeviceSetting_DurationforON_Icon",
			label: "heatingDurationUsageLimitOn",
		},
	];
	const DeviceConfigurationButtonsData3 = [
		{
			PageName: "UsageLimit",
			PageDataKey: "lowVoltageConfig",
			CurrentToggleState: associative_devices[selectedDeviceIndex]?.enable_low_volt,
			CurrentValue: associative_devices[selectedDeviceIndex]?.low_volt_thrs,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_highVoltageConfig",
			ElementProps2: "DeviceSetting_highVoltageConfig_Arrow ",
			label: "lowVoltageConfig",
		},

		{
			PageName: "UsageLimit",
			PageDataKey: "highVoltageConfig",
			CurrentToggleState: associative_devices[selectedDeviceIndex]?.enable_high_volt,
			CurrentValue: associative_devices[selectedDeviceIndex]?.high_volt_thrsh,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_AutoONtemperature",
			ElementProps2: "DeviceSetting_AutoONtemperature_Arrow ",
			label: "highVoltageConfig",
		},

		{
			PageName: "UsageLimit",
			PageDataKey: "heatingDurationOn",
			CurrentValue: associative_devices[selectedDeviceIndex]?.heating_dur_usg_limit,
			CurrentValue1: associative_devices[selectedDeviceIndex]?.infinityOn_Toggle,
			CurrentDeviceIndex: selectedDeviceIndex,
			UpdateFunc: RedirectButtonFunc1,
			ElementProps1: "DeviceSetting_DurationforON",
			ElementProps2: "DeviceSetting_DurationforON_Icon",
			label: "heatingDurationUsageLimitOn",
		},
		// {
		//  PageName: "UsageLimit",
		//  PageDataKey: "AutoONtemperature",
		//  CurrentToggleState: associative_devices[selectedDeviceIndex]?.auto_onoff_enable,
		//  CurrentValue: associative_devices[selectedDeviceIndex]?.high_temp_thrs,
		//  CurrentValue1: associative_devices[selectedDeviceIndex]?.low_temp_thrs,
		//  CurrentDeviceIndex: selectedDeviceIndex,
		//  UpdateFunc: RedirectButtonFunc1,
		//  ElementProps1: "DeviceSetting_AutoONtemperature",
		//  ElementProps2: "DeviceSetting_AutoONtemperature_Icon",
		//  label: "AutoONtemperature",
		// },
	];

	const DeviceFactoryResetButtonData = [
		{
			Title: "resetDevice",
			Description: "selectingResetDeviceWillFactoryResetDevice",
			ElementProps1: "DeviceSetting_resetDevice",
			ElementProps2: "DeviceSetting_resetDevice_Des",
			onPress: () =>
				factoryResetAlert1(
					allDevices,
					deviceIndex,
					deviceIDLocal,
					associative_devices,
					selectedDeviceIndex,
					removeDevice,
					removeDeviceData
				),
		},
	];

	if (loading1 === true) {
		return (
			<View
				style={{
					flex: 1,
					justifyContent: "center",
					alignItems: "center",
					//  backgroundColor: "rgba(0, 0, 0, .72)",
					backgroundColor: "#000",
				}}
			>
				<ActivityIndicator size="large" color={PRIMARY} />
				<Text style={{ color: "#fff", fontSize: 20, fontFamily: Button_Text_Font }}>
					{`Redirecting...`}
				</Text>
			</View>
		);
	}

	return (
		<SafeAreaView style={styles.accountscontainer}>
			<BackIcon title={Globalstrings.deviceSettings} onPress={() => navigation.goBack()} />
			{/* device dropdown and text */}
			<View style={{ marginHorizontal: "3%", marginTop: 30 }}>
				<Text {...elementProps("DeviceSetting_Selected_device")} style={styles.primaryText}>
					{Globalstrings.changesWillOnlyAppearForSelectedDevice}
				</Text>
			</View>

			<View {...elementProps("Setting_Selct_device_dropdown")} style={{ alignItems: "center" }}>
				<SelectDropdown
					// {...elementProps("DeviceSetting_Your_device")}
					renderDropdownIcon={dropdown}
					defaultButtonText={pairedDeviceName_Array[deviceIndex]}
					data={pairedDeviceName_Array}
					defaultValue={selectedDevice}
					rowTextStyle={styles.dropdownTextStyle}
					dropdownIconPosition="right"
					buttonTextStyle={styles.ButtonTextStyle}
					buttonStyle={styles.selectDropdownButtonStyle}
					onSelect={(selectedItem, itemIndex) => {
						setSelctedDevice(pairedDeviceId_Array[itemIndex]);
						setSelctedDeviceIndex(itemIndex);
					}}
				/>
			</View>

			{/* settings list  */}
			<ScrollView style={{ marginBottom: "10%" }} showsVerticalScrollIndicator={false}>
				{/* Analytics and usage */}
				<Text {...elementProps("DeviceSetting_Device_config")} style={styles.settingsGroupTitle}>
					{Globalstrings.analyticsAndUsage}
				</Text>
				<View style={styles.buttonGroupView}>
					{DeviceConfigurationButtonsItem().map((value, index) => (
						<DeviceConfigurationButtons key={index} {...value} />
					))}

					{/* Led Quit Mode  */}

					<View style={styles.buttonGroupView}>
						<PressableEx
							{...elementProps("overall_view_LED_toggle")}
							style={styles.switchButtonStyle}
							activeOpacity={0.1}
							android_ripple={{ color: "#101010", borderless: false }}
						>
							<Text
								{...elementProps("DeviceSetting_LEDQuietMode")}
								style={styles.switchButtonTextStyle}
							>
								{/* {Globalstrings.ScheduleOverrideForAutoOFF} */}
								{Globalstrings.LEDQuietMode}
							</Text>
							<View {...elementProps("DeviceSettings_LED_toggle")} style={styles.switchIconViewStyle}>
								<ToggleSwitch
									{...elementProps("settingDevice_toggle_switch")}
									onColor={PRIMARY}
									offColor="#000"
									size="medium"
									circleColor="#282828"
									thumbOnStyle={{ backgroundColor: "#000" }}
									thumbOffStyle={{ backgroundColor: PRIMARY }}
									isOn={associative_devices[selectedDeviceIndex]?.dev_led_quiet_mode}
									onToggle={(e) => {
										SwitchButtonFunc({
											Key: "dev_led_quiet_mode",
											ToggleData: e,
										});
									}}
								/>
							</View>
						</PressableEx>
					</View>
				</View>
				{/* Factory reset settings */}

				<Text
					{...elementProps("DeviceSetting_DeviceFactoryReset")}
					style={styles.settingsGroupTitle}
				>
					{Globalstrings.DeviceFactoryReset}
				</Text>

				{DeviceFactoryResetButtonData.map((value, index) => (
					<DeviceFactoryResetButton key={index} {...value} />
				))}

				{/* Router Details */}
				<Text {...elementProps("DeviceSetting_routerDetails")} style={styles.settingsGroupTitle}>
					{Globalstrings.rotuerDetails}
				</Text>
				<View style={styles.buttonGroupView}>
					<RouterCredentials
						allDevices={associative_devices[selectedDeviceIndex]}
						router_info={send_router_credentials}
						setLoading={setLoading}
					/>
				</View>
				{/* <Text
					{...elementProps("DeviceSetting_SERVERFIRMWAREUPDATE")}
					style={styles.settingsGroupTitle}
				>
					{Globalstrings.SERVERFIRMWAREUPDATE}
				</Text>
				<View style={styles.buttonGroupView}>
					<PressableEx
						style={styles.switchButtonStyle}
						activeOpacity={0.1}
						android_ripple={{ color: "#101010", borderless: false }}
					>
						<Text
							{...elementProps("DeviceSetting_FirmwareUpdate")}
							style={styles.switchButtonTextStyle}
						>
							{Globalstrings.serverOTA_Config}
						</Text>
						<View
							style={styles.switchIconViewStyle}
							{...elementProps("DeviceSetting_AddRouter_Switch")}
						>
							<ToggleSwitch
								onColor={PRIMARY}
								offColor="#000"
								size="medium"
								circleColor="#282828"
								thumbOnStyle={{ backgroundColor: "#000" }}
								thumbOffStyle={{ backgroundColor: PRIMARY }}
								isOn={associative_devices[selectedDeviceIndex]?.svr_ota}
								onToggle={(e) => {
									SwitchButtonFunc({ Key: "ServerOTA", ToggleData: e });
								}}
							/>
						</View>
					</PressableEx>
				</View> */}
			</ScrollView>
			{loading && (
				<>
					<BlurView
						style={{
							zIndex: 3,
							position: "absolute",
						}}
						blurAmount={5}
						overlayColor={"rgba(0, 0, 0, .72)"}
						reducedTransparency
						FallbackColor="black"
					/>
					<View
						style={{
							flex: 1,
							position: "absolute",
							justifyContent: "center",
							alignItems: "center",
							alignSelf: "center",
							zIndex: 4,
							paddingTop: Platform.OS == "android" ? 0 : "90%",
						}}
					>
						<LottieView
							style={{
								width: Platform.OS == "android" ? 500 : 100,
								height: Platform.OS == "android" ? height : 150,
							}}
							source={require("../Application_Configuration_Modules/commonAssets/lottie/sync.json")}
							autoPlay
							resizeMode="contain"
						/>
					</View>
				</>
			)}
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	profile: {
		borderRadius: 25,
		backgroundColor: "#202020",
		justifyContent: "space-evenly",
		marginTop: 10,
	},
	accountscontainer: {
		flex: 1,
		marginHorizontal: 3,
	},
	pickerStyle: {
		borderWidth: 1,
		borderColor: "rgba(255,255, 255, 0.3)",
		width: "90%",
		margin: "5%",
		color: "#fff",
		borderRadius: 10,
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		paddingHorizontal: 10,
		backgroundColor: "#202020",
	},
	containerStyle: {
		width: "90%",
		margin: "5%",
	},
	listItemContainerStyle: {},

	dropdownTextStyle: {
		textAlign: "left",
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		fontWeight: "bold",
		flexDirection: "column",
		justifyContent: "space-evenly",
		color: "black",
	},
	ButtonTextStyle: {
		textAlign: "left",
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		flexDirection: "column",
		justifyContent: "space-evenly",
		color: "#fff",
	},
	child: {
		flexDirection: "row-reverse",
		alignItems: "flex-end",
		flex: 1,
		left: 20,
		marginHorizontal: 30,
	},
	selectDropdownButtonStyle: {
		width: "90%",
		borderRadius: 10,
		margin: "3%",
		paddingHorizontal: 10,
		borderWidth: 1,
		borderColor: "rgba(255,255, 255, 0.3)",
		backgroundColor: "#202020",
	},
	primaryText: {
		fontFamily: "ApercuPro-Regular",
		fontSize: 15,
		color: "#fff",
	},
	settingsGroupTitle: {
		color: "teal",
		fontFamily: "ApercuPro-Medium",
		textAlign: "left",
		fontSize: 15,
		left: 15,
		marginTop: 10,
	},
	buttonGroupView: {
		flexDirection: "column",
		borderRadius: 25,
		backgroundColor: "#202020",
		margin: 2,
		marginTop: 10,
	},
	buttonSecondaryView: {
		flexDirection: "row",
		justifyContent: "space-between",
	},
	buttonViewStyle: {
		width: width,
		paddingVertical: 10,
		paddingRight: 15,
		flexDirection: "row",
		justifyContent: "space-between",
		// backgroundColor:"red"
	},
	buttonTitleText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		color: "white",
		marginLeft: 15,
		marginVertical: 5,
	},
	buttonDiscriptionText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 13,
		color: "#9A9A9B",
		marginHorizontal: 15,
		paddingBottom: 5,
		bottom: 6,
	},
	iconViewStyle: {
		flexDirection: "row",
		justifyContent: "flex-end",
	},
	switchIconViewStyle: {
		flexDirection: "row-reverse",
		// alignItems: "flex-end",
		flex: 1,
		left: 20,
		marginHorizontal: 30,
		// justifyContent:'center'
	},
	switchButtonStyle: {
		borderBottomWidth: 0,
		borderBottomColor: "rgba(255,255,255,0.2)",
		paddingVertical: 10,
		color: "grey",
		flexDirection: "row",
	},
	switchButtonTextStyle: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		color: "white",
		marginLeft: 15,
		marginVertical: 5,
		width: "70%",
	},
	discriptionButtonViewStyle: {
		borderRadius: 25,
		width: width,
		paddingVertical: 15,
		margin: 0,
		color: "grey",
	},
	discriptionButtonPrimaryText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		color: "white",
		marginLeft: 15,
		marginVertical: 5,
	},
	discriptionButtonSecondaryText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 13,
		color: "#9A9A9B",
		marginLeft: 15,
		// marginVertical: 0,
		bottom: 7,
		width: width - PADDING * 4 - MARGIN * 4,
		marginTop: 10,
	},
	overView: {
		justifyContent: "center",
	},
});
export default Settings;
