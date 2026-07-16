import React, { useState, useEffect, useCallback, useRef } from "react";
import {
	View,
	ScrollView,
	StyleSheet,
	Text,
	BackHandler,
	Platform,
	Image,
	SafeAreaView,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { AuthContext } from "../../Store/context";
import SettingsItem from "./settingsComponents/SettingsItem";
import CustomModal from "./settingsComponents/CustomModal";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import { PRODUCT_TYPE } from "../../constants";
import {
	setEntered_SSID,
	setRouter_status,
	elementProps,
	saveConsole,
	setTransaction_info,
	setFactoryParams,
	DialogService,
} from "@packages/shared";

import { FONT_FAMILY_BOLD, height, SECONDARY } from "../../config/theme";
import { paringLocation_enable } from "../../Application_Configuration_Modules/Pairing_Communication_Module/helper/permission";
import { router_connection_details_new } from "../../Application_Configuration_Modules/Pairing_Communication_Module/Worker_module/Wifi_manager";
import ConnectionHandler from "../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication";
import { BLE } from "../../Application_Configuration_Modules/Pairing_Communication_Module/config/pairingConfig";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../../Application_Configuration_Modules/commonConfiguration/commonConstants";
import Entypo from "react-native-vector-icons/Entypo";
import LottieView from "lottie-react-native";
import {
	send_router_credentials1,
	sendFactoryResetData,
} from "../../Application_Configuration_Modules/Utility_Layer/Settings_Helper";
import EventEmitter from "react-native-eventemitter";
import { useResponsive, wpFromPx } from "../../config/responsiveConvert";
import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
import { remove_device_func_panel } from "../../Application_Configuration_Modules/Utility_Layer/home_helper";
import { hasEmoji } from "../../Application_Configuration_Modules/Utility_Layer/helperFunction";
import HeaderComponent from "../../components/header_component";
import { MARGIN, useTheme } from "@packages/shared/theme";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";
import ProvideInternetPopUp from "../../components/ProvideInternetPopUp";

// ─── Settings list per product type ────────────────────────────────────────────
// PRODUCT_TYPE "5" → Innomate: high/low voltage, time zone, energy monitor, remove/reset
// PRODUCT_TYPE "6" → Szephyr : all of the above + temperature ON/OFF + energy saving + LED quiet mode

const BASE_SETTINGS = [
	{ id: "4", title: "Time Zone Configuration", type: "arrowIcon" },
	// { id: "4", title: "Real-time Monitor", type: "arrowIcon" },
	// { id: "5", title: "Remove Device", type: "None" },
	// { id: "6", title: "Reset Device", type: "None" },
];
const THERMO_SETTINGS = [
	{ id: "4", title: "Time Zone Configuration", type: "arrowIcon" },
	// { id: "4", title: "Real-time Monitor", type: "arrowIcon" },
	// { id: "5", title: "Remove Device", type: "None" },
	// { id: "6", title: "Reset Device", type: "None" },
];

const REMOVE_RESET_SETTINGS = [
	{ id: "5", title: "Remove Device", type: "None" },
	{ id: "6", title: "Reset Device", type: "None" },
];

const SZEPHYR_EXTRA_SETTINGS = [
	{ id: "7", title: "Temperature Based ON/OFF", type: "arrowIcon" },
	{ id: "8", title: "Energy Saving", type: "arrowIcon" },
	{ id: "9", title: "LED Quiet Mode", type: "toggleIcon" },
];

const THREE_PHASE_SETTINGS = [
	{ id: "10", title: "Phase No Load & Phase Reverse Detection", type: "arrowIcon" },
	{ id: "11", title: "Phase Load Threshold", type: "arrowIcon" },
	{ id: "12", title: "Dry Run Protection", type: "arrowIcon" },
	{ id: "13", title: "Time Zone Configuration", type: "arrowIcon" },
	// { id: "14", title: "Real-time Monitor", type: "arrowIcon" },
];

const getSettingsList = (product_id, hasEnergySwitch) => {
	const voltageSettings = hasEnergySwitch
		? [
				{ id: "1", title: "High Voltage Cutoff", type: "arrowIcon" },
				{ id: "2", title: "Low Voltage Cutoff", type: "arrowIcon" },
				{ id: "3", title: "Real-time Monitor", type: "arrowIcon" },
		  ]
		: [];

	const energyMonitoringSettings = hasEnergySwitch
		? [{ id: "3", title: "Real-time Monitor", type: "arrowIcon" }]
		: [];
	if (product_id == 6) {
		return [
			...voltageSettings,
			...BASE_SETTINGS,
			...SZEPHYR_EXTRA_SETTINGS,
			...REMOVE_RESET_SETTINGS,
		];
	} else if (product_id == 8) {
		return [...energyMonitoringSettings, ...THREE_PHASE_SETTINGS, ...REMOVE_RESET_SETTINGS];
	} else if (product_id == 9) {
		return [...voltageSettings, ...THERMO_SETTINGS, ...REMOVE_RESET_SETTINGS];
	}
	return [...voltageSettings, ...BASE_SETTINGS, ...REMOVE_RESET_SETTINGS];
};

const routerList = [
	{ id: "1", title: "Modify Router", type: "AddIcon" },
	{ id: "2", title: "Configured Router", type: "Text" },
];

const SettingsIndex = (props) => {
	const navigation = useNavigation();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { hpFromPx, rfFromPx } = useResponsive();
	const { loginState, removeDevice } = React.useContext(AuthContext);
	const { associative_devices } = loginState;
	const user_id = useSelector((state) => state.user_state.user_id);
	const { theme } = useTheme();

	const Access = props?.route?.params?.Access;
	const serial_no = props?.route?.params?.serial_no;
	const product_id = props?.route?.params?.product_id || null;
	const panelInfo = useSelector(
		(s) => s.deviceDetails_state?.panel_info[props?.route?.params?.serial_no],
	);
	const connectivity = useSelector(
		(s) => s.deviceStatus_state?.connection[serial_no]?.connection,
	);
	// const product_id = 6;

	const hasEnergySwitch =
		Array.isArray(panelInfo?.switches) &&
		panelInfo.switches.some((sw) => {
			const id = sw?.enrg_id;
			return (
				id != null && id != undefined && id != 0 && id != "0" && id != "" && id != "undefined"
			);
		});

	const [selectedSwitchboard, setSelectedSwitchboard] = useState("");
	const [toggle, setToggle] = useState(false);
	const [showResetAlert, setShowResetAlert] = useState(false);
	const [showRemoveAlert, setShowRemoveAlert] = useState(false);
	const [firmwareVersion, setFirmwareVersion] = useState("");

	const loaderIntervalRef = useRef(null);
	const [routerDetails, SetRouterDetails] = useState([
		{
			ssid: "",
			bssid: "",
			Password: "",
			showAddRouterAlert: false,
			wifiFrequency: null,
			checkbox: false,
			nullPassword: false,
			ssidEditable: false,
			action_cmd: 0,
			serial_no: selectedSwitchboard?.serial_no,
		},
	]);
	const [loading, setLoading] = useState(false);

	// Build the settings list once (product type won't change at runtime)
	const settingsList = getSettingsList(product_id, hasEnergySwitch);

	useEffect(() => {
		if (Array.isArray(associative_devices) && associative_devices.length > 0) {
			const index = associative_devices?.findIndex(
				(asso_device) => asso_device.serial_no == serial_no,
			);
			setSelectedSwitchboard(associative_devices[index]);
		} else {
			setSelectedSwitchboard("");
		}
	}, [associative_devices]);

	const startTimer = () => {
		loaderIntervalRef.current = setTimeout(() => {
			setLoading(false);
			clearTimeout(loaderIntervalRef.current);
		}, 30000);
	};

	useFocusEffect(
		useCallback(() => {
			const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
			return () => {
				backHandler.remove();
			};
		}, []),
	);

	useEffect(() => {
		if (Array.isArray(associative_devices) && associative_devices.length > 0) {
			setFirmwareVersion(selectedSwitchboard?.cur_firm_vrs || "");
		}
	}, [selectedSwitchboard]);

	const router_ssid_edit = (data) => {
		var routerTemp = routerDetails ? [...routerDetails] : [];
		routerTemp[0].ssid = data;
		SetRouterDetails(routerTemp);
	};

	const router_password_edit = (data) => {
		var routerTemp = routerDetails ? [...routerDetails] : [];
		routerTemp[0].Password = data;
		SetRouterDetails(routerTemp);
	};

	const renderImage = () => {
		return (
			<Image
				source={require("../../Application_Configuration_Modules/commonAssets/images/ios_wifiRouter_image.png")}
				style={{ width: 300, height: 150 }}
			/>
		);
	};

	const renderIcon = () => {
		return <Entypo name="info-with-circle" size={20} color={SECONDARY} />;
	};

	const modify_Router_Details = () => {
		if (Access == "1" || Access == null) {
			paringLocation_enable()
				.then((response) => {
					if (response) {
						router_connection_details_new()
							.then(async (state) => {
								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE[6],
									MODULE_NUMBER[8] + "43",
									`Data: ${JSON.stringify(state.details)}`,
								);
								if (state.details?.bssid && state.details?.ssid) {
									var routerTemp = routerDetails ? [...routerDetails] : [];
									routerTemp[0].ssid = state.details.ssid;
									routerTemp[0].bssid = state.details.bssid;
									routerTemp[0].showAddRouterAlert = true;
									routerTemp[0].status = "Router " + state.details.ssid + " found successfull";
									routerTemp[0].wifiFrequency =
										state.details.frequency != undefined
											? parseInt((state.details.frequency / 1000).toFixed(0))
											: 2;
									routerTemp[0].ssidEditable = true;
									routerTemp[0].action_cmd = 2;
									routerTemp[0].Password = "";
									routerTemp[0].checkbox = false;
									const hasEmojiInSSID =
										hasEmoji(state.details?.bssid) || hasEmoji(state.details?.ssid);
									if (!hasEmojiInSSID) {
										console.log("hasEmojiInSSIDDDDD");
										DialogService.show({
											model: 7,
											ispopup: false,
											title: Globalstrings.toProvideInternet,
											data: {
												desc: routerDetails[0].ssid,
												input2Plac: "Enter Password",
												input2Value: routerDetails[0].password,
												Image: Platform.OS === "ios" ? renderImage() : null,

												but2Text: "Submit",
												// checkBoxText: "Show Password",
												icon: renderIcon(),
												iconText: Globalstrings.wifiCantConnectDescP5,

												but1Func: () => {},
												but2Func: onEntering,
											},
											component: ProvideInternetPopUp,
										});
										setEntered_SSID(state.details.ssid);
										SetRouterDetails(routerTemp);
									} else {
										DialogService.show({
											model: 3,
											title: "Unable to connect",
											desc:
												"Wi-Fi networks with emoji names are not supported. Please rename the Wi-Fi network and try again.",
											but2Text: Globalstrings.ok,
											but2Func: () => {},
										});
									}
								} else {
									toastShow(Globalstrings.MakeSureThatRouterWifiConnectionExists);
								}
							})
							.catch((error) => {
								saveConsole("ERROR IN ROUTER CONNECTION", error, "", "");
							});
					}
				})
				.catch((error) => {
					saveConsole("ERROR IN LOCATION ACCESS", error, "", "");
				});
		} else {
			return toastShow("You don't have permission to modify these settings.");
		}
	};

	const setLoaderFunction = useCallback((data) => {
		setLoading(data);
		clearTimeout(loaderIntervalRef.current);
	}, []);

	useEffect(() => {
		const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
		EventEmitter.on("setting_loader", setLoaderFunction);
		return () => {
			backHandler.remove();
			EventEmitter.off("setting_loader", setLoaderFunction);
		};
	}, []);

	const backAction = useCallback(async () => {
		DialogService.hide();
		navigation.goBack();
		return true;
	}, []);

	const handleItemPress = (item) => {
		// const selectedDevice = associative_devices.find(
		// 	(dev) => (dev.Name || dev.name) === selectedSwitchboard?.name,
		// );
		// const selectedDeviceIndex = associative_devices?.findIndex(
		// 	(dev) => (dev.Name || dev.name) === selectedSwitchboard?.name,
		// );

		const selectedDeviceIndex = associative_devices?.findIndex(
			(dev) => dev.serial_no === serial_no,
		);
		const selectedDevice = associative_devices[selectedDeviceIndex];

		const NO_CONNECTIVITY_REQUIRED = ["Remove Device", "Modify Router", "Configured Router"];
		if (!NO_CONNECTIVITY_REQUIRED.includes(item.title) && !connectivity) {
			toastShow("Connect with your device and try again");
			return;
		}

		switch (item.title) {
			case "High Voltage Cutoff":
				navigation.navigate("SettingConfiguration", {
					voltageType: "HighVoltage",
					enable_high_volt: selectedDevice?.enable_high_volt ?? 0,
					high_volt_thrsh: selectedDevice?.high_volt_thrsh ?? "",
					serial_no: selectedSwitchboard?.serial_no,
					selectedDeviceIndex,
					access: Access,
				});
				break;

			case "Low Voltage Cutoff":
				navigation.navigate("SettingConfiguration", {
					voltageType: "LowVoltage",
					enable_low_volt: selectedDevice?.enable_low_volt ?? 0,
					low_volt_thrs: selectedDevice?.low_volt_thrs ?? "",
					serial_no: selectedSwitchboard?.serial_no,
					selectedDeviceIndex,
					access: Access,
				});
				break;

			case "Temperature Based ON/OFF":
				navigation.navigate("SettingConfiguration", {
					voltageType: "AutoONtemperature",
					currentToggleState: selectedDevice?.auto_onoff_enable ?? false,
					currentValue: selectedDevice?.high_temp_thrs ?? "",
					currentValue1: selectedDevice?.low_temp_thrs ?? "",
					serial_no: selectedSwitchboard?.serial_no,
					selectedDeviceIndex,
					access: Access,
				});
				break;

			// ── NEW: Energy Saving (Szephyr only) ──────────────────────────────
			case "Energy Saving":
				navigation.navigate("SettingConfiguration", {
					voltageType: "Energy_Saving",
					currentToggleState: selectedDevice?.energy_config_mode ?? 0,
					serial_no: selectedSwitchboard?.serial_no,
					selectedDeviceIndex,
					access: Access,
				});
				break;

			// ── NEW: LED Quiet Mode (Szephyr only) ─────────────────────────────
			case "LED Quiet Mode":
				navigation.navigate("SettingConfiguration", {
					voltageType: "LEDQuietMode",
					currentToggleState: selectedDevice?.dev_led_quiet_mode ?? false,
					serial_no: selectedSwitchboard?.serial_no,
					selectedDeviceIndex,
					access: Access,
				});
				break;

			case "Duration for ON": {
				const totalMinutes = selectedDevice?.heating_dur_usg_limit ?? 0;
				const hours = Math.floor(totalMinutes / 60);
				const minutes = totalMinutes % 60;
				navigation.navigate("SettingConfiguration", {
					voltageType: "DurationForOn",
					infinityOn_Toggle: selectedDevice?.infinityOn_Toggle ?? false,
					durationHours: hours.toString(),
					durationMinutes: minutes.toString(),
					selectedDeviceIndex,
					serial_no: selectedSwitchboard?.serial_no,
					access: Access,
				});
				break;
			}

			case "Reset Device":
				if (Access == null) {
					setShowResetAlert(true);
				} else {
					return toastShow("You don't have permission to modify these settings.");
				}
				break;

			case "Remove Device":
				if (Access == null) {
					setShowRemoveAlert(true);
				} else {
					return toastShow("You don't have permission to modify these settings.");
				}
				break;

			case "Modify Router":
				modify_Router_Details();
				break;

			case "Time Zone Configuration":
				navigation.navigate("SettingConfiguration", {
					voltageType: "Time Zone Configuration",
					selectedDeviceIndex,
					serial_no: selectedSwitchboard?.serial_no,
					access: Access,
				});
				break;

			// ── Three-phase device (product type 8) ──────────────────────────
			case "Phase No Load & Phase Reverse Detection":
				navigation.navigate("SettingConfiguration", {
					voltageType: "PhaseNoLoadReverse",
					selectedDeviceIndex,
					serial_no: selectedSwitchboard?.serial_no,
					motor_id: 0,
					access: Access,
				});
				break;

			case "Phase Load Threshold":
				navigation.navigate("SettingConfiguration", {
					voltageType: "PhaseLoadThreshold",
					selectedDeviceIndex,
					serial_no: selectedSwitchboard?.serial_no,
					motor_id: 0,
					access: Access,
				});
				break;

			case "Dry Run Protection":
				navigation.navigate("SettingConfiguration", {
					voltageType: "DryRunProtection",
					selectedDeviceIndex,
					serial_no: selectedSwitchboard?.serial_no,
					motor_id: 0,
					access: Access,
				});
				break;

			case "Real-time Monitor":
				navigation.navigate("SettingConfiguration", {
					voltageType: "Energy Monitor",
					serial_no: selectedSwitchboard?.serial_no,
					access: Access,
				});
				break;

			default:
				break;
		}
	};

	const retryDelay = (ms) => new Promise((res) => setTimeout(res, ms));

	const AbstractForceConnection = async (associative_singleDevice) => {
		switch (PRODUCT_TYPE) {
			case "5":
				setLoading(true);
				await ConnectionHandler.demolishConnection();
				await retryDelay(2000);
				ConnectionHandler.establishCommunication([associative_singleDevice], true);
				await retryDelay(20000);
				break;
			default:
				break;
		}
	};

	const AbstractForceServerConnection = async () => {
		switch (PRODUCT_TYPE) {
			case "5":
				setLoading(false);
				await ConnectionHandler.demolishConnection();
				await retryDelay(2000);
				ConnectionHandler.establishCommunication([...associative_devices], false);
				break;
			default:
				break;
		}
	};

	const onEntering = async () => {
		try {
			const hasEmojiInPassword = hasEmoji(routerDetails?.Password);
			if (hasEmojiInPassword) {
				return DialogService.show({
					model: 3,
					title: "Unable to connect",
					desc:
						"Wi-Fi networks with emoji passwords are not supported. Please change the Wi-Fi password and try again.",
					but2Text: Globalstrings.ok,
					but2Func: () => {},
				});
			}

			const selectedDeviceIndex = associative_devices?.findIndex(
				(dev) => (dev.Name || dev.name) === selectedSwitchboard?.name,
			);
			let currentConnection = ConnectionHandler.connectionStatus.get(
				associative_devices[selectedDeviceIndex]?.serial_no,
			);

			if (currentConnection != BLE) {
				await AbstractForceConnection(associative_devices[selectedDeviceIndex]);
				currentConnection = ConnectionHandler.connectionStatus.get(
					associative_devices[selectedDeviceIndex]?.serial_no,
				);
			}

			if (currentConnection == BLE) {
				setLoading(true);
				var routerTemp = routerDetails ? [...routerDetails] : [];
				routerTemp[0].showAddRouterAlert = false;

				send_router_credentials1(
					routerTemp[0],
					associative_devices,
					setLoading,
					"",
					associative_devices,
					selectedDeviceIndex,
					startTimer,
				);
				SetRouterDetails(routerTemp);

				setRouter_status({
					serial_no: associative_devices[selectedDeviceIndex]?.serial_no,
					state: 1,
				});
			} else {
				DialogService.show({
					model: 3,
					title: "Unable to connect",
					desc:
						"Please check that Bluetooth is ON and the device is ON. If both are ON, move closer to the device and try again.",
					but2Text: Globalstrings.ok,
					but2Func: () => {},
				});

				AbstractForceServerConnection();
			}
		} catch (err) {}
	};

	const hideResetDialog = () => {
		setShowResetAlert(false);
		setTransaction_info({});
		setFactoryParams({});
	};

	const handleRemoveItem = () => {
		if (Access == null) {
			setLoading(true);
			setShowRemoveAlert(false);
			remove_device_func_panel(
				{
					device_redirected: false,
					serial_no: serial_no,
					alertType: 0,
				},
				{},
				user_id,
				removeDevice,
			);
		} else {
			toastShow("You don't have access for this");
		}
	};

	const sendFactoryResetDataWrapper = () => {
		const selectedDeviceIndex = associative_devices?.findIndex(
			(dev) => (dev.Name || dev.name) == selectedSwitchboard?.name,
		);
		var removeDeviceData = {
			serial_no: associative_devices[selectedDeviceIndex]?.serial_no,
			user_id: user_id,
		};

		sendFactoryResetData(
			associative_devices,
			selectedDeviceIndex,
			associative_devices[selectedDeviceIndex]?.serial_no,
			associative_devices,
			associative_devices[selectedDeviceIndex]?.serial_no,
			removeDevice,
			removeDeviceData,
			navigation,
			hideResetDialog,
		);
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			overflow: "visible",
		},
		dropdownWrapper: {
			marginBottom: hpFromPx(isTablet ? 40 : 20),
		},
		dropdownLabel: {
			fontSize: rfFromPx(isTablet ? 22 : 16),
			color: theme.colors.textSecondary,
			marginBottom: hpFromPx(isTablet ? 20 : 12),
			fontFamily: FONT_FAMILY_BOLD,
		},
		content: {
			paddingBottom: 30,
		},
	});

	return (
		<SafeAreaView
			{...elementProps("settingsIndex_Container")}
			style={[styles.container, { backgroundColor: theme.colors.background }]}
		>
			<HeaderComponent
				onPressTrigger={() => {}}
				navigation={navigation}
				showMenu={false}
				toggleMenu={() => {}}
				title="Device Settings"
				menuItems={[]}
				showBack={true}
			/>

			{/* <HeaderComponent navigation={navigation} showMenu={true} title={"Device Settings"} /> */}
			<View
				style={{
					flex: 1,
					position: "relative",
					zIndex: 10,
					width: "100%",
					alignSelf: "center",
					paddingHorizontal: isTablet ? TAB_SCREEN_PADDING : wpFromPx(MOBILE_SCREEN_PADDING),
				}}
			>
				<ScrollView
					contentInsetAdjustmentBehavior="never"
					keyboardShouldPersistTaps="handled"
					style={{ flex: 1 }}
					contentContainerStyle={styles.content}
				>
					<Text
						style={[
							styles.dropdownLabel,
							{
								marginTop: hpFromPx(MARGIN),
							},
						]}
					>
						All Settings
					</Text>
					{settingsList.map((item, index) => (
						<SettingsItem
							key={item.id}
							item={item}
							onPress={() => handleItemPress(item)}
							toggle={toggle}
							setToggle={setToggle}
							isFirst={index === 0}
							isLast={index === settingsList.length - 1}
							currentSwitchboard={selectedSwitchboard?.name}
							associative_devices={associative_devices}
						/>
					))}
					<Text
						style={[
							styles.dropdownLabel,
							{
								marginTop: hpFromPx(30),
							},
						]}
					>
						Router Settings
					</Text>
					{routerList.map((item, index) => (
						<SettingsItem
							key={item.id}
							item={item}
							onPress={() => handleItemPress(item)}
							toggle={toggle}
							setToggle={setToggle}
							isFirst={index === 0}
							isLast={index === routerList.length - 1}
							currentSwitchboard={selectedSwitchboard?.name}
							associative_devices={associative_devices}
						/>
					))}
				</ScrollView>
			</View>
			<Text style={{ textAlign: "center", paddingVertical: 10, color: app_theme.text }}>
				Firmware Version : {firmwareVersion}
			</Text>
			<CustomModal
				visible={showResetAlert}
				onClose={() => setShowResetAlert(false)}
				onConfirm={() => {
					sendFactoryResetDataWrapper();
				}}
				title="Device Factory Reset"
				message="Clicking 'Reset' will delete data for the selected device. Do you want to reset your device?"
				confirmText="Reset"
				cancelText="Cancel"
			/>
			<CustomModal
				visible={showRemoveAlert}
				onClose={() => setShowRemoveAlert(false)}
				onConfirm={() => {
					handleRemoveItem();
				}}
				title="Remove Device"
				message="Are you sure you want to remove this device from your account?"
				confirmText="Remove"
				cancelText="Cancel"
			/>

			{loading && (
				<>
					<View
						style={{
							position: "absolute",
							top: 0,
							left: 0,
							right: 0,
							bottom: 0,
							backgroundColor: "rgba(0,0,0,0.3)",
							zIndex: 1000,
						}}
					/>
					<View
						style={{
							flex: 1,
							position: "absolute",
							justifyContent: "center",
							alignItems: "center",
							alignSelf: "center",
							zIndex: 1001,
							paddingTop: Platform.OS == "android" ? 0 : "90%",
						}}
					>
						<LottieView
							style={{
								width: Platform.OS == "android" ? 500 : 100,
								height: Platform.OS == "android" ? height : 150,
							}}
							source={require("lottieAssets/sync1.json")}
							autoPlay
							resizeMode="contain"
						/>
					</View>
				</>
			)}
		</SafeAreaView>
	);
};

export default SettingsIndex;
