import React, { useState, useEffect, useCallback, useRef } from "react";
import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	SafeAreaView,
	ScrollView,
	BackHandler,
	ActivityIndicator,
	ImageBackground,
	Modal,
	Animated,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { Formik } from "formik";
import * as Yup from "yup";
import { AuthContext } from "../Store/context";
// import BACKGROUND_IMAGE from "../assets/images/addDeviceBg.png";
import {
	getConnectionSuccess,
	getcrediantial,
	getFactoryDefault,
	getRouterIp,
	setBluetoothId,
	setConnectionSuccess,
	setDeviceIp,
	setFactoryDefault,
	setRouterIp,
	device_config_availbilty,
	getTempDevice_Id,
	getTempPanel_Info,
	setScreenInitalize,
	getTempBreadCrumb,
	setTempDevice_Id,
	getoffline_buffer_api,
	getAddDevicePayload,
	getUser,
	getAppIdConfig,
	getDeviceTimeZone,
	setDeviceTimeZone,
	useTheme,
	hasEmoji,
	hasSpecialChar,
	elementProps,
	deviceConfig,
	getDatacentre_info,
	getNavigation_info,
	apiService,
	updateAllRelaysSettings,
	updateDeviceSettings,
	updatePanelInfo,
	store,
	getEnrgId,
	saveConsole,
	uploadFilesApi,
	setAllDevicesList,
	getThermoSettingsPayload,
	setThermoSettingsPayload,
	appEventEmitter,
	DialogService,
	getRequiredSwitchTypes,
	getFilteredSwitchType,
	setTempPanel_Info,
	addThermoFeature,
	setThermFeature,
} from "@packages/shared";
import LottieView from "lottie-react-native";
import LocalStrings from "../config/localization";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY, PRIMARY_COLOR, SECONDARY, SECONDARY_COLOR, FONT_FAMILY_SEMIBOLD } from "../config/theme";
import {
	Default_Duration_OFF,
	Default_Duration_ON,
	Default_HighTemperature,
	Default_Infinity_Toggle,
	DEFAULT_LIGHT_DIMMER,
	Default_LowTemperature,
	FAN_CONTROL,
	FAN_CONTROL_CONFIG,
	LIGHT_DIMMER,
} from "../constants";
import EventEmitter from "react-native-eventemitter";
import { offline_buffer_storage } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer.js";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import {
	CONSOLE_MODE,
	DEFAULT_SWITCHBOARD,
	LOG_TYPE,
	MODULE_NUMBER,
	THREE_PHASE,
} from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { useDispatch, useSelector } from "react-redux";
import {
	appidupdateAPI,
	serialNumberUnauthorisedByServer,
} from "../Application_Configuration_Modules/commonFunctions/CallBack.js";
import { BlurView } from "@react-native-community/blur";
import { hpFromPx, rfFromPx, wpFromPx } from "../config/responsiveConvert.js";
import SwitchName from "./SwitchName.js";
import { FlatList } from "react-native-gesture-handler";
import ConnectionHandler from "../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication.js";

import { pingInternet } from "../routerManagement/utlis/helper.js";
import ToggleSwitch from "toggle-switch-react-native";
import AddDeviceIllustration from "@packages/shared/src/commonService/commonDialogService/DialogBox/AddDeviceIllustration.js";

const RegistrationvalidationSchema = Yup.object().shape({
	switches: Yup.array()
		.of(
			Yup.object().shape({
				switch_name: Yup.string()
					.required("Switch name is required")
					.max(25, "Max 25 characters allowed")
					.test("no-special-char", "Special characters are not allowed", (value) => {
						if (!value) return true;
						return !hasSpecialChar(value);
					})
					.test("no-emoji", "Emojis are not allowed", (value) => {
						if (!value) return true;
						return !/[\p{Extended_Pictographic}]/u.test(value);
					}),
				switch_type: Yup.string().required("Switch type is required"),
			}),
		)
		.test("unique-names", "Switch names must be unique", (switches = []) => {
			const names = switches.map((sw) => sw.switch_name?.trim());
			const uniqueNames = new Set(names);
			return uniqueNames.size === names.length;
		}),
});
import isTablet from "react-native-device-info";
import { CONSOLE } from "../Application_Configuration_Modules/api/base_url.js";
import ShareIconSVG from "../assets/Svg/share_svg.js";
import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick.js";

