import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import {
	Image,
	ImageBackground,
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	Vibration,
	ActivityIndicator,
	Animated,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { AuthContext } from "../../Store/context";
import NetworkErrorScreen from "../../Application_Configuration_Modules/Component_Layer/NoInternet/no_internet_component";
import EditIconSVG from "../../assets/Svg/edit_svg";
import { FONT_FAMILY_REGULAR, height, PRIMARY, PRIMARY_COLOR } from "../../config/theme";
import HeaderComponent from "../../components/header_component";
import LinearGradient from "react-native-linear-gradient";
import { BASEURL } from "../../Application_Configuration_Modules/api/base_url";
import SettingIconSVG from "../../assets/Svg/SettingsIconSVG";
import SwitchToggle from "react-native-switch-toggle";

import {
	appEventEmitter,
	CircleEnergyIcon,
	getAllDeviceList,
	getDeviceDataAPI,
	getDeviceInstallation,
	getRouterdetails,
	IR_ControlSvg,
	KebabMenuIcon,
	MotionSensor_SVG,
	MultiSensor_SVG,
	periodic_data_update2_ProuctType_five,
	reset_periodic_electrical_data1_ProductType_five,
	setAllDevicesList,
	setLocation_Id,
	setRouterdetails,
	settingsUpdateFromDevice,
	TemperatureIcon,
	WaterTank_SVG,
	elementProps,
	queryPeriodic,
	store,
	removeDeviceLoader,
	removeOnOff,
	resetConnection,
	saveConsole,
	queryMetricsData,
	socketioEmit_Events,
	DialogService,
	auto_OnOff_Temperature,
	isScheduleRunningNow,
	disableCurrentRunningSchedule,
	Globalstrings,
} from "@packages/shared";
import {
	binVersionNewAllUpdate,
	device_parameter_update1,
	dynamic_cert_sts_handler1,
	Energy_Saving_Update_Func1,
	remove_device_func_panel,
	setONPanel,
	user_control_params_update1,
} from "../../Application_Configuration_Modules/Utility_Layer/home_helper";
import { findIndexConfig } from "../../Application_Configuration_Modules/Logic_Layer/logicMethod";
import handler from "../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication";
import DisconnectedSVG from "../../Application_Configuration_Modules/commonAssets/svg/DisconnectedSVG";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import InverterIcon from "../../assets/Svg/Inverter";
import ButtonComponent from "../../components/btn_Component";
import { useResponsive } from "../../config/responsiveConvert";
import { sendMessage } from "../../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import Lock_SVG from "../../Application_Configuration_Modules/commonAssets/svg/lock_svg";
import {
	CONSOLE_MODE,
	MODULE_NUMBER,
} from "../../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { router_credentials_update1 } from "../../Application_Configuration_Modules/Utility_Layer/Settings_Helper";
import EventEmitter from "react-native-eventemitter";
import { energy_id_Param, threePhase_energy_id_Param, LIGHT_DIMMER } from "../../constants";
import ControlIcon_SVG from "../../Application_Configuration_Modules/Scheduler_Module/Components/controlSvg";
import FanControl_SVG from "../../Application_Configuration_Modules/Scheduler_Module/Components/fan_ControlSvg";
import { useTheme } from "@packages/shared/theme";
import {
	communicationStatusUpdate,
	updateCommuniation,
} from "../../Application_Configuration_Modules/commonFunctions/CallBack";
import { MOBILE_SCREEN_PADDING } from "../../utils/Utils";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import TroubleshootSVG from "../../assets/Svg/TroubleshootSVG";
import { destroyParticularClient } from "../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/tcpSocket/Socket";
import {
	Bin_Download_Msg_Handler,
	updated_firm_status_handler,
} from "../../Application_Configuration_Modules/OTA/binFileDownload";
import { getImage } from "../../helper/imageStorage";

const Switches_Screen = (props) => {
	const navigation = useNavigation();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { theme } = useTheme();

	const userState = useSelector((state) => state.user_state);
	// const [showMenu, setShowMenu] = useState(false);
	const [networkError, setNetworkError] = useState(false);
	const [loader, setLoader] = useState(true);
	const [loading, setLoading] = useState(false);
	const switchDataRef = useRef(null);

	const { Context_Socket_Establiment, deviceStateUpdate, removeDevice } =
		React.useContext(AuthContext);
	const dispatch = useDispatch();
	const listOfSwitch = props?.route?.params?.listOfDevice || [];
	const room_id = props?.route?.params?.room_id || null;
	const Access = props?.route?.params?.Access || null;
	const serial_no = props?.route?.params?.serial_no || "";

	const product_id = props?.route?.params?.listOfDevice?.[0]?.product_id || null;
	const devIndex = findIndexConfig(listOfSwitch, serial_no);
	const setlistOfDevices = props?.route?.params?.setlistOfDevices || null;
	const [allDevices, setAllDevices] = useState(listOfSwitch);
	const [listofSwithces, setListOfSwitches] = useState(
		() => panelInfo?.switches ?? listOfSwitch,
	);
	const user_id = useSelector((state) => state.user_state.user_id);
	const [imageData, setImageData] = useState({});
	const [localUri, setLocalUri] = useState(null);

	const deviceName = panelInfo?.name ?? listOfSwitch[0]?.name;
	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection?.[serial_no]?.connection,
	);
	const panelInfo = useSelector((state) => state.deviceDetails_state?.panel_info[serial_no]);

	const listOfSwitches =
		panelInfo?.switches?.length > 0 ? panelInfo.switches : listOfSwitch?.[0]?.switches ?? [];
	const loading_status = useSelector(
		(state) => state.deviceStatus_state?.deviceLoader?.[serial_no],
	);
	const onOffStatus = useSelector((state) => state.deviceStatus_state.onOffState?.[serial_no]);
	const settingsDetails = useSelector(
		(state) => state.settings_state.settings_data?.[serial_no],
	);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	// const fetchAndSendData = async (enrg_id, serial_no, node_type = 1) => {
	// 	try {
	// 		let enrg_desired_ID =
	// 			product_id == "6" || product_id == "1"
	// 				? 1
	// 				: node_type == 4
	// 				? threePhase_energy_id_Param[enrg_id] || threePhase_energy_id_Param[1]
	// 				: energy_id_Param[enrg_id] || energy_id_Param[0];
	// 		const { frame, trancact, data } = await queryPeriodic(
	// 			enrg_desired_ID,
	// 			product_id,
	// 			node_type,
	// 		);
	// 		sendMessage(frame, serial_no, undefined, undefined, undefined, 47, trancact, data);
	// 	} catch (error) {
	// 		saveConsole(
	// 			"fetchAndSendData Error",
	// 			{ enrg_id, serial_no, node_type, error: error.message },
	// 			"",
	// 			"",
	// 		);
	// 	}
	// };

	// const toggleMenu = () => setShowMenu((prev) => !prev);

	const handleSwitch = async (item) => {
		// const device = listOfSwitch[0];
		const alldevice = getAllDeviceList();
		const selectedDeviceIndex = alldevice?.findIndex((dev) => dev.serial_no === serial_no);
		saveConsole(
			"switch screen handleSwitch func",
			JSON.stringify(alldevice),
			selectedDeviceIndex,
		);
		let index = findIndexConfig(listOfSwitch, serial_no);
		if (alldevice[selectedDeviceIndex]?.app_id > 0) {
			const deviceSettings = settingsDetails;

			if (deviceSettings?.periodic_on_off) {
				const panelInfo = store.getState().deviceDetails_state?.panel_info?.[serial_no];
				const node_type = panelInfo?.node_type ?? 1;
				queryMetricsData(item.enrg_id, serial_no, node_type, product_id);
			}
			const timeZoneInfo = await getDeviceInstallation(listofSwithces[0]?.device_Id);
			navigation.navigate("Scheduler", {
				selectedDevice: index,
				switchData: item,
				dev_role: Access,
				room_id: room_id,
				deviceInstallation: timeZoneInfo,
				deviceName: deviceName,
				deviceData: listOfSwitch[0],
				app_id: alldevice[selectedDeviceIndex]?.app_id || 0,
			});
		} else {
			toastShow("To proceed, make sure your device is connected for the first time.");
		}
	};

	const contextual_Func = async () => {
		switchDataRef.current = listOfSwitch[0];
		setImageData(listOfSwitch[0]);
		settingsUpdateFromDevice(listOfSwitch[0], dispatch);
		setLocation_Id(listOfSwitch[0].location_id);
		Context_Socket_Establiment([...listofSwithces]);
		setTimeout(() => {
			setLoader(false);
		}, 800);
	};

	const clearRedux = async () => {
		if (panelInfo?.switches?.length > 0) {
			dispatch(removeOnOff(serial_no));
		}
		dispatch(removeDeviceLoader(serial_no));
		dispatch(resetConnection());
	};

	const backHandler = async () => {
		console.log("getting changessfdfadsf");
		clearRedux();
		setRouterdetails(null);
		await handler.demolishConnection();
	};

	const deviceParamUpdater = (data) => {
		device_parameter_update1(data, deviceStateUpdate);
		communicationStatusUpdate(data);
	};

	/**
	 * @description Updates the user control parameters for a specific device based on the provided data.
	 * It retrieves the list of all devices, finds the device with the specified serial number,
	 * and updates its control parameters if the device is found.
	 * @copyright Last modified 22/10/2024 prasanthi
	 * @param {Object} data - The data containing the user control parameters to update.
	 * @param {string} data.serial_no - The serial number of the device to update.
	 * @param {Object} data.data - The control parameters to be updated for the device.
	 * @returns {Promise<void>} Returns a promise that resolves when the parameter update operation is completed.
	 */

	const user_control_params_update = async (data) => {
		user_control_params_update1(data, deviceStateUpdate);
	};

	const Energy_Saving_Update_Func = async (data) => {
		Energy_Saving_Update_Func1(data, deviceStateUpdate);
	};

	/**
	 * @description Handles the device removal process by checking the device's connection
	 * and application status before sending a removal message. If the conditions aren't met,
	 * 0 -> direct remove
	 * 1 -> respose from device
	 * 2 -> timeout
	 * 3 -> authentication fail
	 * it checks for multiple removal requests and processes accordingly.
	 * @copyright Last modified 22/10/2024 prasanthi
	 * @param {Object} data - The data object containing device information and redirection status.
	 * @param {Object} data1 - Additional data related to the device removal process.
	 * @returns {Promise<void>} A promise that resolves when the removal process is initiated or completed.
	 */

	const remove_device_func = useCallback(async (data, data1) => {
		remove_device_func_panel(data, data1, user_id, removeDevice);
	}, []);

	const periodic_data_update = async (data) => {
		await periodic_data_update2_ProuctType_five(data, listOfSwitch[0]);
	};

	const periodic_data_reset = async () => {
		let newData = store.getState().deviceStatus_state.periodic_data;
		reset_periodic_electrical_data1_ProductType_five(serial_no, listOfSwitch[0], newData);
	};

	const buildNoUpdate = useCallback((updated_list) => {
		setAllDevicesList(updated_list);
		EventEmitter.emit("OTA_Updated", updated_list);
	}, []);

	const binVersionNewAllUpdate1 = (
		cur_firm_vrs,
		build_number,
		index,
		srv_typ,
		srv_vrs,
		cert_vrs,
	) => {
		binVersionNewAllUpdate(
			cur_firm_vrs,
			build_number,
			index,
			srv_typ,
			srv_vrs,
			cert_vrs,
			deviceStateUpdate,
		);
	};

	const communicationUpdate = (serial_no, allDevice, destroyClient) => {
		if (destroyClient) {
			updateCommuniation(allDevice);
		} else {
			destroyParticularClient(serial_no);
			updateCommuniation(allDevice);
		}
	};

	useEffect(() => {
		appEventEmitter.on("routerDetailsUpdate", router_credentials_update);
		appEventEmitter.on("Device_Params", deviceParamUpdater);
		EventEmitter.on("user_control_params_update", user_control_params_update);
		EventEmitter.on("energy_saving_update", Energy_Saving_Update_Func);
		appEventEmitter.on("removeDevice_redirection", remove_device_func);
		appEventEmitter.on("updatefirmVersion", buildNoUpdate);
		// EventEmitter.on("otaState", buildNoUpdate);
		EventEmitter.on("removedevice_Listener", removeFunc);
		EventEmitter.on("periodic_data_update", periodic_data_update);
		EventEmitter.on("periodic_data_reset", periodic_data_reset);
		appEventEmitter.on("binversionAllProductUpdate", binVersionNewAllUpdate1);
		appEventEmitter.on("Dyn_cert_sts", dynamic_cert_sts_handler1);
		appEventEmitter.on("updateCommunication", communicationUpdate);
		appEventEmitter.on("Bin_Download_Msg_Handler", Bin_Download_Msg_Handler);
		appEventEmitter.on("updated_firm_status_handler", updated_firm_status_handler);

		return () => {
			socketioEmit_Events(serial_no, "9");
			appEventEmitter.off("routerDetailsUpdate", router_credentials_update);
			appEventEmitter.off("Device_Params", deviceParamUpdater);
			EventEmitter.off("user_control_params_update", user_control_params_update);
			EventEmitter.off("energy_saving_update", Energy_Saving_Update_Func);
			appEventEmitter.off("updatefirmVersion", buildNoUpdate);
			// EventEmitter.off("otaState", buildNoUpdate);
			EventEmitter.off("removedevice_Listener", removeFunc);
			appEventEmitter.off("removeDevice_redirection", remove_device_func);
			EventEmitter.off("periodic_data_update", periodic_data_update);
			EventEmitter.off("periodic_data_reset", periodic_data_reset);
			appEventEmitter.off("binversionAllProductUpdate", binVersionNewAllUpdate1);
			appEventEmitter.off("Dyn_cert_sts", dynamic_cert_sts_handler1);
			appEventEmitter.off("updateCommunication", communicationUpdate);
			appEventEmitter.off("Bin_Download_Msg_Handler", Bin_Download_Msg_Handler);
			appEventEmitter.off("updated_firm_status_handler", updated_firm_status_handler);
			periodic_data_reset();
		};
	}, []);

	useEffect(() => {
		if (!imageData?.location_id) return;
		console.error("mageData?._id in the switch screen ", JSON.stringify(imageData));
		getImage(imageData.location_id).then((res) => {
			console.error("Response from local image storage ==>", JSON.stringify(res));
			if (res.success) setLocalUri(res.uri);
		});
	}, [imageData?.location_id]);

	const removeFunc = async () => {
		navigation.pop(2);
		// const filteredList = listOfDevices.filter((item) => item?.serial_no !== data);
		// const payload = {
		// 	method: "get",
		// 	url: `users/get-devices-in-room?location_id=${room_id}`,
		// 	data: "",
		// };
		// const response = await apiService(payload);

		// if (response?.status >= 200 && response?.status <= 299) {
		// 	const connectedDeviceList = response?.data?.devices;
		// 	console.log(connectedDeviceList, "listOfDevice================>", filteredList);
		// 	const matchedDevices = filteredList.filter((item) =>
		// 		connectedDeviceList.some((cd) => cd?.serial_number == item?.serial_no),
		// 	);

		// 	setlistOfDevices(matchedDevices);
		// 	navigation.pop(2);
		// } else {
		// 	if (!(response?.status >= 400 && response?.status <= 499)) {
		// 		// setNetworkError(true);
		// 	}
		// }
	};

	// const getDeviceData = async () => {
	// 	switchDataRef.current = listOfSwitch[0];
	// 	const deviceData = await getDeviceDataAPI(listOfSwitch[0].serial_no);
	// 	setImageData(deviceData);
	// 	settingsUpdateFromDevice(deviceData, dispatch);
	// };

	useLayoutEffect(() => {
		// getDeviceData();

		contextual_Func();
	}, []);

	useEffect(() => {
		const unsubscribe = navigation.addListener("beforeRemove", backHandler);
		return unsubscribe;
	}, [navigation, backHandler]);

	const OnOffControl = (toggle, switch_id, panelIndex) => {
		setONPanel(switch_id, toggle, panelIndex);
	};

	const router_credentials_update = (communicationStatusData) => {
		console.log(
			getRouterdetails(),
			"router_credentials_update called with data:",
			communicationStatusData,
		);
		// setSelectedSwitchboard((prev) => {
		const All_Devices = getAllDeviceList();

		const selectedDeviceIndex = All_Devices?.findIndex(
			(dev) => dev.serial_no === communicationStatusData.serial_no,
		);

		if (selectedDeviceIndex === -1) {
			console.log(
				" Serial mismatch: No device found for router update",
				communicationStatusData.serial_no,
			);
			return;
		}
		router_credentials_update1(
			communicationStatusData,
			deviceStateUpdate,
			setAllDevices,
			setLoading,
			listOfSwitch,
			selectedDeviceIndex,
			false,
		);
		// return prev;
		// });
	};

	// const handleNavigateMenu = (index) => {
	// 	setShowMenu(false);

	// 	switch (index) {
	// 		case 0:
	// 			if (listOfSwitch?.length > 0) {
	// 				navigation.navigate("SettingsIndex", { room_id, Access, setlistOfDevices, serial_no });
	// 			} else {
	// 				toastShow("Pair a Device first");
	// 			}
	// 			break;
	// 	}
	// };

	// const handleOnOff = (e, item, panelIndex, isConnected, is_loadingTrue) => {

	// 	if (isConnected && !is_loadingTrue) {
	// 		Vibration.vibrate([0, 70]);
	// 		OnOffControl(e, item.switch_id, panelIndex);
	// 	}
	// };

	const handleToggleAction = async (toggleValue, item, panelIndex) => {
		function doToggle(val) {
			Vibration.vibrate([0, 70]);
			OnOffControl(val, item.switch_id, panelIndex);
		}

		const turningOff = toggleValue === false;
		const autoOnoffEnable = settingsDetails?.auto_onoff_enable;

		// Temperature Mode: popup on BOTH directions
		if (autoOnoffEnable) {
			DialogService.show({
				model: 3,
				title: Globalstrings.autoonoff,
				desc: Globalstrings.disableAutoTemp_to_ONOFF,
				but1Text: Globalstrings.no,
				but2Text: Globalstrings.yes,
				but1Func: () => {},
				but2Func: async () => {
					const data = {
						high_temp_thrs: Number(settingsDetails?.high_temp_thrs),
						auto_onoff_enable: false,
						sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff,
						low_temp_thrs: Number(settingsDetails?.low_temp_thrs),
						setorquery: 1,
					};

					const { frame } = await auto_OnOff_Temperature(data);
					sendMessage(frame, serial_no);
					doToggle(toggleValue);
				},
			});
			return;
		}

		// Schedule: check live at press time, popup only when turning OFF
		if (turningOff) {
			const isRunning = await isScheduleRunningNow(serial_no);

			if (isRunning) {
				DialogService.show({
					model: 3,
					title: "Schedule In Progress",
					desc: Globalstrings.AscheduleiscurrentlyactiveTurningoffthedevicewilldisableit,
					but1Text: Globalstrings.cancel,
					but2Text: Globalstrings.TurnOffs,
					but1Func: () => {},
					but2Func: async () => {
						const frame = await disableCurrentRunningSchedule(serial_no);
						if (frame) sendMessage(frame, serial_no);

						doToggle(false);
					},
				});
				return;
			}
		}

		doToggle(toggleValue);
	};

	const handleOnOff = async (toggleValue, item, panelIndex, isConnected, isLoadingTrue) => {
		saveConsole(
			"INFO",
			CONSOLE_MODE[4],
			MODULE_NUMBER[10] + "1",
			`SWITCH TOGGLE PRESSED IN LIST OF SWITCHES`,
		);

		if (!isConnected || isLoadingTrue) return;
		await handleToggleAction(toggleValue, item, panelIndex);
	};

	const styles = StyleSheet.create({
		container: { flex: 1 },

		background: {
			backgroundColor: "#000",
			// flex: 1,
			width: "100%",
			borderRadius: 10,
			overflow: "hidden",
			borderTopRightRadius: 10,
			borderBottomLeftRadius: 10,
			borderBottomRightRadius: 10,
			borderTopLeftRadius: 10,
			height: height / 4,
			resizeMode: "center",
		},
		gradient: {
			...StyleSheet.absoluteFillObject,
		},
		card: {
			height: hpFromPx(isTablet ? 215 : 200),
			backgroundColor: "#FFFF",
			borderRadius: BORDER_RADIUS.sm,
			borderColor: PRIMARY_COLOR,
			borderWidth: 1,
		},
		cardText: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 22 : 16),
			fontWeight: "500",
			overflow: "hidden",
		},
		_cardText1: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 16 : 14),
			fontWeight: "400",
			paddingTop: 4,
			width: wpFromPx(isTablet ? 150 : 100),
		},
		get cardText1() {
			return this._cardText1;
		},
		set cardText1(value) {
			this._cardText1 = value;
		},
		image: {
			width: wpFromPx(isTablet ? 100 : 100),
			height: hpFromPx(isTablet ? 110 : 100),
			objectFit: "contain",
			marginTop: hpFromPx(20),
			marginLeft: wpFromPx(25),
			bottom: 7.5,
		},
		verticalSwitchContainer: {
			transform: [{ rotate: "-90deg" }],
			bottom: 10,
		},
		fadeGradient: {
			position: "absolute",
			// top: "40%",
			bottom: 0,
			left: 0,
			right: 0,
			height: "50%", // Gradient covers bottom 30% of image
		},
	});

	const renderHeader = () => {
		const serverUri = imageData?.catagory_image
			? `${BASEURL}users/v2/download-room-images?user_id=${
					userState?.shareScreen?.isSharedScreen
						? userState?.shareScreen?.user_id
						: userState?.user_id
			  }&file_name=${encodeURIComponent(imageData.catagory_image)}`
			: null;

		const imageUri = localUri ?? serverUri;
		if (!imageUri) return null;
		return (
			<>
				{imageData?.catagory_image && (
					<ImageBackground
						{...elementProps("RoomImageBackground")}
						source={{ uri: imageUri }}
						// source={{
						// 	uri: `${BASEURL}users/v2/download-room-images?user_id=${
						// 		userState?.shareScreen?.isSharedScreen
						// 			? userState?.shareScreen?.user_id
						// 			: userState?.user_id
						// 	}&file_name=${encodeURIComponent(imageData?.catagory_image)}`,
						// }}
						style={styles.background}
					>
						{/* Bottom fade gradient - blends image to background */}
						<LinearGradient
							colors={[
								"transparent",
								app_theme.mode == "dark" ? "rgba(8, 16, 12, 0.06)" : "rgba(8, 16, 12, 0.09)",
								app_theme.mode == "dark" ? "rgba(8, 16, 12, 0.36)" : "rgba(8, 16, 12, 0.27)",
								app_theme.mode == "dark" ? "rgba(8, 16, 12, 0.42)" : "rgba(8, 16, 12, 0.3)",
							]}
							start={{ x: 0, y: 0 }}
							end={{ x: 0, y: 1 }}
							style={styles.fadeGradient}
							locations={[0, 0.4, 0.9, 1]}
							pointerEvents="none"
						/>
						<View style={{ position: "absolute", bottom: hpFromPx(20), left: wpFromPx(20) }}>
							<Text style={{ color: "#fff", fontWeight: "bold" }}>{imageData?.name}</Text>
							<Text style={{ color: "#f5f3f3f8", fontWeight: "bold", fontSize: rfFromPx(13) }}>
								{Access == null
									? "Owner"
									: Access == 1
									? "Full Access"
									: Access == 2
									? "Partial Access"
									: "view only"}
							</Text>
						</View>
					</ImageBackground>
				)}
			</>
		);
	};

	const renderItem = useCallback(
		({ item, index }) => {
			const isConnected = connectivity || false;
			const loadingStatus = loading_status?.[index + 1] ?? false;

			const switchSetting = settingsDetails;

			const lock_on =
				switchSetting && switchSetting[index + 1] && switchSetting[index + 1]?.lock_on
					? switchSetting[index + 1].lock_on
					: false;

			const app_switch_lock =
				switchSetting && switchSetting[index + 1]?.app_switch_lock
					? switchSetting[index + 1]?.app_switch_lock
					: false;
			const is_dimmer_supported =
				panelInfo && panelInfo?.switches?.[index]?.is_dimmer_supported != null
					? panelInfo?.switches[index].is_dimmer_supported
					: 0;
			const switch_type =
				panelInfo && panelInfo?.switches?.[index]?.switch_type != null
					? panelInfo?.switches[index].switch_type
					: 0;
			const onOffState =
				onOffStatus?.[index + 1] != undefined ? onOffStatus?.[index + 1] : undefined;
			// Thermostat shows the on/off toggle only when it exposes the on/off
			// feature (server maps on_off_sts -> "onOff"); other products show it directly.
			const thermoOnOff =
				panelInfo?.switches?.[index]?.onOff ?? panelInfo?.switches?.[index]?.on_off_sts;
			const thermoHasOnOff =
				product_id == "9" &&
				(panelInfo?.switches?.[index]?.onOff !== undefined ||
					panelInfo?.switches?.[index]?.on_off_sts !== undefined);
			const energySavingMode = settingsDetails?.energy_config_mode;
			const autoOnoffEnable = settingsDetails?.auto_onoff_enable;

			const sensType = panelInfo?.switches[index]?.sense_type?.[0] ?? [];
			const suppoted_sensors_relay = panelInfo?.switches[index]?.is_sense_sup;

			// const Ir_supported = 1;

			return (
				<TouchableOpacity
					{...elementProps(`DeviceCard_${item.switch_id}`)}
					onPress={() => handleSwitch(item)}
					style={{
						...styles.card,
						borderWidth: isConnected ? 1 : 0,
						opacity: isConnected ? 1 : 0.8,
						backgroundColor: theme.colors.card1,
						position: "relative",
					}}
				>
					{!isConnected ? (
						<View
							{...elementProps(`DisconnectedOverlay_${item.switch_id}`)}
							style={{
								position: "absolute",
								top: 0,
								left: 0,
								right: 0,
								bottom: 0,
								zIndex: 100,
								borderRadius: 10,
							}}
						>
							<View
								{...elementProps(`DisconnectedBadge_${item.switch_id}`)}
								style={{
									position: "absolute",
									right: 10,
									bottom: 12,
									zIndex: 9999,
								}}
							>
								<DisconnectedSVG />
							</View>
						</View>
					) : (
						<></>
					)}

					{item.src_name === false ? (
						<View
							{...elementProps(`InverterIconWrapper_${item.switch_id}`)}
							style={{
								width: 30,
								height: 30,
								backgroundColor: app_theme.background,
								position: "absolute",
								right: 0,
								top: 0,
								borderTopRightRadius: 10,
								borderBottomLeftRadius: 10,
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<InverterIcon {...elementProps(`InverterIcon_${item.switch_id}`)} />
						</View>
					) : (
						<></>
					)}

					{!!is_dimmer_supported && (
						<View
							{...elementProps(`InverterIconWrapper_${item.switch_id}`)}
							style={{
								width: 35,
								height: 35,
								// backgroundColor: app_theme.background,
								position: "absolute",
								left: 0,
								top: 0,
								// borderTopRightRadius: 10,
								// borderBottomLeftRadius: 10,
								alignItems: "center",
								justifyContent: "center",
								zIndex: 9999,
							}}
						>
							{switch_type == LIGHT_DIMMER ? (
								<ControlIcon_SVG {...elementProps(`ControlIcon_${item.switch_id}`)} />
							) : (
								<FanControl_SVG />
							)}
						</View>
					)}
					<View
						style={{ position: "absolute", right: 0, top: 0, zIndex: 9999, padding: 5 }}
						{...elementProps(`IrSupportIconWrapper_${item.switch_id}`)}
					>
						{sensType == 1 && suppoted_sensors_relay ? (
							<View
								style={{
									alignItems: "center",
									justifyContent: "center",
									backgroundColor: "#FFF5E3",
									borderRadius: 50,
									padding: 2.5,
									display: "flex",
								}}
							>
								<WaterTank_SVG size={25} color={"#C9A35F"} />
							</View>
						) : sensType == 2 && suppoted_sensors_relay ? (
							<MotionSensor_SVG />
						) : sensType == 3 && suppoted_sensors_relay ? (
							<IR_ControlSvg {...elementProps(`IrSupportIcon_${item.switch_id}`)} />
						) : sensType == 4 && suppoted_sensors_relay ? (
							<MultiSensor_SVG />
						) : (
							<></>
						)}
					</View>

					{energySavingMode > 0 ? (
						<View
							{...elementProps(`CircleEnergyIcon${item.switch_id}`)}
							style={{
								width: 35,
								height: 35,
								// backgroundColor: app_theme.background,
								position: "absolute",
								left: 0,
								top: 0,
								// borderTopRightRadius: 10,
								// borderBottomLeftRadius: 10,
								alignItems: "center",
								justifyContent: "center",
								zIndex: 9999,
							}}
						>
							<CircleEnergyIcon />
						</View>
					) : null}
					{!!autoOnoffEnable && (
						<View
							{...elementProps(`CircleEnergyIcon${item.switch_id}`)}
							style={{
								width: 35,
								height: 35,
								// backgroundColor: app_theme.background,
								position: "absolute",
								right: 0,
								top: 0,
								// borderTopRightRadius: 10,
								// borderBottomLeftRadius: 10,
								alignItems: "center",
								justifyContent: "center",
								zIndex: 9999,
							}}
						>
							<TemperatureIcon color={theme.colors.primaryBrand} />
						</View>
					)}
					<View style={{ zIndex: 100, position: "absolute", top: "5%", right: "5%" }}></View>
					{loadingStatus && (
						<View
							{...elementProps(`DeviceLoader_${item.switch_id}`)}
							style={{
								position: "absolute",
								zIndex: 1000,
								justifyContent: "center",
								alignItems: "center",
								width: "100%",
								height: "100%",
							}}
						>
							<ActivityIndicator
								{...elementProps(`DeviceLoaderIndicator_${item.switch_id}`)}
								size={30}
								color={app_theme.mode == "dark" ? "#ffff" : "#000"}
							/>
						</View>
					)}
					<View>
						<Image
							{...elementProps(`DeviceImage_${item.switch_id}`)}
							source={{
								uri: `${BASEURL}devices/download-switch-image?file_name=${item?.switch_image}`,
							}}
							style={styles.image}
						/>
					</View>
					<View
						{...elementProps(`SwitchInfoContainer_${item.switch_id}`)}
						style={{
							flex: 1,
							flexDirection: "row",
							width: "100%",
							justifyContent: "space-between",
							alignItems: "flex-end",
							paddingBottom: hpFromPx(isTablet ? 20 : 14),
						}}
					>
						<View
							{...elementProps(`SwitchTextColumn_${item.switch_id}`)}
							style={{
								flex: 1,
								flexDirection: "column",
								justifyContent: "space-evenly",
								marginLeft: wpFromPx(30),
							}}
						>
							{lock_on && <Lock_SVG {...elementProps(`LockIcon_${item?.switch_id}`)} />}

							<Text
								{...elementProps(`SwitchName_${item.switch_id}`)}
								style={{
									...styles.cardText,
									color: app_theme.mode == "dark" ? "#F2F2F2" : "#323232",
								}}
								numberOfLines={1}
								ellipsizeMode="tail"
							>
								{item?.switch_name?.length > 10
									? item?.switch_name.substring(0, 10) + "..."
									: item?.switch_name}
							</Text>
							<Text
								{...elementProps(`PanelName_${item.serial_no}`)}
								style={{
									...styles.cardText1,
									color: app_theme.mode == "dark" ? "#868686" : "#868686",
								}}
								numberOfLines={1}
								ellipsizeMode="tail"
							>
								{item?.switch_type?.length > 10
									? item?.switch_type.substring(0, 10) + "..."
									: item?.switch_type}
							</Text>
						</View>
						<View style={styles.verticalSwitchContainer}>
							{isConnected &&
							(product_id != "9" ? onOffState !== undefined : thermoHasOnOff) ? (
								<Animated.View style={{ opacity: app_switch_lock ? 0.5 : 1 }}>
									<SwitchToggle
										{...elementProps(`SwitchToggle_${item.switch_id}`)}
										switchOn={thermoHasOnOff ? !!thermoOnOff : onOffState}
										duration={400}
										containerStyle={{
											width: wpFromPx(isTablet ? 80 : 60),
											height: hpFromPx(isTablet ? 40 : 32),
											borderRadius: wpFromPx(isTablet ? 20 : 16),
											padding: 4,
										}}
										circleStyle={{
											width: wpFromPx(isTablet ? 32 : 24),
											height: hpFromPx(isTablet ? 32 : 24),
											borderRadius: wpFromPx(isTablet ? 16 : 12),
										}}
										onPress={() => {
											if (app_switch_lock) {
												toastShow("App Switch Lock is enabled for this switch");
												return;
											}

											const toggleValue = !onOffState;

											Access != 3
												? handleOnOff(
														toggleValue,
														item,
														devIndex,
														isConnected,
														loadingStatus?.switchId == item.switch_id && loadingStatus.loading == true,
												  )
												: toastShow("You don't have permission to perform this action");
										}}
										circleColorOff={PRIMARY}
										circleColorOn="white"
										backgroundColorOn={app_theme.mode == "dark" ? "#CBAF87" : "#CBAF87"}
										backgroundColorOff={app_theme.mode == "dark" ? "#000000" : "#E6EBEC"}
									/>
								</Animated.View>
							) : (
								<></>
							)}
						</View>
					</View>
				</TouchableOpacity>
			);
		},
		[
			settingsDetails,
			settingsDetails,
			connectivity,
			loading_status,
			onOffStatus,
			panelInfo,
			theme,
			app_theme,
		],
	);

	const handleReload = () => {
		setNetworkError(false);
	};

	return (
		<SafeAreaView
			style={[
				styles.container,
				{
					backgroundColor: theme.colors.background,
				},
			]}
		>
			{/* {showMenu && (
				<MenuBarComponent
					{...elementProps("SwitchesScreenMenuBar")}
					onPress={(index) => handleNavigateMenu(index)}
					onClose={() => setShowMenu(false)}
					MenuObj={listOfSwitch?.length > 0 ? MenuObj : MenuObj1}
				/>
			)} */}
			{networkError && (
				<NetworkErrorScreen
					{...elementProps("NetworkErrorScreen")}
					Reload={() => handleReload()}
				/>
			)}
			{loader ? (
				<SkeletonLoader type={"switch"} {...elementProps("SkeletonLoader")} />
			) : (
				<>
					<HeaderComponent
						navigation={navigation}
						title={listOfSwitch[0]?.name}
						menuIcon={KebabMenuIcon}
						onClickMenu={() => {
							const isAnyLoading = loading_status && Object.values(loading_status).some(Boolean);
							if (isAnyLoading) {
								toastShow("Loading in progress. Please try again in a moment.");
								return true;
							}
							return false;
						}}
						menuItems={
							listOfSwitch?.length > 0
								? [
										{
											label: "Settings",
											icon: SettingIconSVG,
											onPress: async () => {
												if (listOfSwitch?.length > 0) {
													navigation.navigate("SettingsIndex", {
														room_id,
														Access,
														setlistOfDevices,
														serial_no,
														product_id,
													});
												} else {
													toastShow("Pair a Device first");
												}
											},
										},
										{
											label: "Troubleshoot",
											icon: TroubleshootSVG,
											onPress: async () => {
												if (listOfSwitch?.length > 0) {
													navigation.navigate("TroubleShootIndex", {
														room_id,
														Access,
														setlistOfDevices,
														serial_no,
														product_id,
													});
												} else {
													toastShow("Pair a Device first");
												}
											},
										},
								  ]
								: [
										{
											label: "Add and Edit Switchboard",
											icon: EditIconSVG,
											onPress: () => {
												console.error("EditIconSVG");
											},
										},
								  ]
						}
					/>
					{/* <HeaderComponent
						onPressTrigger={backHandler}
						navigation={navigation}
						showMenu={showMenu}
						toggleMenu={toggleMenu}
						title={props.route?.params?.listOfDevice[0]?.name}
					/> */}
					<View
						style={{
							width: "100%",
							paddingHorizontal: isTablet ? wpFromPx(20) : wpFromPx(20),
						}}
					>
						{renderHeader()}
					</View>
					{!listOfSwitch?.length ? (
						<View
							style={{
								flex: 1,
								backgroundColor: "transparent",
								marginTop: hpFromPx(20),
							}}
						>
							<ButtonComponent
								{...elementProps("AddSwitchboardButton")}
								buttonName={"Add Switchboard"}
								onPress={() => {
									Access == null
										? (setLocation_Id(room_id), navigation.navigate("AddNewDevice"))
										: toastShow("you don't have access for this");
								}}
								loader={false}
							/>
						</View>
					) : (
						<View
							style={{
								flex: 1,
								position: "relative",
								backgroundColor: theme.colors.background,
								marginTop: hpFromPx(20),
							}}
						>
							<ScrollView
								contentContainerStyle={{
									flexGrow: 1,
									flexDirection: "row",
									paddingHorizontal: wpFromPx(MOBILE_SCREEN_PADDING),
									paddingBottom: hpFromPx(50),
									// paddingTop: hpFromPx(30),
								}}
								showsVerticalScrollIndicator={false}
								{...elementProps("DevicesScrollView")}
							>
								<View
									style={{
										flexDirection: "row",
										width: "100%",
										gap: isTablet ? 20 : 16,
									}}
								>
									{[...Array(isTablet ? 3 : 2)]?.map((_, columnIndex) => (
										<View
											key={`col-${columnIndex}`}
											style={{
												flex: 1,
												flexDirection: "column",
												gap: isTablet ? 20 : 16,
											}}
											{...elementProps(`DevicesColumn_${columnIndex}`)}
										>
											{listOfSwitches
												?.map((item, index) => ({
													item,
													index,
													switchGlobalIndex: `${serial_no}-${index}`,
												}))
												.filter((_, i) => i % (isTablet ? 3 : 2) === columnIndex)
												?.map(({ item, index, switchGlobalIndex }) => (
													<View
														key={`switch-${switchGlobalIndex}`}
														{...elementProps(`SwitchWrapper_${switchGlobalIndex}`)}
													>
														{renderItem({ item, index })}
													</View>
												))}
										</View>
									))}
								</View>
							</ScrollView>
						</View>
					)}
				</>
			)}
		</SafeAreaView>
	);
};

export default Switches_Screen;
