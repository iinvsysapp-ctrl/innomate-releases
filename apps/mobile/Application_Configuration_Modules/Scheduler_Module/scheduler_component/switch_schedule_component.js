import React, { useCallback, useEffect, useState, useRef, useLayoutEffect } from "react";
import {
	StyleSheet,
	FlatList,
	SafeAreaView,
	Image,
	View,
	Text,
	TouchableOpacity,
	ImageBackground,
	KeyboardAvoidingView,
	ScrollView,
	BackHandler,
	Platform,
	Animated,
	Vibration,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import ToggleSwitch from "toggle-switch-react-native";
import SchedulePopUpComponent from "./schedule_pop_up_component";
import { isSpecificScheduleRunning, scheduleEndTime_Func } from "../Schedule_Operation";
import { elementProps } from "../../../helper/elementid";
import Globalstrings from "../../Localisation/Localisation";
import withPreventDoubleClick from "../../commonScreen/withPreventDoubleClick";
import { useDispatch, useSelector } from "react-redux";
import DialogService from "../../Component_Layer/DialogBox/popUpClass";
import Syncoff from "react-native-vector-icons/MaterialCommunityIcons";
import EditIconSVG from "../../commonAssets/svg/edit_svg";
import MenuBarComponent from "../../Component_Layer/Menu/menu_component";
import SwitchToggle from "react-native-switch-toggle";

import {
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
	height,
	PRIMARY,
	PRIMARY_COLOR,
} from "../../common_constants";
import ButtonComponent from "../../Component_Layer/Button/button_component";
import HeaderComponent from "../../Component_Layer/Header/header_component";
import { apiService } from "../../api/api_service";
import {
	APP_CONFIG,
	DEFAULT_LIGHT_DIMMER,
	FAN_CONTROL,
	INSTANT_DIMMER_FLAG,
	LIGHT_DIMMER,
	PRODUCT_TYPE,
	SUB_URL,
} from "../../../constants";
import { useResponsive } from "./config";
import { BASEURL } from "../../api/base_url";
import { setONPanel } from "../../Utility_Layer/home_helper";
import ConnectionHandler from "../../Pairing_Communication_Module/Communication_Module/establish_Communication.js";
import { Formik } from "formik";
import * as Yup from "yup";
import BreadcrumbWithFilter from "../Components/BreadcrumbWithFilter";
import SwitchName from "../Components/SwitchName";
import {
	analyticsCardUpdate,
	PanelAllInformation_Update,
	PanelInformation_Update,
	remove_AllConnection,
	removeLoadingRedux,
	settingInfoUpdate,
} from "../../../Redux_Architecture/actions";
import OnOffToggleFunc from "../Components/OnOFFToggle";
import PeriodicComponent from "../Components/PeriodicComponent";
import BACKGROUND_IMAGE from "../Components/addDeviceBg.png";
import { toastShow } from "../../screenComponents/All_toast";
import LottieView from "lottie-react-native";

import Timer from "../../commonAssets/svg/Timer_svg";
import DisconnectedSVG from "../../commonAssets/svg/DisconnectedSVG.js";
import BackIcon_Component from "../Components/backIcon_Component";
import LoaderComponent from "../../Component_Layer/LoaderPage/loader_component";
import Lock_SVG from "../../commonAssets/svg/lock_svg";

import ExpandIcon_SVG from "../../commonAssets/svg/expandIconSvg";
import ClockIcon_SVG from "../../commonAssets/svg/clockIconSvg";
import { displayValue } from "../../Utility_Layer/timeformatter";
import { withPreventDoubleClickFunc } from "../../Service_Layer/NavigationService";
import { refreshAnalytics } from "../../../Analytics/helper.js";
import {
	getDeviceTimeZone,
	getDimmerControlValue,
	getQueryDimmerControlValue,
	getUserDetails,
	setDimmerControlValue,
	setQueryDimmerControlValue,
} from "../../pojoFile/common_pojo.js";
import EventEmitter from "../../../InstantSocket/eventEmitterStore.js";
import CalendarRepeatSVG from "../../commonAssets/svg/CalendarRepeatSVG.js";
import { getHoursInTimezone, getMinutesInTimezone } from "../../../Analytics/Utils.js";
import { getDayStartEpoch } from "../../../Analytics/Utils.js";
import { store } from "../../../Redux_Architecture/store.js";
import DimmerSlider from "../Components/dimmerSlider.js";
import { setDimmerLevel } from "../../commonFunctions/functionJson.js";
import { sendMessage } from "../../Pairing_Communication_Module/messageSender/messageSender.js";
const PressableEx = withPreventDoubleClick(TouchableOpacity);

const MenuObj = [
	{
		text_name: "Edit",
		icon_svg: <EditIconSVG />,
	},
	{
		text_name: "Timer",
		icon_svg: <Timer />,
	},
	{
		text_name: "Switch Lock",
		icon_svg: <Lock_SVG />,
	},
];

const SwitchScheduleComponent = (props) => {
	const { app_theme } = useSelector((state) => state.App_Theme);
	const navigation = useNavigation();
	const [selectedSwitch, setSelectedSwitch] = useState(props?.switchData);
	const toggleFadeAnim = useRef(new Animated.Value(0)).current;
	const onOff = useSelector((state) => state.OnOff_status?.onOff_data[props.serial_no]);
	const [showMenu, setShowMenu] = useState(false);
	const [loader, setLoader] = useState(false);
	const [schedulePopUp, setSchedulePopUp] = useState(false);
	const [deviceNameEditView, setDeviceNameEditView] = useState(false);
	const [filterList, setFilterList] = useState([]);
	const panelInfo = useSelector((state) => state.PanelInformation?.panelInfo);
	const loading_status = useSelector((state) => state.Loading_status?.loading_data);
	const [isopenclose, setIsOpenClose] = useState(false);

	const [deviceLocationBreadCrumb, setDeviceLocationBreadCrumb] = useState([]);
	const switch_index = panelInfo[props.serial_no]?.switches?.findIndex(
		(item) => item.switch_id === props?.switchData?.switch_id,
	);
	const settingsDetails = useSelector((state) => state.SettingInfo?.settingsDetails);

	const switchSetting =
		settingsDetails?.settings_Switches?.[props?.serial_no]?.[props?.switchData?.switch_id] ||
		false;
	const deviceSettings = settingsDetails?.settings_Switches?.[props?.serial_no];
	const currentSwitch = deviceSettings?.switches?.find(
		(sw) => sw.switch_id === String(props?.switchData?.switch_id),
	);
	const [AppLockOn, setAppLockOn] = useState(currentSwitch?.app_switch_lock || false);

	const Dispatch = useDispatch();

	const connectivity = useSelector(
		(state) =>
			state.Connection_type_status.connection_type[props.serial_no]?.connection || false,
	);
	const { isTablet } = useSelector((state) => state.SystemInfo);
	const shareScreenInfo = useSelector((state) => state.Share_Screen.shareScreen);
	const refreshTimeoutRef = useRef(null);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

	const RegistrationvalidationSchema = Yup.object().shape({
		switch_name: Yup.string()
			.required("Switch name is required")
			.max(25, "Max 25 characters allowed"),
		switch_type: Yup.string().required("Switch type is required"),
	});
	const dispatch = useDispatch();

	const [energyConsumed, setEnergyConsumed] = useState("");
	const [isProcessing, setIsProcessing] = useState(false);
	const deviceInstallation =
		props?.deviceInstallation && Object.keys(props.deviceInstallation).length > 0
			? props.deviceInstallation
			: getDeviceTimeZone();

	const toggleMenu = () => {
		if (schedulePopUp) return;
		setShowMenu((prev) => !prev);
	};

	const handleNewSChedule = async () => {
		const MaxScheduleReached = await props?.buttonClick();
		if (!MaxScheduleReached) {
			setSchedulePopUp(true);
		}
	};

	useEffect(() => {
		if (currentSwitch?.app_switch_lock !== undefined) {
			setAppLockOn(currentSwitch.app_switch_lock);
		}
	}, [currentSwitch?.app_switch_lock]);

	const handleSave = (updatedSchedule, index, id) => {
		props?.save(updatedSchedule, index, id);
		setSchedulePopUp(false);
	};

	const handleDelete = (index, id) => {
		props?.todelete(index, id);
		setSchedulePopUp(false);
	};

	const handleToggleSwitch = async (hh, mm, index, currentToggleState, e) => {
		if (currentToggleState) {
			const isRunning = await isSpecificScheduleRunning(e);
			const onOffStatus = panelInfo[props.serial_no]?.switches?.[switch_index]?.switch_status;
			if (isRunning && onOffStatus) {
				DialogService.show({
					model: 3,
					title: "Schedule In Progress",
					desc: Globalstrings.disableScheduleWillTurnOffDevice,
					but1Text: Globalstrings.cancel,
					but2Text: Globalstrings.TurnOffs,
					but1Func: () => {},
					but2Func: () => {
						const loadingStatus =
							loading_status[props.serial_no]?.[selectedSwitch?.switch_id]?.loading || false;
						debouncedOnOff(!onOffStatus, connectivity, loadingStatus);
						props.toggleSwitch(hh, mm, index, currentToggleState, e);
					},
				});
				return;
			} else {
				props.toggleSwitch(hh, mm, index, currentToggleState, e);
			}
			// if (e?.enable_disable == 1) {
			// 	toastShow(Globalstrings.SwitchDisabled);
			// }
		}
	};

	// useEffect(() => {
	// 	const fetchData = async () => {
	// 		const payload = {
	// 			method: "get",
	// 			url: `users/get_switchlock_status?serialNumber=${props.serial_no}&switchId=${selectedSwitch?.switch_id}`,
	// 			data: "",
	// 		};
	// 		const response = await apiService(payload);
	// 		if (response?.status >= 200 && response?.status <= 299) {
	// 			const apiData = response?.data?.data;
	// 			const appSwitchLock = apiData?.app_switch_lock ?? false;
	// 			setAppLockOn(appSwitchLock);

	// 			// Update individual switch lock in Redux
	// 			const currentSwitches =
	// 				settingsDetails?.settings_Switches?.[props.serial_no]?.switches || [];
	// 			const updatedSwitches = currentSwitches.map((sw) => {
	// 				if (String(sw.switch_id) === String(apiData?.switch_id)) {
	// 					return { ...sw, app_switch_lock: appSwitchLock };
	// 				}
	// 				return sw;
	// 			});

	// 			const updateData = {
	// 				...settingsDetails,
	// 				settings_Switches: {
	// 					...settingsDetails?.settings_Switches,
	// 					[props.serial_no]: {
	// 						...settingsDetails?.settings_Switches?.[props.serial_no],
	// 						switches: updatedSwitches,
	// 					},
	// 				},
	// 			};
	// 			dispatch(settingInfoUpdate(updateData));
	// 		}
	// 	};
	// 	fetchData();
	// }, []);

	const getCurMonthEnergyConsumed = async () => {
		let dayStartEpoch =
			PRODUCT_TYPE == "5"
				? getDayStartEpoch(new Date().getTime(), deviceInstallation?.timezone)
				: getDayStartEpoch(new Date().getTime());
		const payload = {
			url: SUB_URL.SWITCH_ENERGY_DURATION,
			data: {
				device_id: props.associativeDevice[props.selectedDevice].device_Id,
				switchId: selectedSwitch?.switch_id,
				node_type: "1",
				endEpoch: Math.floor(new Date().getTime() / 1000),
				startEpoch:
					deviceInstallation?.installationEpoch > dayStartEpoch
						? Math.floor(deviceInstallation?.installationEpoch / 1000)
						: Math.floor(dayStartEpoch / 1000),
				timezone: deviceInstallation?.timezone || "",
			},
			baseUrl: APP_CONFIG.BASEURL1,
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			let displayText = displayValue(response?.data?.duration);
			setEnergyConsumed(displayText);
		}
		setIsProcessing(false);
	};

	const backAction = useCallback(async () => {
		if (isopenclose) {
			setIsOpenClose(false);
			navigation.goBack();
			navigation.goBack();
		} else {
			navigation.goBack();
		}
		return true;
	}, [isopenclose]);

	const refreshAnalyticsStatus = () => {
		if (refreshTimeoutRef.current) {
			clearTimeout(refreshTimeoutRef.current);
			refreshTimeoutRef.current = null;
		}
		refreshTimeoutRef.current = setTimeout(() => {
			getCurMonthEnergyConsumed();
		}, 5000);
	};

	useLayoutEffect(() => {
		setIsProcessing(true);
		const user_Id = getUserDetails()?.user_id;
		const payload = shareScreenInfo?.isSharedScreen
			? {
					shared: true,
					assignedFrom: shareScreenInfo?.user_id,
					user_id: user_Id,
				}
			: { shared: false, user_id: user_Id };

		refreshAnalytics(payload);
		EventEmitter.on("refresh_analytics_update_status", refreshAnalyticsStatus);
		EventEmitter.on("dimmer_control_update", dimmerControlUpdate);
		return () => {
			EventEmitter.off("refresh_analytics_update_status", refreshAnalyticsStatus);
			EventEmitter.off("dimmer_control_update", dimmerControlUpdate);
			clearTimeout(refreshTimeoutRef.current);
		};
	}, []);

	const dimmerControlUpdate = async (data) => {
		const payload = {
			url: "users/dimmer_controller_update",
			data: {
				device_id: props.associativeDevice[props.selectedDevice].device_Id,
				switch_id: data?.rly_id,
				is_dimmer_supported: selectedSwitch?.is_dimmer_supported,
				current_level: data?.current_level,
			},
		};

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			console.log("success response of dimmer", response.data);
		}
	};

	useEffect(() => {
		const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
		return () => {
			backHandler.remove();
		};
	}, [isopenclose]);

	useEffect(() => {
		const switchStatus = panelInfo[props.serial_no]?.switches?.[switch_index]?.switch_status;

		if (connectivity && switchStatus !== undefined) {
			Animated.timing(toggleFadeAnim, {
				toValue: 1,
				duration: 300,
				useNativeDriver: true,
			}).start();
		} else {
			toggleFadeAnim.setValue(0);
		}
	}, [connectivity, panelInfo[props.serial_no]?.switches?.[switch_index]?.switch_status]);

	const handleNavigateMenu = async (index) => {
		switch (index) {
			case 0:
				await getSwitchTypes();

				break;
			case 1:
				navigation.navigate("SettingConfiguration", {
					voltageType: "DurationForOn",
					serial_no: props.serial_no,
					relay_id: props?.switchData?.switch_id,
					access: props?.devRole,
				});
				setShowMenu(false);
				break;
			case 2:
				navigation.navigate("SettingConfiguration", {
					voltageType: "SwitchLock",
					serial_no: props.serial_no,
					relay_id: props?.switchData?.switch_id,
					access: props?.devRole,
				});
				setShowMenu(false);
				break;
		}
	};

	const getSwitchTypes = async () => {
		setDeviceNameEditView(true);
		setLoader(true);
		const payload = {
			method: "get",
			url: "admin/get-switch-types",
			data: "",
		};

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const breadcrumbResponse = await apiService({
				url: `/users/get-hierarchy-details?hierarchy_id=${props.room_id}&device_id=${
					props.associativeDevice[props.selectedDevice].device_Id
				}`,
				method: "get",
			});

			if (breadcrumbResponse?.status >= 200 && breadcrumbResponse?.status <= 299) {
				var breadcrumb = breadcrumbResponse.data?.data;
				breadcrumb.push(selectedSwitch?.switch_name);
				setDeviceLocationBreadCrumb(breadcrumb);
				let list = response.data.SwitchTypes;
				setFilterList([...list]);
				setLoader(false);
				setShowMenu(false);
			}
		}
	};

	const [isMySchedule, setIsMySchedule] = useState(true);

	const OnOffControl = (toggle, isConnected, is_loadingTrue) => {
		if (is_loadingTrue) return;

		if (isConnected) {
			if (props?.devRole != 3) {
				Vibration.vibrate([0, 70]);
				setONPanel(selectedSwitch.switch_id, toggle, props.selectedDevice);
			} else {
				toastShow("You don't have permission to perform this action");
			}
		} else {
			toastShow("Device not connected please try again");
		}
	};

	const debouncedOnOff = useRef(withPreventDoubleClickFunc(OnOffControl, 300)).current;

	const styles = StyleSheet.create({
		container: { flex: 1 },
		background: { height: height / 2, width: "100%" },
		gradient: {
			...StyleSheet.absoluteFillObject,
		},
		list: {
			paddingBottom: 40,
			backgroundColor: "#fff",
		},
		imageview: {
			width: wpFromPx(isTablet ? 300 : 211),
			height: hpFromPx(isTablet ? 300 : 226),
		},
		toggleAndEnergyview: {
			width: "90%",
			alignItems: "center",
			justifyContent: "space-between",
			flexDirection: "row",
			marginTop: 10,
			marginBottom: hpFromPx(isTablet ? 29 : 24),
			paddingLeft: wpFromPx(isTablet ? 76 : 20),
			// paddingRight: wpFromPx(isTablet ? 76 : 20),
			borderRadius: 10,
			paddingVertical: hpFromPx(10),
			backgroundColor: app_theme.mode == "dark" ? "#23262A" : "#FFFFFF",
		},
		toggleContainer: {
			flexDirection: "row",
			borderRadius: 10,
			overflow: "hidden",
			marginBottom: 20,
			width: "40%",
			height: hpFromPx(isTablet ? 50 : 40),
		},
		toggleButton: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
		},

		toggleText: {
			fontSize: rfFromPx(isTablet ? 16 : 12),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		activeText: {
			color: "#fff",
		},
		inactiveText: {
			color: "#555",
		},
		thumbOnStyle: {
			backgroundColor: "#fff",
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.3,
			shadowRadius: 4,
			elevation: 5, // Android
		},
		thumbOffStyle: {
			backgroundColor: "rgba(203, 175, 135, 1)",
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.3,
			shadowRadius: 4,
			elevation: 5, // Android
		},
		cpvmainview: {
			height: height / 7,
			width: "100%",
			flexDirection: "column",
			alignItems: "center",
			gap: 10,
			justifyContent: "center",
			// backgroundColor: "red",
		},
		cpvcenterview: {
			height: height / 12,
			width: "90%",
			borderRadius: 10,
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-around",
			backgroundColor: "rgba(255, 255, 255, 1)",
		},
		cpvtextview: {
			padding: 3,
			gap: 5,
			flex: 1,
			height: "100%",
			// width: "33%",
			alignItems: "center",
			justifyContent: "space-around",
			borderRightWidth: 1,
			// backgroundColor: "red",
		},
		fontstyle: {
			fontFamily: FONT_FAMILY_REGULAR,
		},
		energySavingView: {
			gap: 10,
			alignItems: "center",
			flexDirection: "row",
		},
		header: {
			height: "10%",
			alignItems: "center",
			flexDirection: "row",
			position: "relative",
		},
		title: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(28),
			width: "100%",
			textAlign: "center",
			// paddingRight: wpFromPx(50),
		},
		bottomButtonContainer: {
			paddingBottom: 30,
			position: "absolute",
			bottom: 0,
			left: 0,
			right: 0,
		},
		bottomButton: {
			backgroundColor: "#C5A77D",
			borderRadius: 12,
			padding: 16,
			alignItems: "center",
			justifyContent: "center",
		},
		buttonText: {
			color: "#fff",
			textAlign: "center",
			fontWeight: "bold",
			fontSize: 16,
		},
	});

	const renderItem = ({ item, index }) => {
		var hour = item.heatingduration / 60;
		var minutes = item.heatingduration % 60;

		return (
			<View
				key={index}
				style={{
					flex: 1,
					width: "100%",
					marginBottom: hpFromPx(isTablet ? 20 : 10),
					alignItems: "center",
				}}
			>
				<View
					style={{
						// height: height / 6,
						// alignSelf: "center",
						width: "90%",
						borderRadius: 10,
						alignItems: "center",
						// justifyContent: "space-around",
						flexDirection: "row",
						backgroundColor: app_theme.mode == "dark" ? "#23262A" : "#FFFFFF",

						// backgroundColor:
						//  app_theme.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
					}}
				>
					<PressableEx
						style={{
							width: "100%",
							height: "100%",
							// backgroundColor: "red",
							// justifyContent: "space-around",
							paddingVertical: hpFromPx(isTablet ? 16 : 8),
							paddingHorizontal: wpFromPx(isTablet ? 16 : 10),
						}}
						onPress={async () => {
							if (item.appid == props.appid) {
								await props?.setOnCreate(false);
								await props?.schedule_edit(item, true);
								await props?.setScheduleType(item.endAction ? "OFF" : "ON");
								setSchedulePopUp(true);
							} else {
								toastShow(Globalstrings.CanModifyOtherUserSchedule);
							}
						}}
					>
						<View
							style={{
								flexDirection: "row",
								justifyContent: item.repeat ? "space-between" : "flex-end",
								alignItems: "center",
								fontSize: rfFromPx(isTablet ? 16 : 10),
							}}
						>
							{item.repeat && (
								<View style={{ marginTop: 5, marginBottom: 2 }}>
									<CalendarRepeatSVG />
								</View>
								// <Syncoff
								// 	name="calendar-clock"
								// 	size={rfFromPx(27)}
								// 	color={PRIMARY_COLOR}
								// 	style={{
								// 		paddingTop: hpFromPx(isTablet ? 16 : 5),
								// 	}}
								// />
							)}

							<Text
								style={{
									fontFamily: FONT_FAMILY_REGULAR,
									opacity: item.enable_disable == 1 ? 1 : 0.5,
									textDecorationLine:
										item.enable_disable == 0 && item.synced == false ? "line-through" : "none",
									color: "rgba(121, 121, 121, 1)",
									fontWeight: "400",
									textAlign: "right",
									paddingTop: hpFromPx(isTablet ? 16 : 5),
									fontSize: rfFromPx(isTablet ? 26 : 12),
								}}
							>
								Duration{": "}
								{hour == 0 && minutes == 0 ? Globalstrings.alwayson : ""}
								{hour >= 1 ? Math.trunc(hour) + " " + Globalstrings.hrs : ""}{" "}
								{minutes >= 1 ? Math.trunc(minutes) + " " + "min" : ""}
							</Text>
						</View>

						<View
							style={{
								flexDirection: "row",
								justifyContent: "space-between",
								alignItems: "center",
							}}
						>
							<View
								style={{
									alignItems: "flex-end",
									flexDirection: "row",
									paddingVertical: 2,
									gap: 1,
								}}
							>
								{(() => {
									const date = new Date(item.selectedtime);

									const timezone = PRODUCT_TYPE === "5" ? getDeviceTimeZone()?.timezone : null;

									const hour = timezone ? getHoursInTimezone(date, timezone) : date.getHours();

									const min = timezone ? getMinutesInTimezone(date, timezone) : date.getMinutes();
									// var hour = new Date(item.selectedtime).getHours();
									// var min = new Date(item.selectedtime).getMinutes();
									return (
										<Text
											{...elementProps("Scheduler_Time")}
											style={{
												fontSize: rfFromPx(isTablet ? 40 : 24),
												textDecorationLine:
													item.enable_disable == 0 && item.synced == false ? "line-through" : "none",
												opacity: item.enable_disable == 1 ? 1 : 0.5,
												fontFamily: FONT_FAMILY_BOLD,
												color: item.toggle ? "rgba(121, 121, 121, 1)" : "#716F81",
												// fontWeight: "500",
											}}
										>
											{((hour + 11) % 12) + 1}:{min > 9 ? min : "0" + min}
										</Text>
									);
								})()}
								{(() => {
									const date = new Date(item.selectedtime);

									const timezone = PRODUCT_TYPE === "5" ? getDeviceTimeZone()?.timezone : null;

									const hour = timezone ? getHoursInTimezone(date, timezone) : date.getHours();

									// var hour = new Date(item.selectedtime).getHours();
									return (
										<>
											<Text
												{...elementProps("Scheduler_Meridian")}
												style={{
													fontSize: rfFromPx(20),
													fontFamily: FONT_FAMILY_REGULAR,
													paddingLeft: 3,
													textDecorationLine:
														item.enable_disable == 0 && item.synced == false ? "line-through" : "none",
													opacity: item.enable_disable == 1 ? 1 : 0.5,
													// paddingVertical: 5,
													color: item.toggle ? "rgba(121, 121, 121, 1)" : "#716F81",
													// fontWeight: "400",
												}}
											>
												{hour >= 12 ? "PM" : "AM"}
											</Text>
										</>
									);
								})()}
								{(() => {
									let endtime = scheduleEndTime_Func(item.selectedtime, item.heatingduration);
									return (
										<>
											<Text
												{...elementProps("Scheduler_Time")}
												style={{
													fontSize: rfFromPx(isTablet ? 40 : 24),
													textDecorationLine:
														item.enable_disable == 0 && item.synced == false ? "line-through" : "none",
													opacity: item.enable_disable == 1 ? 1 : 0.5,
													fontFamily: FONT_FAMILY_BOLD,
													color: item.toggle ? "rgba(121, 121, 121, 1)" : "#716F81",
													// fontWeight: "500",
												}}
											>
												{" "}
												-{" "}
												{`${endtime.endHour}:${
													endtime.endMinute > 9 ? endtime.endMinute : "0" + endtime.endMinute
												}`}
											</Text>
											<Text
												{...elementProps("Scheduler_Meridian")}
												style={{
													fontSize: rfFromPx(20),
													fontFamily: FONT_FAMILY_REGULAR,
													paddingLeft: 3,
													textDecorationLine:
														item.enable_disable == 0 && item.synced == false ? "line-through" : "none",
													opacity: item.enable_disable == 1 ? 1 : 0.5,
													// paddingVertical: 5,
													color: item.toggle ? "rgba(121, 121, 121, 1)" : "#716F81",
													// fontWeight: "400",
												}}
											>
												{`${endtime.endMeridiem}`}
											</Text>
										</>
									);
								})()}
								{item.synced == false && (
									<Syncoff name="sync-off" size={rfFromPx(22)} color="rgba(255, 0, 0, 1)" />
								)}
							</View>
							<View
								style={{
									flexDirection: "column",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									top: 20,
								}}
							>
								<View
									style={{
										flexDirection: "column",

										opacity: item.enable_disable == 1 ? 1 : 0.5,
									}}
								>
									<ToggleSwitch
										{...elementProps("Scheduler_Switch")}
										onColor="rgba(203, 175, 135, 1)"
										offColor={app_theme.mode == "dark" ? "rgba(0, 0, 0, 1)" : "rgba(242, 242, 242, 1)"}
										animationSpeed={0}
										thumbOnStyle={styles.thumbOnStyle}
										thumbOffStyle={styles.thumbOffStyle}
										isOn={item.toggle}
										size="medium"
										circleColor="#000"
										onToggle={async () => {
											if (item.appid == props.appid) {
												handleToggleSwitch(item.hh, item.mm, index, item.toggle, item);
											} else {
												toastShow(Globalstrings.CanModifyOtherUserSchedule);
											}
										}}
									/>
								</View>
							</View>
						</View>
						{!item.synced && (
							<Text
								style={{
									color: "rgba(255, 0, 0, 1)",
									fontSize: rfFromPx(isTablet ? 16 : 9),
									width: "80%",
									flexWrap: "wrap",
									fontFamily: FONT_FAMILY_REGULAR,
								}}
							>
								{Globalstrings.YourScheduleIsNotSyncedWithYourDevice}
							</Text>
						)}
						<View
							style={{
								flexDirection: "row",
								justifyContent: "space-between",
								alignItems: "center",
								// top: 2,
							}}
						>
							{/* Days Row with Dot */}
							{/* {item.repeat && ( */}
							<View
								style={{
									flexDirection: "row",
									gap: wpFromPx(isTablet ? 20 : 10),
									justifyContent: "space-around",
									alignItems: "flex-end",
									paddingBottom: hpFromPx(isTablet ? 16 : 8),
									paddingTop: hpFromPx(item.synced ? 20 : 2),
									// paddingVertical: 5,
								}}
							>
								{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, index) => {
									const isSelected = item.weekdays.includes(index);
									return (
										<View key={index} style={{ alignItems: "center" }}>
											{isSelected && (
												<View
													style={{
														width: 6,
														height: 6,
														borderRadius: 3,
														opacity: item.enable_disable == 1 ? 1 : 0.5,
														backgroundColor: item.toggle ? "rgba(121, 121, 121, 1)" : "#716F81",
														marginBottom: 3,
													}}
												/>
											)}
											<Text
												style={{
													fontFamily: FONT_FAMILY_REGULAR,
													color: isSelected ? (item.toggle ? "rgba(121, 121, 121, 1)" : "#716F81") : "#999",
													opacity: item.enable_disable == 1 ? 1 : 0.5,
													fontSize: rfFromPx(isTablet ? 16 : 12),
												}}
											>
												{day}
											</Text>
										</View>
									);
								})}
							</View>
						</View>
					</PressableEx>
				</View>
			</View>
		);
	};
	const onOffStateUpdate = async () => {
		try {
			const allPanelInfo = store.getState().PanelInformation.panelInfo;

			const updatedSwitches = panelInfo?.switches.map((sw) => ({
				...sw,
				switch_status: undefined,
			}));
			dispatch(
				await PanelInformation_Update(
					props.serial_no,
					{ ...allPanelInfo[props.serial_no], switches: updatedSwitches },
					allPanelInfo,
				),
			);
		} catch (e) {
			console.log(e);
		}
	};

	const clearRedux = async () => {
		ConnectionHandler.demolishConnection();

		if (panelInfo?.switches?.length > 0) {
			onOffStateUpdate();
		}
		dispatch(await removeLoadingRedux(props.serial_no));
		dispatch(await remove_AllConnection());
	};

	const onSliderValueChange = async (value) => {
		if (INSTANT_DIMMER_FLAG) {
			let data = {
				rly_id: currentSwitch?.switch_id,
				current_level: value,
				app_id: props?.appid,
				percent_type: selectedSwitch?.switch_type == LIGHT_DIMMER ? 0 : 1,
			};
			var { frame, trancact } = await setDimmerLevel(data);
			sendMessage(frame, props?.serial_no, undefined, undefined, undefined, 80, trancact, data);
		}
	};
	const onSliderValueChangeComplete = async (value) => {
		if (!INSTANT_DIMMER_FLAG) {
			let data = {
				rly_id: selectedSwitch?.switch_id,
				current_level: value,
				app_id: props?.appid,
				percent_type: selectedSwitch?.switch_type == LIGHT_DIMMER ? 0 : 1,
			};

			var { frame, trancact } = await setDimmerLevel(data);
			sendMessage(frame, props?.serial_no, undefined, undefined, undefined, 80, trancact, data);
		}
		let stored_res_data = getDimmerControlValue();

		// let stored_query_data = getQueryDimmerControlValue();
		// console.log("###### stored_query_data", stored_query_data);
		// if (stored_res_data?.setorQuery) {
		// 	if (stored_res_data?.response_sts != 0) {
		// 		if (!stored_query_data?.serial_no) {
		// 			console.log("No stored dimmer value found for rollback");
		// 			toastShow("The most recent device update failed. Please try again");
		// 			return;
		// 		}
		// 		toastShow("The most recent device update failed. Please try again");
		// 	}
		// }

		// const serialNo = stored_query_data?.serial_no;
		// const relayId = stored_query_data?.rly_id;
		const serialNo = stored_res_data?.serial_no;
		const relayId = String(stored_res_data?.rly_id);

		// const deviceDetails_editedData = {
		// 	current_level:
		// 		stored_res_data?.response_sts == 0 ? value : stored_query_data?.current_level,
		// };

		const prevDevice = settingsDetails?.settings_Switches?.[serialNo];
		if (!prevDevice) return;

		const deviceDetails_editedData = {
			current_level: value,
		};

		const updatedSwitchesArray = prevDevice?.switches?.map((sw) =>
			sw.switch_id == relayId ? { ...sw, ...deviceDetails_editedData } : sw,
		);

		const updateData = {
			...settingsDetails,
			settings_Switches: {
				...settingsDetails.settings_Switches,
				[props.serial_no]: {
					...prevDevice,
					[relayId]: {
						...prevDevice?.[relayId],
						...deviceDetails_editedData,
					},

					switches: updatedSwitchesArray,
				},
			},
		};

		Dispatch(settingInfoUpdate(updateData));
		// dimmerControlUpdate({
		// 	rly_id: currentSwitch?.switch_id,
		// 	current_level:
		// 		stored_res_data?.response_sts == 0 ? value : stored_query_data?.current_level,
		// });
		dimmerControlUpdate({
			rly_id: selectedSwitch?.switch_id,
			current_level: value,
		});
		setDimmerControlValue({});
		setQueryDimmerControlValue({});
	};

	const handleNavigate = async () => {
		Dispatch(
			analyticsCardUpdate({
				cardData: "duration",
				refreshTimer: 0,
				// prevCardState: "duration",
				device_id: props.associativeDevice[props.selectedDevice]?.device_Id,
				switchId: selectedSwitch?.switch_id,
				device_name: props.associativeDevice[props.selectedDevice]?.name,
				switch_name: selectedSwitch?.switch_name,
			}),
		);
		const breadcrumbResponse = await apiService({
			url: `/users/get-hierarchy-details?hierarchy_id=${props.room_id}&device_id=${
				props.associativeDevice[props.selectedDevice].device_Id
			}`,
			method: "get",
		});

		if (breadcrumbResponse?.status >= 200 && breadcrumbResponse?.status <= 299) {
			// var breadcrumb = breadcrumbResponse.data?.data;
			// breadcrumb.push(selectedSwitch?.switch_name);
			// await clearRedux();
			// console.log("breadcrumb", breadcrumb);
			// navigation.navigate("analyticsMain", { breadcum: breadcrumb });
			let breadcrumb = breadcrumbResponse.data?.data || [];

			breadcrumb.push(selectedSwitch?.switch_name);

			// convert to required format
			const breadcrumbObjArray = breadcrumb.map((item, ind) => ({
				label: item,
				_id: ind,
			}));

			await clearRedux();
			navigation.navigate("analyticsMain", {
				breadcum: breadcrumbObjArray,
				deviceInstallation: deviceInstallation,
			});
		} else {
			await clearRedux();
			navigation.navigate("analyticsMain", {
				breadcum: [],
				deviceInstallation: deviceInstallation,
			});
		}
	};

	const renderHeader = () => {
		const loadingStatus =
			loading_status[props.serial_no]?.[selectedSwitch?.switch_id]?.loading || false;
		return (
			<>
				<HeaderComponent
					navigation={navigation}
					showMenu={showMenu}
					toggleMenu={toggleMenu}
					title={selectedSwitch?.switch_name}
					popup={{ schedulePopUp, isopenclose }}
				/>
				<View style={{ width: "100%", position: "relative", alignItems: "center" }}>
					<View
						style={{
							position: "relative",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						{loadingStatus && (
							<LottieView
								style={{
									position: "absolute",
									zIndex: 1000,
									justifyContent: "center",
									alignItems: "center",
									width: Platform.OS == "android" ? 500 : 300,
									height: "100%",
								}}
								source={require("../../commonAssets/lottie/sync1.json")}
								autoPlay
								resizeMode="contain"
							/>
						)}
						<View style={[styles.imageview, { opacity: connectivity ? 1 : 0.4 }]}>
							<Image
								resizeMode="contain"
								style={{
									width: "100%",
									height: "100%",
								}}
								source={{
									uri: `${BASEURL}devices/download-switch-image?file_name=${selectedSwitch?.switch_image}`,
								}}
							/>
						</View>

						{!connectivity && (
							<View
								style={{
									position: "absolute",
								}}
							>
								<Text
									style={{
										fontFamily: FONT_FAMILY_BOLD,
										fontSize: rfFromPx(isTablet ? 22 : 16),
										color: app_theme.mode == "dark" ? "#FFFFFF" : "#000",
									}}
								>
									Switchboard connection lost
								</Text>
							</View>
						)}
					</View>

					{switchSetting?.lock_on && (
						<View
							style={{
								position: "absolute",
								right: 25,
							}}
						>
							<Lock_SVG />
						</View>
					)}
					{selectedSwitch?.is_dimmer_supported && (
						<View style={{ marginTop: hpFromPx(20), marginBottom: hpFromPx(15) }}>
							<DimmerSlider
								connectivity={
									connectivity &&
									panelInfo[props.serial_no]?.switches?.[switch_index]?.switch_status &&
									(selectedSwitch?.switch_type == LIGHT_DIMMER ||
										selectedSwitch?.switch_type == FAN_CONTROL) &&
									(props?.devRole == 1 || props?.devRole == null || props?.devRole == 2)
								}
								conrtolType={selectedSwitch?.switch_type}
								// conrtolType={FAN_CONTROL}
								initialValue={currentSwitch?.current_level || DEFAULT_LIGHT_DIMMER}
								onValueChange={onSliderValueChange}
								onValueChangeComplete={onSliderValueChangeComplete}
							/>
						</View>
					)}
					<View style={styles.toggleAndEnergyview}>
						<View style={styles.energySavingView}>
							<ClockIcon_SVG />
							<View style={{ alignItems: "center" }}>
								<Text
									style={[
										styles.fontstyle,
										{
											fontSize: rfFromPx(isTablet ? 22 : 16),
											fontFamily: FONT_FAMILY_BOLD,
											color: app_theme.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 1)",
										},
									]}
								>
									Active Today
								</Text>
								{isProcessing ? (
									<Text
										{...elementProps("acitve_today_energy")}
										style={{
											fontSize: rfFromPx(isTablet ? 22 : 14),
											color: "rgba(73, 194, 64, 1)",
											fontFamily: FONT_FAMILY_BOLD,
										}}
									>
										{"Fetching..."}
									</Text>
								) : (
									<Text
										{...elementProps("acitve_today_energy")}
										style={{
											fontSize: rfFromPx(isTablet ? 26 : 18),
											color: "rgba(73, 194, 64, 1)",
											fontFamily: FONT_FAMILY_BOLD,
										}}
									>
										{energyConsumed}
									</Text>
								)}
							</View>
							{!isProcessing && (
								<TouchableOpacity {...elementProps("expand_icon_svg")} onPress={handleNavigate}>
									<ExpandIcon_SVG />
								</TouchableOpacity>
							)}
						</View>

						<View
							style={{
								backgroundColor: "#D6D6D6",
								width: 1,
								height: "60%",
							}}
						/>
						{connectivity ? (
							<View style={{ paddingRight: wpFromPx(isTablet ? 76 : 20) }}>
								{panelInfo[props.serial_no]?.switches?.[switch_index]?.switch_status === undefined ? (
									<></>
								) : (
									<Animated.View style={{ opacity: toggleFadeAnim }}>
										<SwitchToggle
											{...elementProps(`Switch_Toggle_${switch_index}`)}
											switchOn={
												panelInfo[props.serial_no]?.switches?.[switch_index]?.switch_status || false
											}
											duration={400}
											onPress={() => {
												if (!AppLockOn) {
													const isOn = !panelInfo[props.serial_no]?.switches?.[switch_index]?.switch_status;
													debouncedOnOff(isOn, connectivity, loadingStatus);
												} else {
													toastShow("App switch is locked. Please unlock to operate.");
												}
											}}
											containerStyle={{
												width: 80,
												height: 40,
												borderRadius: 20,
												padding: 4,
												opacity: AppLockOn ? 0.5 : 1,
											}}
											circleStyle={{
												width: 30,
												height: 30,
												borderRadius: 15,
											}}
											circleColorOff={PRIMARY}
											circleColorOn="white"
											backgroundColorOn={app_theme.mode == "dark" ? "#CBAF87" : "#CBAF87"}
											backgroundColorOff={app_theme.mode == "dark" ? "#000000" : "#E6EBEC"}
										/>
									</Animated.View>
								)}
							</View>
						) : (
							<View
								{...elementProps("Disconnected_Status")}
								style={{
									// flex: 1,
									flexDirection: "column",
									alignItems: "center",
									justifyContent: "center",
									paddingRight: wpFromPx(isTablet ? 76 : 20),
								}}
							>
								<DisconnectedSVG />
								<Text style={{ fontSize: 10, color: "red" }}>Disconnected</Text>
							</View>
						)}
					</View>
					{deviceSettings?.periodic_on_off && (
						<PeriodicComponent
							serial_no={props.serial_no}
							associativeDevice={props.associativeDevice}
							switchId={panelInfo[props.serial_no]?.switches?.[switch_index]}
						/>
					)}
				</View>
			</>
		);
	};

	const updateSwitchDetails = (data) => {
		const relayId = data?.switch_id;

		if (!relayId) {
			console.warn("relay_id is missing, aborting update");
			return;
		}

		const deviceDetails_editedData = {
			is_dimmer_supported: data?.is_dimmer_supported,
			current_level: data?.current_level,
			switch_type: data?.switch_type,
		};

		const prevDevice = settingsDetails?.settings_Switches?.[props.serial_no];

		const updatedSwitchesArray = prevDevice?.switches?.map((sw) =>
			sw.switch_id == relayId ? { ...sw, ...deviceDetails_editedData } : sw,
		);

		const updateData = {
			...settingsDetails,
			settings_Switches: {
				...settingsDetails.settings_Switches,
				[props.serial_no]: {
					...prevDevice,

					[relayId]: {
						...prevDevice?.[relayId],
						...deviceDetails_editedData,
					},

					switches: updatedSwitchesArray,
				},
			},
		};

		dispatch(settingInfoUpdate(updateData));
	};

	const switchInfoSubmitFuc = async (val) => {
		const payload = {
			url: "devices/updateSwitchName",
			data: {
				device_id: props.associativeDevice[props.selectedDevice].device_Id,
				switch_id: val?.switch_id,
				name: val?.switch_name,
				switch_type: val?.switch_type,
				switch_image: val?.switch_image,
				is_dimmer_supported: val?.is_dimmer_supported,
				...(val?.is_dimmer_supported ? { current_level: DEFAULT_LIGHT_DIMMER } : {}),
				// is_dimmer_supported: val?.switch_type == LIGHT_DIMMER || val?.switch_type == FAN_CONTROL,
				// ...(val?.switch_type == LIGHT_DIMMER || val?.switch_type == FAN_CONTROL
				// 	? { current_level: DEFAULT_LIGHT_DIMMER }
				// 	: {}),
			},
			method: "patch",
		};

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const tempPanelInfo = {
				...panelInfo,
				[props.serial_no]: {
					...panelInfo[props.serial_no],
					switches: panelInfo[props.serial_no]?.switches.map((switchItem) =>
						switchItem.switch_id === val.switch_id ? val : switchItem,
					),
				},
			};
			setSelectedSwitch({ ...val });
			Dispatch(await PanelAllInformation_Update(tempPanelInfo));
			setDeviceNameEditView(false);
		}
	};

	return (
		<SafeAreaView
			style={[
				styles.container,
				{
					backgroundColor:
						app_theme.mode == "dark" ? "rgba(8, 16, 12, 1)" : "rgba(242, 242, 242, 1)",
				},
			]}
		>
			{deviceNameEditView ? (
				loader ? (
					<LoaderComponent />
				) : (
					<View
						style={{
							flex: 1,
							backgroundColor: app_theme.background,
						}}
					>
						<KeyboardAvoidingView
							style={{ flex: 1 }}
							behavior={Platform.OS === "ios" ? "padding" : "height"}
						>
							<ImageBackground
								source={BACKGROUND_IMAGE}
								style={{ flex: 1, width: "100%", height: "100%" }}
								resizeMode="cover"
							>
								<BackIcon_Component
									navigation={navigation}
									title={"Edit Switch"}
									onPress={() => setDeviceNameEditView(false)}
								/>
								<View
									style={{
										flex: 1,
										width: "90%",
										alignSelf: "center",
									}}
								>
									<ScrollView
										contentContainerStyle={{ flexGrow: 1 }}
										keyboardShouldPersistTaps="handled"
									>
										<Formik
											enableReinitialize={true}
											initialValues={{
												...selectedSwitch,
											}}
											validationSchema={RegistrationvalidationSchema}
											// validationSchema={null}
											onSubmit={switchInfoSubmitFuc}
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
												<>
													<View>
														<Text
															style={{
																fontSize: rfFromPx(isTablet ? 18 : 14),
																color: "#797979",
																// fontWeight: "400",
																fontFamily: FONT_FAMILY_REGULAR,
																textAlign: "center",
																paddingTop: hpFromPx(isTablet ? 24 : 14),
																paddingBottom: hpFromPx(isTablet ? 34 : 24),
																// paddingVertical: "3%",
															}}
														>
															Select the Switch type controlled by each switch
														</Text>
														<BreadcrumbWithFilter
															breadcrumb={deviceLocationBreadCrumb}
															onFilterReset={() => {}}
															app_theme={app_theme}
														/>
														<View>
															<SwitchName
																value={selectedSwitch?.switch_name}
																onChangeText={handleChange("switch_name")}
																onBlur={handleBlur("switch_name")}
																error={errors?.switch_name}
																touched={touched?.switch_name}
																placeholder="Enter Switch Name"
																filterList={filterList}
																onSelect={(selectedItem) => {
																	setFieldValue("switch_type", selectedItem.switch_type); // set type string
																	setFieldValue("switch_image", selectedItem.switch_image); // set image string
																}}
																typeValue={selectedSwitch?.switch_type}
																access={props?.devRole == null || props?.devRole == "1"}
																itemList={selectedSwitch}
															/>
														</View>
													</View>
													{props?.devRole == null || props?.devRole == "1" ? (
														<View style={styles.bottomButtonContainer}>
															<ButtonComponent buttonName={"Save"} onPress={handleSubmit} loader={false} />
														</View>
													) : (
														<></>
													)}
												</>
											)}
										</Formik>
									</ScrollView>
								</View>
							</ImageBackground>
						</KeyboardAvoidingView>
					</View>
				)
			) : (
				<>
					{showMenu && (
						<MenuBarComponent
							onClose={() => setShowMenu(false)}
							MenuObj={MenuObj}
							onPress={(index) => handleNavigateMenu(index)}
						/>
					)}
					{schedulePopUp && (
						<SchedulePopUpComponent
							onClose={() => {
								(setSchedulePopUp(false), setIsOpenClose(true));
							}}
							data={props?.data}
							scheduledata={props?.scheduledata ? [...props.scheduledata] : []}
							index={props?.index}
							appid={props?.appid}
							save={handleSave}
							cancel={props?.cancel}
							todelete={handleDelete}
							max_alaram={props?.max_alaram}
							hideView={props?.hideView}
							CurrentHours={props?.CurrentHours}
							currentMinutes={props?.currentMinutes}
							currentAMPM={props?.currentAMPM}
							endHours={props?.endHours}
							endMinutes={props?.endMinutes}
							endAMPM={props?.endAMPM}
							createSchedule={props?.createSchedule}
							ScheduleTypeStatus={props?.ScheduleTypeStatus}
							checkAuto_tempONOFF={props?.checkAuto_tempONOFF}
							relay_id={props?.data?.relay_id}
						/>
					)}
					{renderHeader()}
					<View
						style={{
							// height: 25,
							width: "100%",
							flexDirection: "row",
							justifyContent: "center",
						}}
					>
						<View
							style={{
								flexDirection: "row",
								justifyContent: "space-between",
								// height: "100%",
								width: "90%",
								alignItems: "center",
							}}
						>
							<Text
								style={{
									width: "auto",
									color: app_theme.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 1)",
									fontSize: rfFromPx(isTablet ? 22 : 16),
									fontFamily: FONT_FAMILY_BOLD,
								}}
							>
								Smart Schedule
							</Text>
							<View
								style={[
									styles.toggleContainer,
									{
										backgroundColor: app_theme.profileBoxColor,
									},
								]}
							>
								<TouchableOpacity
									style={[
										styles.toggleButton,
										isMySchedule
											? { backgroundColor: app_theme.alertButtonColor }
											: {
													backgroundColor: app_theme.profileBoxColor,
												},
									]}
									onPress={() => setIsMySchedule(true)}
								>
									<Text
										style={[styles.toggleText, { color: isMySchedule ? "#FFFFFF" : app_theme.text }]}
									>
										Yours
									</Text>
								</TouchableOpacity>

								<TouchableOpacity
									style={[
										styles.toggleButton,
										!isMySchedule
											? { backgroundColor: app_theme.alertButtonColor }
											: {
													backgroundColor: app_theme.profileBoxColor,
												},
									]}
									onPress={() => {
										(setIsMySchedule(false), props.Otherschedulesclick());
									}}
								>
									<Text
										style={[styles.toggleText, { color: !isMySchedule ? "#FFFFFF" : app_theme.text }]}
									>
										Others
									</Text>
								</TouchableOpacity>
							</View>
						</View>
					</View>
					<View
						style={{
							backgroundColor: "transparent",
							paddingBottom: hpFromPx(isTablet ? 75 : 75),
							flex: 1,
						}}
					>
						<FlatList
							// ListHeaderComponent={renderHeader}
							data={props?.SchedulerData?.filter((item) => {
								if (isMySchedule) {
									return item?.relay_id == props?.switchData?.switch_id && item?.appid == props.appid;
								} else {
									return item?.relay_id == props?.switchData?.switch_id && item?.appid != props.appid;
								}
							})}
							keyExtractor={(item, index) => `${item.id}-${index}`}
							renderItem={renderItem}
							ListEmptyComponent={
								<View
									style={{
										height: height / 4,
										width: "100%",
										alignItems: "center",
										justifyContent: "center",
										// backgroundColor: "red",
									}}
								>
									<Text
										style={[
											styles.fontstyle,
											{
												fontSize: rfFromPx(isTablet ? 18 : 14),
												color: app_theme.mode == "dark" ? "rgba(242, 242, 242, 1)" : "#797979",
											},
										]}
									>
										No Schedule
									</Text>
								</View>
							}
							numColumns={1}
							showsVerticalScrollIndicator={false}
						/>
					</View>
					{(props?.devRole == 1 || props?.devRole == null || props?.devRole == 2) && (
						<View
							style={{
								// marginBottom: 10,
								width: "90%",
								alignSelf: "center",
								position: "absolute",
								bottom: hpFromPx(20),
								zIndex: 99,
								// backgroundColor: "red",
							}}
						>
							<ButtonComponent onPress={() => handleNewSChedule()} buttonName={"Add Schedule"} />
						</View>
					)}
				</>
			)}
		</SafeAreaView>
	);
};

export default SwitchScheduleComponent;