import AddSwitchComp from "./addSwitchComp/add_switch_comp.js";
import { sendMessage } from "../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender.js";
import { DEVICE_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants.js";
const PressableEx = withPreventDoubleClick(TouchableOpacity);

// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { CommonActions } from "@react-navigation/native";

const AddDevices = ({ route, navigation }) => {
	const { theme } = useTheme();
	const app_theme = useSelector((state) => state.ui_state.app_theme);

	const paneldetails = getTempPanel_Info();

	const dispatch = useDispatch();
	var Default_Device_Name = route?.params?.params?.name;

	var serial = getFactoryDefault();
	var device_config = device_config_availbilty();

	var device_internet = getConnectionSuccess();
	const hasShownDialogRef = useRef(false);
	const isSavingRef = useRef(false);

	var router_ip = getRouterIp();
	var router = getcrediantial();
	const authTimeoutRef = useRef(null);
	const { loginState, deviceStateUpdate } = React.useContext(AuthContext);
	const [initialValue, setInitialValue] = useState({
		switches: [],
	});
	const [switchList, setSwitchList] = useState([]);
	const [sensorType, setSensorType] = useState(0);
	console.warn("switchList", JSON.stringify(switchList));

	// const getSenseSupportBySwitch = (panel, switchIds = []) => {
	// 	const sensorId = Number(panel?.sens_connected ?? panel?.sense_connected);

	// 	// Only valid sensor values: 1 to 4
	// 	if (![1, 2, 3, 4].includes(sensorId)) {
	// 		return switchIds.reduce((acc, id) => {
	// 			acc[Number(id)] = [];
	// 			return acc;
	// 		}, {});
	// 	}

	// 	const switchIdNumbers = switchIds
	// 		.map((id) => Number(id))
	// 		.filter((id) => Number.isFinite(id));

	// 	// Default empty map
	// 	const senseMap = switchIdNumbers.reduce((acc, switchId) => {
	// 		acc[switchId] = [];
	// 		return acc;
	// 	}, {});

	// 	if (!switchIdNumbers.length) return senseMap;

	// 	// Dynamic supported relay array
	// 	const supportedRelayRaw =
	// 		panel?.sens_connected_supported_relay ??
	// 		panel?.suppoted_switches ??
	// 		panel?.supported ??
	// 		panel?.suppoted ??
	// 		[];

	// 	const supportedRelayIds = Array.isArray(supportedRelayRaw)
	// 		? supportedRelayRaw.map((id) => Number(id)).filter((id) => Number.isFinite(id))
	// 		: [];

	// 	// Rule:
	// 	// 3,4 => apply to all switches
	// 	// 1,2 => apply only to supported relay ids
	// 	if (sensorId === 3 || sensorId === 4) {
	// 		switchIdNumbers.forEach((switchId) => {
	// 			senseMap[switchId] = [sensorId];
	// 		});
	// 	} else if (sensorId === 1 || sensorId === 2) {
	// 		switchIdNumbers.forEach((switchId) => {
	// 			if (supportedRelayIds.includes(switchId)) {
	// 				senseMap[switchId] = [sensorId];
	// 			}
	// 		});
	// 	}

	// 	return senseMap;
	// };

	const updateSwitches = async (panelData) => {
		const panel = panelData || getTempPanel_Info();
		const src1List = panel?.src1 ?? [];
		const src2List = panel?.src2 ?? [];
		const switches_List = [...src1List, ...src2List]?.sort((a, b) => a - b);
		// const senseSupportMap = getSenseSupportBySwitch(panel, switches_List);

		let energy_Array = [
			...(panel?.no_pwr_src_support ?? 0),
			...(panel?.no_inv_pwr_src_support ?? 0),
		];
		setSensorType(panel?.sens_connected[0] || 0);
		const switches = Array.isArray(switches_List)
			? switches_List.map((id, index) => ({
					switch_id: id.toString(),
					// sense_suppoted: senseSupportMap?.[id] ?? [],
					switch_name: "",
					switch_type: "",
					switch_image: "",
					src_name: src1List?.includes(id) ? true : false,
					is_dimmer_supported: panel?.rly_dmr_fan_spt?.includes(id) ? 1 : 0,
					sense_type: panel?.sens_connected || [],
					is_sense_sup:
						panel?.sens_support_rly.length > 0
							? panel?.sens_support_rly?.includes(id)
								? true
								: false
							: true,
					// is_dimmer_supported: index,
					enrg_id: getEnrgId(panel, { switch_id: id }, index),
			  }))
			: [];
		setInitialValue({ switches: switches });

		setSwitchList(switches);
	};

	const [breadcrumb, setBreadcrumb] = useState([...(getTempBreadCrumb() || ""), "panel name"]);
	const [filterList, setFilterList] = useState([]);
	const isVerifySuccessRef = useRef(true);

	// const { _id } =
	// 	loginState.userToken == ""
	// 		? loginState.guestDetails
	// 			? loginState.guestDetails
	// 			: {}
	// 		: loginState.userDetails
	// 		? loginState.userDetails
	// 		: {};
	const { associative_devices } = loginState;
	const [panelName, setPanelName] = useState("");
	const [isClose, setIsClose] = useState(false);
	const [loader, setLoader] = useState(false);
	// Three-phase SIM authentication (product type 8)
	const [simAuthLoading, setSimAuthLoading] = useState(false);
	const simListenerRef = useRef(null);
	const DeviceInfoDetails = {
		modelPicker: "",
		capacity: "",
		room_size: "",
		auto_onoff_enable: false,
		sch_ovr_auto_onoff: false,
		high_temp_thrs: 28,
		low_temp_thrs: 24,
	};

	const device_details = (devices) => {
		const index = devices?.findIndex(
			(asso_device) => asso_device.serial_no === serial.serial_no,
		);
		return index !== -1 ? devices[index] : null;
	};

	const associativeDevice = device_details(associative_devices);
	const device_Id = getTempDevice_Id();
	const user_id = useSelector((state) => state.user_state.user_id);

	const [isLoading, setIsLoading] = useState(true);
	const [Isapicall, setIsapicall] = useState(false);
	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection[serial.serial_no]?.connection,
	);
	const [showPopup, setShowPopup] = useState(true);
	const [showAppLockModal, setShowAppLockModal] = useState(false);
	const [switchLockStates, setSwitchLockStates] = useState({});
	const [modalSwitchNames, setModalSwitchNames] = useState([]);
	var priority = {};
	if (router_ip != "0") {
		priority[0] = "rtr";
		priority[1] = "ble";
	} else {
		priority[0] = "ble";
		priority[1] = "ap";
	}

	let productTypeinString = serial.hardware_type;
	productTypeinString = String(productTypeinString);
	var data = {
		id: user_id,
		cur_firm_vrs: serial.cur_firm_vrs,
		hw_vrs: serial.hw_vrs,
		product_type: productTypeinString,
		serial_no: serial.serial_no,
		name: Default_Device_Name,
		is_admin: false,
		brand_name: "",
		model_name: "",
		capacity: "",
		room_size: "",
		device_internet: device_internet,
		max_alaram_supported: device_config?.max_alaram_supported
			? device_config?.max_alaram_supported
			: 0,
		device_OTA_State: 0,
		update_Status: "NotUpdated",
		svr_ota: serial?.hardware_type == "5" || serial?.hardware_type == THREE_PHASE ? true : false,
		router_ssid: router.ssid,
		router_mac: router.mac_addr,
		brand_name: "",
		model_name: "",
		capacity: "",
		room_size: "",

		low_temp_thrs: DeviceInfoDetails.low_temp_thrs,
		high_temp_thrs: DeviceInfoDetails.high_temp_thrs,
		auto_onoff_enable: DeviceInfoDetails.auto_onoff_enable,
		sch_ovr_auto_onoff: DeviceInfoDetails.sch_ovr_auto_onoff,
		dev_led_quiet_mode: false,
		build_number: serial?.build_number,
	};
	const AnimatedVisibility = ({ isVisible, children, style }) => {
		const anim = useRef(new Animated.Value(isVisible ? 1 : 0)).current;

		useEffect(() => {
			Animated.timing(anim, {
				toValue: isVisible ? 1 : 0,
				duration: 220,
				useNativeDriver: true,
			}).start();
		}, [isVisible]);

		return (
			<Animated.View
				style={[
					style,
					{
						opacity: anim,
						transform: [
							{
								translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }),
							},
						],
					},
				]}
				pointerEvents={isVisible ? "auto" : "none"}
			>
				{children}
			</Animated.View>
		);
	};

	const normalizeSwitchType = (type = "") => {
		const normalizedType = String(type || "")
			.trim()
			.toLowerCase();
		if (normalizedType === "tv" || normalizedType === "ir tv") return "ir tv";
		if (normalizedType === "ac" || normalizedType === "ir ac") return "ir ac";
		if (normalizedType === "motion light" || normalizedType === "motion_light") {
			return "motion light";
		}
		return String(type || "").trim();
	};

	const getSwitchImageByType = (type = "", fallbackImage = "") => {
		const normalizedType = normalizeSwitchType(type).toLowerCase();
		if (normalizedType === "ir tv") return "ir_tv.webp";
		if (normalizedType === "ir ac") return "ir_ac.webp";
		if (normalizedType === "motion light") return "motion light.webp";
		return fallbackImage || "";
	};

	const getSwitchMetaByType = (type = "", irData = {}) => {
		const normalizedType = normalizeSwitchType(type).toLowerCase();

		if (normalizedType === "ir tv") {
			return {
				brand_name: irData?.tvBrand || "",
				model_name: irData?.tvModel || "",
				size: irData?.screenSize || "",
			};
		}

		if (normalizedType === "ir ac") {
			return {
				brand_name: irData?.acBrand || "",
				model_name: irData?.acModel || "",
				capacity: irData?.capacity || "",
				size: irData?.roomSize || "",
			};
		}

		if (normalizedType === "motion light") {
			return {
				brand_name: "",
				model_name: "",
				capacity: "",
				size: "",
			};
		}

		return {};
	};

	const popUpFunction = async () => {
		isSavingRef.current = false;
		setLoader(false);
		setShowPopup(true);
		setIsClose(false);
		setTimeout(() => {
			DialogService.show({
				model: 4,
				title: "Add Device",
				desc: "Device name",
				input2Plac: "e.g. Living Room AC",
				input2Value: "",
				but1Text: "",
				but2Text: "Save Device",
				illustration: () => <AddDeviceIllustration />,
				hint: "Give your device a unique name to find it easily.",
				isClose: false,
				but1Func: () => {},
				but2Func: async (name) => {
					if (isSavingRef.current) {
						return;
					}
					isSavingRef.current = true;
					const trimmedName = name.trim();

					if (!trimmedName || trimmedName.trim().length === 0) {
						setIsClose(false);
						toastShow("Panel name cannot be empty.");
						isSavingRef.current = false;
					} else if (hasEmoji(trimmedName)) {
						setIsClose(false);
						toastShow("Panel name cannot accept emoji");
						isSavingRef.current = false;
					} else if (hasSpecialChar(trimmedName)) {
						setIsClose(false);
						toastShow("Panel name cannot contain special characters");
						isSavingRef.current = false;
					} else if (trimmedName.length < 3) {
						setIsClose(false);
						toastShow("Please enter at least 3 characters for the panel name.");
						isSavingRef.current = false;
					} else if (trimmedName.length > 25) {
						setIsClose(false);
						toastShow("Panel name must not exceed 25 characters.");
						isSavingRef.current = false;
					} else {
						const internetCheck = await pingInternet();
						if (!internetCheck) {
							toastShow("No internet connection. Please try again later.");
							isSavingRef.current = false;
							return;
						}
						setLoader(true);
						setIsClose(true);
						DialogService.hide();
						setPanelName(trimmedName);
						setBreadcrumb((prev) => [...prev.slice(0, -1), trimmedName]);
						await deviceNameUpdate(trimmedName);
					}
				},
			});
		}, 100);
	};

	const deviceNameUpdate = async (name) => {
		try {
			let device_IDValue = getTempDevice_Id();

			const payload = {
				method: "post",
				url: "v3/devices/update-device-name",
				data: {
					name: name || "Device",
					user_id: user_id,
					device_id: device_IDValue,
				},
			};
			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status <= 299) {
				setShowPopup(false);
				if (initialValue.switches.length == 0) {
					await updateSwitches();
				}
				toastShow("Panel name saved successfully!");
				isSavingRef.current = false;
			} else {
				await popUpFunction();
			}
		} catch (error) {
			const message = error?.response?.data?.message || error?.message;
			if (message == `${name} already exists for the user`) {
				await popUpFunction();
			}
			saveConsole("ERROR IN DEVICENAME UPDATE", error?.response?.data);
		}
	};

	const deviceNameUpdate1 = async (name) => {
		let device_IDValue = getTempDevice_Id();
		const payload = {
			method: "post",
			url: "v3/devices/update-device-name",
			data: {
				name: name || "Device",
				user_id: user_id,
				device_id: device_IDValue,
			},
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
		}
	};

	useEffect(() => {
		if (initialValue.switches.length) {
			setLoader(false);
		}
	}, [initialValue]);

	const deviceDetailsApiFunc = async (receiveddata, deviceDetails) => {
		const payload = {
			method: "post",
			url: deviceDetails ? "v3/devices/device-detials" : `v3/devices/add-switch`,
			data: receiveddata,
		};
		const response = await apiService(payload);
		if (response?.status === 200) {
			// Three-phase (product type 8): do NOT show the "added" popup here.
			// Go straight to SIM verification → DeviceConfigurationScreen. The
			// "Device added successfully" popup is shown at the very end, after the
			// user saves the configuration (see navigateToDeviceConfiguration).
			if (String(serial?.hardware_type) === String(THREE_PHASE)) {
				handleSIMAuthentication(receiveddata);
			} else {
				DialogService.show({
					model: 3,
					title: "Device added successfully",
					desc: "You can change the device-related settings in the Device Settings section.",
					but2Text: Globalstrings.ok,
					but2Func: () => {
						FinalSuccessFunc(receiveddata);
					},
				});
			}
		}
		setIsapicall(false);
	};

	const SuccessNavigation = async () => {
		// navigation.navigate("UnlinkedDevice");
		navigation.reset({
			index: 1,
			routes: [
				{
					name: "initalScreen",
					params: {
						screen: "DashBoard",
					},
				},
				{
					name: "UnlinkedDevice",
				},
			],
		});
	};

	const FinalSuccessFunc = async (Switchdata) => {
		setScreenInitalize(false);
		let panelInfo = getTempPanel_Info();

		// Enrich switches with status and energyId
		const enrichedDevices = Switchdata?.switches?.map((item, index) => ({
			...item,
			switch_status: undefined,
			energyId: panelInfo?.no_pwr_src_support?.[index] ?? "0",
		}));

		let switchesInfo = {
			switches: enrichedDevices,
			node_type: String(panelInfo?.node_type ?? ""), //single node or double
		};

		// Find and update device if it exists
		let index = associative_devices?.findIndex(
			(asso_device) => asso_device.serial_no == serial.serial_no,
		);
		if (index != -1) {
			let updateData = {
				serial_no: serial.serial_no,
				data: switchesInfo,
			};
			dispatch(updatePanelInfo(updateData));
		}

		ConnectionHandler.demolishConnection();
		SuccessNavigation();
		setFactoryDefault({});
		setTempPanel_Info({});
	};

	// ─── Three-phase (product type 8): SIM authentication ─────────────────────
	// After the device is registered, the device sends msg-id 82 (SIM config).
	// messageDistributor rebroadcasts it as "SIM_Status_Update". We wait for that
	// event (with a 10s safety timeout) and then move on to the configuration
	// screen. The BLE/socket connection is intentionally kept alive here so the
	// configuration messages (msg-id 49) can still reach the device — the
	// connection is torn down later in FinalSuccessFunc, via onConfigurationComplete.
	const handleSIMAuthentication = (receiveddata) => {
		return new Promise((resolve) => {
			let mainTimeout = null;
			let resolved = false;

			const detachListener = () => {
				appEventEmitter.off("SIM_Status_Update", SimStatusHandler);
				simListenerRef.current = null;
			};

			const SimStatusHandler = (simStatus) => {
				// Ignore SIM events belonging to other devices
				if (simStatus?.serial_no && simStatus.serial_no !== receiveddata?.serial_no) return;
				if (resolved) return;
				resolved = true;
				if (mainTimeout) clearTimeout(mainTimeout);
				detachListener();
				setSimAuthLoading(false);

				if (simStatus?.sim_exists) {
					DialogService.show({
						model: 3,
						title: "SIM Detected",
						desc: "Your device SIM has been detected and verified. Proceeding with configuration.",
						but2Text: "OK",
						but2Func: () => {
							navigateToDeviceConfiguration(receiveddata);
							resolve(true);
						},
					});
				} else {
					DialogService.show({
						model: 3,
						title: "SIM Not Detected",
						desc: "No SIM was found in your device. You can configure it later from device settings.",
						but2Text: "Continue",
						but2Func: () => {
							navigateToDeviceConfiguration(receiveddata);
							resolve(true);
						},
					});
				}
			};

			// Keep a ref so screen-unmount cleanup can detach a still-pending listener
			simListenerRef.current = SimStatusHandler;
			appEventEmitter.on("SIM_Status_Update", SimStatusHandler);
			setSimAuthLoading(true);

			mainTimeout = setTimeout(() => {
				if (resolved) return;
				resolved = true;
				detachListener();
				setSimAuthLoading(false);
				DialogService.show({
					model: 3,
					title: "SIM Verification Timeout",
					desc: "Device did not respond in time. Proceeding to configuration — you can verify SIM status later.",
					but2Text: "Continue",
					but2Func: () => {
						navigateToDeviceConfiguration(receiveddata);
						resolve(true);
					},
				});
			}, 10000);
		});
	};

	const navigateToDeviceConfiguration = (receiveddata) => {
		navigation.navigate("DeviceConfigurationScreen", {
			device_id: receiveddata?.device_id ?? device_Id,
			serial_no: receiveddata?.serial_no ?? serial?.serial_no,
			user_id: user_id,
			motor_id: 0,
			product_id: productTypeinString,
			switchData: receiveddata,
			// Runs after the user saves the configuration on DeviceConfigurationScreen.
			// Show the "Device added successfully" confirmation at the very end of the
			// three-phase flow, then finish → Unlinked Devices.
			onConfigurationComplete: async () => {
				DialogService.show({
					model: 3,
					title: "Device added successfully",
					desc: "You can change the device-related settings in the Device Settings section.",
					but2Text: Globalstrings.ok,
					but2Func: () => {
						FinalSuccessFunc(receiveddata);
					},
				});
			},
		});
	};

	const onSubmit = async (values) => {
		// console.warn("valuesssssssssssss", JSON.stringify(values));
		setIsapicall(true);
		let panelInfo = getTempPanel_Info();
		var All_Device = [...associative_devices];
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[10] + "2",
			`Data: ${JSON.stringify(All_Device)}`,
		);

		let switchesWithAppLock = [];

		if (productTypeinString == "9") {
			switchesWithAppLock = [
				{
					switch_id: initialValue?.switches?.[0]?.switch_id || "1",
					switch_name: values.switch_name,
					switch_type: values.switch_type,
					switch_image: values.switch_image,
					src_name: true,
					...(panelInfo?.mode_selection?{thermostat_id: 2}:{}),
					timer_dur: 0,
					set_timer: false,
					app_switch_lock: false,
					enrg_id: "0",
				},
			];
		} else {
			switchesWithAppLock = values.switches.map((sw) => {
				// const normalizedSwitchType = normalizeSwitchType(sw?.switch_type);
				const switchDetails = switchList?.find((item) => item?.switch_id === sw?.switch_id) || {};
				// const irMeta = getSwitchMetaByType(normalizedSwitchType, switchDetails?.irData || {});

				return {
					...sw,
					...(switchDetails?.irData || {}),
					app_switch_lock: switchLockStates[sw.switch_id] || false,
					...(sw?.is_dimmer_supported == 1 && {
						current_level: FAN_CONTROL_CONFIG[3],
					}),
				};
			});
		}

		let devicedata = {
			device_id: device_Id,
			switches: switchesWithAppLock,
			node_type: String(panelInfo?.node_type ?? ""), //single node or double
		};
		if (associativeDevice) {
			deviceDetailsApiFunc(devicedata).then(async () => {
				if (productTypeinString == "9") {
					addThermoFeature();
					let thermosettingsPayload = getThermoSettingsPayload();
					if (Object.values(thermosettingsPayload).length) {
						apiService(thermosettingsPayload);
					}
				}

				const relaySettings = Object.fromEntries(
					switchesWithAppLock.map((sw) => [sw.switch_id, { app_switch_lock: sw.app_switch_lock }]),
				);
				dispatch(
					updateAllRelaysSettings({
						serial_no: serial.serial_no,
						settings: relaySettings,
					}),
				);
				setThermoSettingsPayload({});
				setThermFeature({});
			});
		}
	};

	const onSubmit1 = async (values) => {
		let panelInfo = getTempPanel_Info();

		let switchesWithAppLock = initialValue?.switches?.map((sw) => ({
			...sw,
			switch_type:
				sensorType == 1
					? "Water Level"
					: serial?.hardware_type == 6
					? "szephyr"
					: serial?.hardware_type == 0
					? "smampmax"
					: "smazer",
			switch_image:
				sensorType == 1
					? "WaterLevel.webp"
					: serial?.hardware_type == 6
					? "szephyr.webp"
					: serial?.hardware_type == 0
					? "smampmax.webp"
					: "smazer.webp",
			switch_name: panelName,
			...(sensorType == 1 && { capacity: values.capacity, timer_dur: 0, set_timer: false }),
			app_switch_lock: switchLockStates[sw.switch_id] || false,
			...(sw?.is_dimmer_supported == 1 && { current_level: FAN_CONTROL_CONFIG[3] }),
		}));

		let devicedata;

		if (sensorType == 1) {
			devicedata = {
				device_id: device_Id,
				switches: switchesWithAppLock,
				node_type: String(panelInfo?.node_type ?? ""), //single node or double
			};
		} else if (values.productType == 0) {
			devicedata = {
				device_id: device_Id,
				serial_no: serial?.serial_no,
				switches: switchesWithAppLock,
				node_type: String(panelInfo?.node_type ?? ""), //single node or double
			};
		} else {
			devicedata = {
				serial_no: serial?.serial_no,
				device_id: device_Id,
				switches: switchesWithAppLock,
				node_type: String(panelInfo?.node_type ?? ""), //single node or double
				brand_name: values.brand_name,
				model_name: values.model_name,
				capacity: values.capacity,
			};
		}

		if (serial?.hardware_type == 0 || serial?.hardware_type == 1) {
			const devLedQuiteMode = {
				dev_led_quiet_mode: values.ledQuiteMode,
			};
			let { frame } = await deviceConfig(devLedQuiteMode);
			sendMessage(frame, serial?.serial_no, undefined, undefined, undefined, 48);
		}

		if (associativeDevice) {
			deviceDetailsApiFunc(devicedata, sensorType == 1 ? false : true).then(() => {
				const relaySettings = Object.fromEntries(
					switchesWithAppLock.map((sw) => [
						sw.switch_id,
						{
							app_switch_lock: sw.app_switch_lock,
						},
					]),
				);

				dispatch(
					updateAllRelaysSettings({
						serial_no: serial.serial_no,
						settings: relaySettings,
					}),
				);
			});
		}
	};

	const panelInfoUpdate = () => {
		let device_name_Create = DEFAULT_SWITCHBOARD;
		if (!associative_devices.length) {
			device_name_Create = DEFAULT_SWITCHBOARD + associative_devices.length;
		} else {
			var deviceName_exists_Check = associative_devices?.findIndex(
				(ele) =>
					ele.serial_no != serial.serial_no &&
					ele.name == DEFAULT_SWITCHBOARD + associative_devices.length,
			);
			saveConsole("Same device_Name found or not", deviceName_exists_Check, "", "");
			if (deviceName_exists_Check == -1) {
				device_name_Create = DEFAULT_SWITCHBOARD + associative_devices.length;
			} else {
				device_name_Create = DEFAULT_SWITCHBOARD + "_" + associative_devices.length;
			}
		}
		deviceNameUpdate1(device_name_Create);
		return device_name_Create;
	};

	const goBack = async (res, device_index) => {
		clearTimeout(authTimeoutRef.current);
		authTimeoutRef.current = null;
		setIsLoading((nextState) => {
			asynchrousGoBack(nextState, res, device_index);
			return nextState;
		});
	};

	const asynchrousGoBack = async (nextState, res, device_index) => {
		try {
			saveConsole("ASYNCHROUSGOBACK", nextState, res, device_index);
			var loadingState;
			loadingState = nextState;
			let payloadData = getAddDevicePayload();
			let latitude = payloadData.data?.latitude;
			let longitude = payloadData.data?.longitude;

			let payload = {
				baseUrl: "https://api.timezonedb.com",
				url: `/v2.1/get-time-zone?key=U82VVOG7KO06&format=json&by=position&lat=${latitude}&lng=${longitude}`,
				method: "get",
			};
			let timezone_response = await apiService(payload);
			if (timezone_response?.data?.status === "OK") {
				const region = timezone_response.data.countryName || "";
				const timezone = timezone_response.data.zoneName || "";

				payloadData = {
					...payloadData,
					data: {
						...payloadData.data,
						...(productTypeinString == "9" ? { periodic_on_off: true } : {}),
						region,
						timezone,
					},
				};

				let updateData = {
					serial_no: serial?.serial_no,
					settings: {
						region,
						timezone,
					},
				};
				dispatch(updateDeviceSettings(updateData));

				const response = await apiService(payloadData);

				if (
					response?.status >= 200 &&
					response?.status <= 299 &&
					response?.data?.status == "success"
				) {
					setTempDevice_Id(response?.data?.data?.device_Id);
					let deviceTimeZone = getDeviceTimeZone();
					setDeviceTimeZone({
						installationEpoch: deviceTimeZone?.installationEpoch ?? "",
						timezone: timezone,
					});
					EventEmitter.emit("Device_ID_Update_Function", response?.data?.data);
				} else if (response?.data?.status_code == 1001) {
					let buffer = await getoffline_buffer_api();
					setAllDevicesList([]);
					serialNumberUnauthorisedByServer(data?.serial_no, buffer, 0);
					saveConsole("serialNumber Unauthorised By Server called by API ", data?.serial_no);
				} else {
					if (response?.data?.message === "Device maximum connection count reached") {
						toastShow(response?.data?.message);
					}
				}
				if (loadingState && !connectivity) {
					let name = panelInfoUpdate();

					let e = {
						auto_onoff_enable: false,
						sch_ovr_auto_onoff: false,
						dev_led_quiet_mode: false,
						high_temp_thrs: Default_HighTemperature,
						low_temp_thrs: Default_LowTemperature,
						heatingDuration: Default_Duration_ON,
						inverse_Duration: Default_Duration_OFF,
						infinityOn_Toggle: Default_Infinity_Toggle,
					};
					if (res) {
						let { datas } = await deviceConfig(e, name);
						offline_buffer_storage(serial.serial_no, [{ json: datas, ack: 0 }]);
					}
					let source = {
						auto_onoff_enable: e.auto_onoff_enable,
						sch_ovr_auto_onoff: e.sch_ovr_auto_onoff,
						high_temp_thrs: e.high_temp_thrs,
						low_temp_thrs: e.low_temp_thrs,
						heating_dur_usg_limit: e.heatingDuration,
						inverse_schedule_dur: e.inverse_Duration,
						infinityOn_Toggle: e.infinityOn_Toggle,
						brand_name: "",
						model_name: "",
						capacity: "",
						room_size: "",
						serial_no: serial.serial_no,
						name: name,
					};
					await deviceStateUpdate(
						associative_devices,
						source,
						data.serial_no,
						MODULE_NUMBER[10] + "5",
					);
					setScreenInitalize(false);
					ConnectionHandler.demolishConnection();

					SuccessNavigation();

					setTimeout(() => {
						setRouterIp("0");
						setDeviceIp("0");
						setBluetoothId("0");
						setConnectionSuccess(false);
						setFactoryDefault({});
						setTempPanel_Info({});
					}, 3000);
					return true;
				} else {
					if (isVerifySuccessRef.current) {
						toastShow(Globalstrings.verifyComplete);
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE[6],
							MODULE_NUMBER[10] + "6",
							"Authentication success in background",
						);
						return false;
					} else {
						ConnectionHandler.demolishConnection();

						SuccessNavigation();

						return true;
					}
				}
			} else {
				let index = associative_devices?.findIndex(
					(asso_device) => asso_device.serial_no == serial.serial_no,
				);
				DialogService.show({
					model: 3,
					title: Globalstrings.VerificationTimeout,
					desc: Globalstrings.deviceCouldNotConnect,
					note: LocalStrings.PleaseCheckYourDeviceConnection,

					but2Text: Globalstrings.ok,
					iconText: "info",
					but2Func: () => goBack(true, index),
				});
				return true;
			}
		} catch (error) {
			const message = error?.response?.data?.message || error?.message;
			if (message == `User already mapped with this device`) {
				toastShow("User already mapped with this device");
				saveConsole("User already mapped with this device", data?.serial_no);
				navigation.navigate("initalScreen", { screen: "DashBoard" });
			}
			saveConsole("ERROR IN ASYNCHROUSGOBACK", error, "", "");
		}
	};

	const AuthSuccessCheck = useCallback(
		async (serial_no) => {
			if (isVerifySuccessRef.current) {
				if (serial_no == serial.serial_no) {
					if (hasShownDialogRef.current) {
						saveConsole("Dialog already shown, skipping...", "", "", "");
						return;
					}
					clearTimeout(authTimeoutRef.current);
					authTimeoutRef.current = null;
					setIsLoading(false);

					appEventEmitter.off("AuthenticationSuccessCheck", AuthSuccessCheck);
					hasShownDialogRef.current = true;
					DialogService.show({
						model: 4,
						title: "Add Device",
						desc: "Device name",
						input2Plac: "e.g. Living Room AC",
						input2Value: "",
						but1Text: "",
						but2Text: "Save Device",
						illustration: () => <AddDeviceIllustration />,
						hint: "Give your device a unique name to find it easily.",
						isClose: isClose,
						but1Func: () => {},
						but2Func: async (name) => {
							if (isSavingRef.current) {
								return;
							}
							isSavingRef.current = true;

							const trimmedName = name.trim();

							if (!trimmedName || trimmedName.trim().length === 0) {
								setIsClose(false);
								toastShow("Panel name cannot be empty.");
								isSavingRef.current = false;
							} else if (hasEmoji(trimmedName)) {
								setIsClose(false);
								toastShow("Panel name cannot accept emoji");
								isSavingRef.current = false;
							} else if (hasSpecialChar(trimmedName)) {
								setIsClose(false);
								toastShow("Panel name cannot contain special characters");
								isSavingRef.current = false;
							} else if (trimmedName.length < 3) {
								setIsClose(false);
								toastShow("Please enter at least 3 characters for the panel name.");
								isSavingRef.current = false;
							} else if (trimmedName.length > 25) {
								setIsClose(false);
								toastShow("Panel name must not exceed 25 characters.");
								isSavingRef.current = false;
							} else {
								const internetCheck = await pingInternet();
								if (!internetCheck) {
									toastShow("No internet connection. Please try again later.");
									isSavingRef.current = false;
									return;
								}
								DialogService.hide();
								setLoader(true);
								setIsClose(true);
								setPanelName(trimmedName);
								setBreadcrumb((prev) => [...prev.slice(0, -1), trimmedName]);

								let payloadData = getAddDevicePayload();

								let latitude = payloadData.data?.latitude;
								let longitude = payloadData.data?.longitude;

								let payload = {
									baseUrl: "https://api.timezonedb.com",
									url: `/v2.1/get-time-zone?key=U82VVOG7KO06&format=json&by=position&lat=${latitude}&lng=${longitude}`,
									method: "get",
								};

								try {
									let timezone_response = await apiService(payload);
									try {
										if (timezone_response?.data?.status === "OK") {
											const region = timezone_response.data.countryName || "";
											const timezone = timezone_response.data.zoneName || "";

											payloadData = {
												...payloadData,
												data: {
													...payloadData.data,
													...(productTypeinString == "9" ? { periodic_on_off: true } : {}),

													region,
													timezone,
												},
											};

											let updateData = {
												serial_no: serial?.serial_no,
												settings: {
													region,
													timezone,
												},
											};
											dispatch(updateDeviceSettings(updateData));
											// dispatch(settingInfoUpdate(updateData));
										} else {
											payloadData = {
												...payloadData,
												data: {
													...payloadData.data,
													...(productTypeinString == "9" ? { periodic_on_off: true } : {}),

													region: "null",
													timezone: "null",
												},
											};

											let updateData = {
												serial_no: serial?.serial_no,
												settings: {
													region: "null",
													timezone: "null",
												},
											};
											dispatch(updateDeviceSettings(updateData));
											// dispatch(settingInfoUpdate(updateData));
										}
									} catch (error) {
										saveConsole("ERROR IN TIMEZONE UPDATE", error, "", "");
									}

									const response = await apiService(payloadData);

									if (
										response?.status >= 200 &&
										response?.status <= 299 &&
										response?.data?.status == "success"
									) {
										if (initialValue?.switches?.length) {
											setLoader(false);
										}
										setTempDevice_Id(response?.data?.data?.device_Id);
										getSwitchTypes();
										EventEmitter.emit("Device_ID_Update_Function", response?.data?.data);
										let deviceTimeZone = getDeviceTimeZone();
										setDeviceTimeZone({
											installationEpoch: deviceTimeZone?.installationEpoch ?? "",
											timezone: timezone_response?.data?.zoneName,
										});

										await deviceNameUpdate(trimmedName);

										let appidconfig = getAppIdConfig(serial_no);
										const user_id = store.getState()?.user_state?.user_id;
										appidupdateAPI(serial_no, user_id, appidconfig.app_id, appidconfig.token_key);
									} else if (response?.data?.status_code == 1001) {
										let buffer = await getoffline_buffer_api();
										setAllDevicesList([]);
										serialNumberUnauthorisedByServer(data?.serial_no, buffer, 0);
										saveConsole("serialNumber Unauthorised By Server called by API ", data?.serial_no);
										setLoader(false);
									} else {
										if (response?.data?.message === "Device maximum connection count reached") {
											toastShow(response?.data?.message);
										}
										if (response?.status === 400) {
											isSavingRef.current = false;
											clearTimeout(authTimeoutRef.current);
											authTimeoutRef.current = null;
											ConnectionHandler.demolishConnection();

											// SuccessNavigation();
											// toastShow("Device could not be added. Redirecting to Home.");
											SuccessNavigation(true);
										}

										setLoader(false);
									}
								} catch (error) {
									const message = error?.response?.data?.message || error?.message;
									if (message == `User already mapped with this device`) {
										toastShow("User already mapped with this device");
										saveConsole("User already mapped with this device", data?.serial_no);
										navigation.navigate("initalScreen", { screen: "DashBoard" });
										setLoader(false);
									} else {
										isSavingRef.current = false;
										saveConsole("ERROR IN ADDDEVICE FUNCTION", error, "", "");
										setLoader(false);
										toastShow("Something went wrong. Please try again.");
									}
								}
							}
						},
					});
				} else {
					clearTimeout(authTimeoutRef.current);
					authTimeoutRef.current = null;
				}
			}
		},
		[
			serial.serial_no,
			panelName,
			isClose,
			data,
			navigation,
			setIsLoading,
			setIsClose,
			setLoader,
			setPanelName,
			setBreadcrumb,
		],
	);

	useEffect(() => {
		appEventEmitter.on("AuthenticationSuccessCheck", AuthSuccessCheck);

		return () => {
			appEventEmitter.off("AuthenticationSuccessCheck", AuthSuccessCheck);
		};
	}, [AuthSuccessCheck]);

	const auth_res_not_received = () => {
		if (authTimeoutRef.current) {
			clearTimeout(authTimeoutRef.current);
		}
		saveConsole("auth_res_not_received Outside", authTimeoutRef.current);
		authTimeoutRef.current = setTimeout(() => {
			let details = associative_devices;

			let index = associative_devices?.findIndex(
				(asso_device) => asso_device.serial_no == serial.serial_no,
			);

			if (connectivity) {
				clearTimeout(authTimeoutRef.current);
				authTimeoutRef.current = null;
			} else {
				clearTimeout(authTimeoutRef.current);
				authTimeoutRef.current = null;
				isVerifySuccessRef.current = false;
				DialogService.show({
					model: 3,
					title: Globalstrings.VerificationTimeout,
					desc: Globalstrings.deviceCouldNotConnect,
					note: LocalStrings.PleaseCheckYourDeviceConnection,

					but2Text: Globalstrings.ok,
					iconText: "info",
					but2Func: () => goBack(true, index),
				});
			}
		}, 45000);
	};

	const forceBackOff = () => {
		return true;
	};

	const Un_registered_serial_number_fun = () => {
		clearTimeout(authTimeoutRef.current);
		authTimeoutRef.current = null;
		setIsLoading(false);
		setScreenInitalize(false);
		ConnectionHandler.demolishConnection();

		SuccessNavigation(true);
	};

	useEffect(() => {
		setScreenInitalize(true);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[10] + "1",
			`ENTERING ADD_DEVICE SCREEN: ${JSON.stringify(serial)}`,
		);
		getSwitchTypes();
		auth_res_not_received();
		EventEmitter.on("Un_registered_serial_number", Un_registered_serial_number_fun);
		BackHandler.addEventListener("hardwareBackPress", forceBackOff);
		appEventEmitter.on("panel_info", updateSwitches);
		return () => {
			if (authTimeoutRef.current) {
				clearTimeout(authTimeoutRef.current);
				authTimeoutRef.current = null;
			}
			BackHandler.removeEventListener("hardwareBackPress", forceBackOff);
			EventEmitter.off("Un_registered_serial_number", Un_registered_serial_number_fun);
			appEventEmitter.off("panel_info", updateSwitches);
			if (simListenerRef.current) {
				appEventEmitter.off("SIM_Status_Update", simListenerRef.current);
				simListenerRef.current = null;
			}
		};
	}, []);

	const getSwitchTypes = async (retryCount = 3) => {
		const payload = {
			method: "get",
			url: "admin/get-switch-types",
			data: "",
		};

		try {
			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status <= 299 && response?.data?.SwitchTypes) {
				let list = response?.data?.SwitchTypes;
				setFilterList([...list]);
			} else {
				if (retryCount > 0) {
					setTimeout(() => getSwitchTypes(retryCount - 1), 1000); // retry after 1s
				}
			}
		} catch (error) {
			if (retryCount > 0) {
				setTimeout(() => getSwitchTypes(retryCount - 1), 1000);
			}
		}
	};

	if (isLoading === true) {
		return (
			<>
				{CONSOLE && (
					<TouchableOpacity
						{...elementProps("SignIn_ShareIconButton")}
						style={{
							zIndex: 1,
							position: "absolute",
							top: 10,
							right: 50,
							// paddingTop: hpFromPx(10),
							// paddingLeft: wpFromPx(20),
						}}
						onPress={() => uploadFilesApi()}
					>
						<ShareIconSVG
							{...elementProps("SignIn_ShareIconSVG")}
							color={"black"}
							width={wpFromPx(40)}
							height={hpFromPx(40)}
						/>
					</TouchableOpacity>
				)}
				<View
					{...elementProps("AddDevices_LoadingContainer")}
					style={{
						flex: 1,
						justifyContent: "center",
						alignItems: "center",
						backgroundColor: theme.colors.background,
					}}
				>
					<Text
						{...elementProps("AddDevices_VerifyingText")}
						style={{
							color: theme.colors.textPrimary,
							fontSize: 18,
						}}
					>
						{LocalStrings.VerifyingSmaZer}
					</Text>
					<Text
						{...elementProps("AddDevices_NoteText")}
						style={{
							color: theme.colors.textPrimary,
							paddingTop: 10,
							paddingHorizontal: 10,
						}}
					>
						{Globalstrings.NotePleaseDontLockPutYourMobileInTheBackgroundWhilePairing}
					</Text>
					<View {...elementProps("AddDevices_LottieContainer")} style={{ paddingTop: 5 }}>
						<LottieView
							{...elementProps("AddDevices_LottieAnimation")}
							style={{
								height: 400,
								width: 800,
							}}
							source={require("lottieAssets/lottie_loading 2.json")}
							autoPlay={true}
						/>
					</View>
				</View>
			</>
		);
	}

	return (
		<SafeAreaView {...elementProps("AddDevices_SafeArea")} style={{ flex: 1 }}>
			<LinearGradient
				{...elementProps("AddDevices_BackgroundGradient")}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				colors={["rgba(255, 255, 255, 1)", "rgba(255, 255, 255, 1)"]}
				style={{
					width: "100%",
					height: "100%",
					flexDirection: "column",
					justifyContent: "space-between",
				}}
			>
				{/* <ImageBackground
					{...elementProps("AddDevices_BackgroundImage")}
					source={BACKGROUND_IMAGE}
					style={{ flex: 1, width: "100%", height: "100%" }}
					resizeMode="cover"
				> */}
				<>
					<View
						{...elementProps("AddSwitch_MainContainer")}
						style={{
							paddingHorizontal: "3%",
							flex: 1,
							backgroundColor: theme.colors.background,
						}}
					>
						<View {...elementProps("AddSwitch_Header")} style={styles.header}>
							<Text
								{...elementProps("AddSwitch_HeaderTitle")}
								style={{
									color:
										serial?.hardware_type == 5 || serial?.hardware_type == THREE_PHASE
											? theme.colors.textPrimary
											: PRIMARY_COLOR,
									fontFamily: FONT_FAMILY_BOLD,
									fontSize: isTablet ? rfFromPx(27) : 23,
									paddingVertical: "3%",
								}}
							>
								Add Switch
							</Text>
						</View>

						<Text
							{...elementProps("AddSwitch_SubTitle")}
							style={{
								fontSize: isTablet ? rfFromPx(16) : 13,
								color:
									serial?.hardware_type == 5 || serial?.hardware_type == THREE_PHASE
										? theme.colors.textPrimary
										: PRIMARY_COLOR,
								fontWeight: "400",
								fontFamily: FONT_FAMILY_REGULAR,
								textAlign: "center",
								paddingVertical: "3%",
							}}
						>
							{serial?.hardware_type == "5" || serial?.hardware_type == THREE_PHASE
								? "Select the appropriate switch type to continue."
								: serial?.hardware_type == "0"
								? "Configure your device"
								: serial?.hardware_type == "6"
								? "Configure your air conditioner"
								: serial?.hardware_type == "9"
								? "Configure your Thermostat" // ── Thermostat subtitle ──
								: "Configure your water heater"}
						</Text>

						{/* <Text
								{...elementProps("AddSwitch_Breadcrumbs")}
								style={[
									styles.breadcrumbs,
									{
										color:
											serial?.hardware_type == 5
												? app_theme.mode === "dark"
													? "rgba(242, 242, 242, 1)"
													: "rgba(50, 50, 50, 1)"
												: PRIMARY_COLOR,
										fontSize: isTablet ? rfFromPx(17) : 15,
									},
								]}
							>
								{breadcrumb.join(" > ")}
							</Text> */}
						{serial?.hardware_type != "5" && serial?.hardware_type != THREE_PHASE ? (
							<AddSwitchComp
								panelName={panelName}
								product_type={serial?.hardware_type}
								filterList={filterList}
								// initialValue={initialValue}
								handleAppLockClick={() => {
									setShowAppLockModal(true);
									setModalSwitchNames(initialValue.switches || []);
								}}
								// onSubmit={onSubmit}
								onSubmit1={productTypeinString == "9" ? onSubmit : onSubmit1}
								sensorType={sensorType}
							/>
						) : (
							<Formik
								enableReinitialize={true}
								initialValues={initialValue}
								validationSchema={RegistrationvalidationSchema}
								onSubmit={onSubmit}
							>
								{({
									values,
									errors,
									touched,
									handleChange,
									handleBlur,
									setFieldValue,
									handleSubmit,
								}) => (
									<View {...elementProps("AddSwitch_FormContainer")} style={{ flex: 1 }}>
										<ScrollView
											{...elementProps("AddSwitch_ScrollView")}
											style={{
												flex: 1,
												backgroundColor:
													serial?.hardware_type == 5 || serial?.hardware_type == THREE_PHASE
														? app_theme.mode === "dark"
															? SECONDARY_COLOR
															: "#rgba(242, 242, 242, 1)"
														: null,
											}}
											contentContainerStyle={{ paddingBottom: 80 }}
											keyboardShouldPersistTaps="handled"
											// showsVerticalScrollIndicator={false}
										>
											<FlatList
												{...elementProps("AddSwitch_FlatList")}
												data={values.switches || []}
												keyExtractor={(_, idx) => idx.toString()}
												renderItem={({ item, index }) => {
													const requiredTypes =
														serial?.hardware_type == "5" && item?.is_dimmer_supported
															? getRequiredSwitchTypes(DEVICE_TYPE.DIMMER)
															: item?.is_sense_sup && item?.sense_type?.includes(3)
															? getRequiredSwitchTypes(DEVICE_TYPE.IR_SENSOR)
															: item?.is_sense_sup && item?.sense_type?.includes(2)
															? getRequiredSwitchTypes(DEVICE_TYPE.MOTION_SENSOR)
															: item?.is_sense_sup && item?.sense_type?.includes(4)
															? getRequiredSwitchTypes(DEVICE_TYPE.MULTI_SENSOR)
															: item?.is_sense_sup && item?.sense_type?.includes(1)
															? getRequiredSwitchTypes(DEVICE_TYPE.WATER_SENSOR)
															: null;

													const switchTypeList = getFilteredSwitchType(filterList, requiredTypes);

													return (
														<SwitchName
															{...elementProps(`SwitchName_Input_${index}`)}
															key={index}
															value={item.switch_name}
															onChangeText={handleChange(`switches[${index}].switch_name`)}
															onBlur={handleBlur(`switches[${index}].switch_name`)}
															error={errors.switches?.[index]?.switch_name}
															touched={touched.switches?.[index]?.switch_name}
															typeError={errors.switches?.[index]?.switch_type}
															typeTouched={touched.switches?.[index]?.switch_type}
															placeholder="Enter Switch Name"
															filterList={switchTypeList}
															onSelect={(selectedItem) => {
																const rawSwitchType = selectedItem?.switch_type ?? selectedItem?.value ?? "";
																const rawSwitchImage = selectedItem?.switch_image ?? selectedItem?.value ?? "";
																setFieldValue(`switches[${index}].switch_type`, rawSwitchType);
																setFieldValue(`switches[${index}].switch_image`, rawSwitchImage);
																setFieldValue(`switches[${index}].timer_dur`, 0);
																setFieldValue(`switches[${index}].set_timer`, false);
																handleBlur(`switches[${index}].switch_type`);
															}}
															typeValue={item.switch_type}
															itemList={item}
															sens_connected={item?.sense_type ?? []}
															onIRSave={(data) => {
																const updated = [...switchList];
																updated[index] = { ...updated[index], irData: data };
																setSwitchList(updated);
															}}
														/>
													);
												}}
											/>

											{typeof errors.switches === "string" && (
												<Text
													{...elementProps("AddSwitch_ErrorMessage")}
													style={{
														width: "100%",
														textAlign: "center",
														color: "red",
														paddingHorizontal: 16,
													}}
												>
													{errors.switches}
												</Text>
											)}
											{typeof errors.switch_name === "string" && (
												<Text
													{...elementProps("AddSwitch_ErrorMessage")}
													style={{
														width: "100%",
														textAlign: "center",
														color: "red",
														paddingHorizontal: 16,
													}}
												>
													{errors.switch_name}
												</Text>
											)}
										</ScrollView>

										<View
											{...elementProps("AddSwitch_ButtonContainer")}
											style={styles.bottomButtonContainer}
										>
											{/* Compute button enabled state once and reuse for both Save and App Lock */}
											{(() => {
												const allFieldsFilled = values.switches?.every(
													(sw) => sw.switch_name?.trim() && sw.switch_type,
												);

												const names = values.switches
													?.map((sw) => sw.switch_name?.trim())
													.filter((name) => name);
												const hasDuplicates = names?.length !== new Set(names).size;

												const hasInvalidLength = values.switches?.some(
													(sw) => sw.switch_name?.trim().length > 25,
												);

												const isButtonEnabled =
													(initialValue?.switches?.length ?? 0) > 0 &&
													allFieldsFilled &&
													!hasDuplicates &&
													!hasInvalidLength;

												return (
													<>
														<AnimatedVisibility isVisible={isButtonEnabled} style={{ marginBottom: 10 }}>
															<PressableEx
																{...elementProps("AddSwitch_AppLockButton")}
																style={[styles.bottomButton, styles.appLockButton]}
																onPress={() => {
																	setModalSwitchNames(values.switches || []);
																	setShowAppLockModal(true);
																}}
																activeOpacity={0.7}
															>
																<Text
																	{...elementProps("AddSwitch_AppLockButton_Text")}
																	style={[styles.buttonText, { color: SECONDARY, fontWeight: "400" }]}
																>
																	App Switch Lock
																</Text>
															</PressableEx>
														</AnimatedVisibility>
													</>
												);
											})()}

											<PressableEx
												{...elementProps("AddSwitch_SaveButton")}
												style={[
													styles.bottomButton,
													(() => {
														const allFieldsFilled = values.switches?.every(
															(sw) => sw.switch_name?.trim() && sw.switch_type,
														);

														const names = values.switches
															?.map((sw) => sw.switch_name?.trim())
															.filter((name) => name);
														const hasDuplicates = names?.length !== new Set(names).size;

														const hasInvalidLength = values.switches?.some(
															(sw) => sw.switch_name?.trim().length > 25,
														);

														const isButtonEnabled =
															(initialValue?.switches?.length ?? 0) > 0 &&
															allFieldsFilled &&
															!hasDuplicates &&
															!hasInvalidLength;

														return isButtonEnabled ? styles.bottomButtonActive : styles.bottomButtonInactive;
													})(),
												]}
												onPress={() => {
													const allFieldsFilled = values.switches?.every(
														(sw) => sw.switch_name?.trim() && sw.switch_type,
													);

													const names = values.switches
														?.map((sw) => sw.switch_name?.trim())
														.filter((name) => name);
													const hasDuplicates = names?.length !== new Set(names).size;

													const hasInvalidLength = values.switches?.some(
														(sw) => sw.switch_name?.trim().length > 25,
													);

													if (!allFieldsFilled) {
														toastShow("Please fill all switch names and types");
														return;
													}

													if (hasDuplicates) {
														toastShow("Switch names must be unique");
														return;
													}

													if (hasInvalidLength) {
														toastShow("Switch name must not exceed 25 characters");
														return;
													}

													handleSubmit();
												}}
												activeOpacity={0.7}
											>
												<Text {...elementProps("AddSwitch_SaveButton_Text")} style={styles.buttonText}>
													Save
												</Text>
											</PressableEx>
										</View>
									</View>
								)}
							</Formik>
						)}
					</View>
				</>

				{/* App Switch Lock Modal */}
				<Modal
					{...elementProps("AppLockModal")}
					animationType="fade"
					transparent={true}
					visible={showAppLockModal}
					onRequestClose={() => setShowAppLockModal(false)}
				>
					<View
						{...elementProps("AppLockModal_Overlay")}
						style={{
							flex: 1,
							justifyContent: "center",
							alignItems: "center",
							backgroundColor: "rgba(0, 0, 0, 0.5)",
						}}
					>
						<View
							{...elementProps("AppLockModal_Container")}
							style={{
								backgroundColor: "white",
								borderRadius: 20,
								padding: 20,
								width: "85%",
								maxHeight: "80%",
							}}
						>
							{/* Close Icon */}
							<TouchableOpacity
								{...elementProps("AppLockModal_CloseButton")}
								style={{
									position: "absolute",
									top: 0,
									right: 15,
									zIndex: 1,
									padding: 5,
								}}
								onPress={() => setShowAppLockModal(false)}
								activeOpacity={0.7}
							>
								<Text
									{...elementProps("AppLockModal_CloseIcon")}
									style={{
										fontSize: 24,
										color: "rgba(121, 121, 121, 1)",
										fontWeight: "bold",
									}}
								>
									×
								</Text>
							</TouchableOpacity>

							<Text
								{...elementProps("AppLockModal_Title")}
								style={{
									fontSize: 22,
									fontWeight: "bold",
									textAlign: "left",
									marginBottom: 8,
									fontFamily: FONT_FAMILY_BOLD,
									color: SECONDARY_COLOR,
								}}
							>
								App Lock
							</Text>
							<Text
								{...elementProps("AppLockModal_Subtitle")}
								style={{
									fontSize: 14,
									textAlign: "left",
									marginBottom: 20,
									color: "rgba(121, 121, 121, 1)",
									fontFamily: FONT_FAMILY_REGULAR,
								}}
							>
								All switches are prevent control from the app.
							</Text>

							<ScrollView {...elementProps("AppLockModal_ScrollView")} style={{ maxHeight: 400 }}>
								{modalSwitchNames?.map((switchItem, index) => {
									const switchName =
										serial?.hardware_type != "5" && serial?.hardware_type != THREE_PHASE
											? panelName
											: switchItem.switch_name?.trim() || `Switch ${index + 1}`;
									const switchId = switchItem.switch_id;
									const isLocked = switchLockStates[switchId] || false;

									return (
										<View
											{...elementProps(`AppLockModal_SwitchItem_${index}`)}
											key={switchId}
											style={{
												flexDirection: "row",
												justifyContent: "space-between",
												alignItems: "center",
												paddingVertical: 12,
												borderWidth: 1,
												marginTop: 7,
												paddingHorizontal: 10,
												borderTopLeftRadius: 10,
												borderTopRightRadius: 10,
												borderBottomLeftRadius: 10,
												borderBottomRightRadius: 10,
												borderColor: "#E5E7EB",
												backgroundColor: "#F9FAFB",
											}}
										>
											<Text
												{...elementProps(`AppLockModal_SwitchName_${index}`)}
												style={{
													fontSize: 16,
													fontFamily: FONT_FAMILY_REGULAR,
													color: SECONDARY_COLOR,
												}}
											>
												{switchName}
											</Text>
											<ToggleSwitch
												{...elementProps(`AppLockModal_Toggle_${index}`)}
												isOn={isLocked}
												onColor="#C5A77D"
												offColor="rgba(197, 167, 125, 0.3)"
												size="medium"
												onToggle={() => {
													setSwitchLockStates((prev) => ({
														...prev,
														[switchId]: !isLocked,
													}));
												}}
											/>
										</View>
									);
								})}
							</ScrollView>

							<PressableEx
								{...elementProps("AppLockModal_DoneButton")}
								style={[styles.bottomButton, styles.bottomButtonActive, { marginTop: 20 }]}
								onPress={() => {
									setShowAppLockModal(false);
								}}
								activeOpacity={0.7}
							>
								<Text {...elementProps("AppLockModal_DoneButton_Text")} style={styles.buttonText}>
									Done
								</Text>
							</PressableEx>
						</View>
					</View>
				</Modal>

				{showPopup && (
					<BlurView
						{...elementProps("AddDevices_BlurOverlay")}
						style={{
							position: "absolute",
							top: 0,
							left: 0,
							right: 0,
							bottom: 0,
							zIndex: 10,
						}}
						blurType="light"
						blurAmount={10}
						reducedTransparencyFallbackColor="white"
					/>
				)}
				{Isapicall ||
					(loader && (
						<View
							{...elementProps("AddSwitch_LoaderContainer")}
							pointerEvents="auto"
							style={{
								height: "100%",
								position: "absolute",
								justifyContent: "center",
								alignItems: "center",
								width: "100%",
								zIndex: 9999,
							}}
						>
							<ActivityIndicator
								{...elementProps("AddSwitch_ActivityIndicator")}
								size="large"
								color={PRIMARY}
							/>
						</View>
					))}
				{simAuthLoading && (
					<View
						{...elementProps("SimAuth_LoaderContainer")}
						pointerEvents="auto"
						style={{
							height: "100%",
							width: "100%",
							position: "absolute",
							justifyContent: "center",
							alignItems: "center",
							backgroundColor: "rgba(0,0,0,0.35)",
							zIndex: 9999,
						}}
					>
						<ActivityIndicator size="large" color={PRIMARY} />
						<Text
							style={{
								marginTop: 16,
								color: "#ffffff",
								fontFamily: FONT_FAMILY_REGULAR,
								fontSize: 15,
							}}
						>
							Authenticating SIM…
						</Text>
					</View>
				)}
				{/* </ImageBackground> */}
			</LinearGradient>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	header: {
		width: "100%",
		position: "relative",
		textAlign: "center",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
	},
	dropdownTextStyle: {
		textAlign: "left",
		fontFamily: FONT_FAMILY_SEMIBOLD,
		fontSize: 15,
		fontWeight: "bold",
		flexDirection: "column",
		justifyContent: "space-evenly",
		color: "black",
	},
	breadcrumbs: {
		fontSize: rfFromPx(12),
		fontFamily: FONT_FAMILY_REGULAR,
		fontWeight: "400",
		color: "rgba(121, 121, 121, 1)",
		paddingTop: hpFromPx(18),
	},
	TextInput: {
		color: "#fff",
		borderWidth: 1,
		borderColor: "rgba(255,255, 255, 0.3)",
		borderRadius: 10,
		fontFamily: FONT_FAMILY_SEMIBOLD,
		fontSize: 15,
		height: 52,
		paddingVertical: "4%",
		paddingHorizontal: 15,
		backgroundColor: SECONDARY_COLOR,
	},
	bottomButtonContainer: {
		// position: "absolute",
		// left: 0,
		// right: 0,
		// bottom: 0,
		// backgroundColor: "yellow",
		padding: 16,
		// paddingBottom: 20,
	},

	formErrorText: {
		fontFamily: FONT_FAMILY_SEMIBOLD,
		fontSize: 13,
		color: "#d64045",
		textAlign: "left",
		paddingLeft: "5%",
	},
	container: {
		flex: 1,
		padding: "0%",
	},
	horizontal: {},
	fieldTitle: {
		fontSize: 15,
		color: "#C0C0C0",
		paddingVertical: 10,
		fontFamily: FONT_FAMILY_REGULAR,
	},
	helperText: {
		fontSize: 12,
		color: "gray",
		marginTop: "5%",
	},
	bottomButton: {
		borderRadius: 12,
		padding: 16,
		alignItems: "center",
		justifyContent: "center",
	},
	appLockButton: {
		backgroundColor: "#ffffff",
		borderLeftWidth: 1,
		borderRightWidth: 1,
		borderTopWidth: 1,
		borderBottomWidth: 1,
		borderColor: "#C5A77D",
	},
	bottomButtonActive: {
		backgroundColor: "#C5A77D", // Glowing, active state
	},
	bottomButtonInactive: {
		backgroundColor: "#c5a77d4f", // Dimmed, inactive state
		opacity: 0.5,
	},
	buttonText: {
		color: "#fff",
		textAlign: "center",
		fontWeight: "bold",
		fontSize: 16,
	},
	buttonTextDisabled: {
		opacity: 0.6,
	},
});

export default AddDevices;
