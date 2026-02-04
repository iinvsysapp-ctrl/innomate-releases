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
import {
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
	height,
	PRIMARY,
	PRIMARY_COLOR,
} from "../../config/theme";
import HeaderComponent from "../../components/header_component";
import LinearGradient from "react-native-linear-gradient";
import { BASEURL } from "../../Application_Configuration_Modules/api/base_url";
import SettingIconSVG from "../../assets/Svg/SettingsIconSVG";
import ToggleSwitch from "toggle-switch-react-native";
import SwitchToggle from "react-native-switch-toggle";

import {
	getAllDeviceList,
	getRouterdetails,
	getUser,
	setLocation_Id,
	setRouterdetails,
} from "../../Application_Configuration_Modules/pojoFile/common_pojo";
import { setONPanel } from "../../Application_Configuration_Modules/Utility_Layer/home_helper";
import { findIndexConfig } from "../../Application_Configuration_Modules/Logic_Layer/logicMethod";
import handler from "../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication";
import DisconnectedSVG from "../../Application_Configuration_Modules/commonAssets/svg/DisconnectedSVG";
import MenuBarComponent from "../../Application_Configuration_Modules/Component_Layer/Menu/menu_component";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import InverterIcon from "../../assets/Svg/Inverter";
import ButtonComponent from "../../components/btn_Component";
import { useResponsive } from "../../config/responsiveConvert";
import { queryPeriodic } from "../../Application_Configuration_Modules/commonFunctions/functionJson";
import { sendMessage } from "../../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import Lock_SVG from "../../Application_Configuration_Modules/commonAssets/svg/lock_svg";
import { elementProps } from "../../helper/elementid";
import { saveConsole } from "../../Application_Configuration_Modules/applicationLog/console";
import {
	CONSOLE_MODE,
	MODULE_NUMBER,
} from "../../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { router_credentials_update1 } from "../../Application_Configuration_Modules/Utility_Layer/Settings_Helper";
import EventEmitter from "react-native-eventemitter";
import {
	PanelInformation_Update,
	remove_AllConnection,
	Remove_connectivity_Update,
	removeLoadingRedux,
} from "../../Redux_Architecture/actions";
import {
	energy_id_Param,
	SUB_URL,
	threePhase_energy_id_Param,
	LIGHT_DIMMER,
} from "../../constants";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import ControlIcon_SVG from "../../Application_Configuration_Modules/Scheduler_Module/Components/controlSvg";
import FanControl_SVG from "../../Application_Configuration_Modules/Scheduler_Module/Components/fan_ControlSvg";
import { store } from "../../Redux_Architecture/store";

const MenuObj = [
	{
		text_name: "Settings",
		icon_svg: <SettingIconSVG {...elementProps("Menu_SettingsIcon")} />,
	},
];

const MenuObj1 = [
	{
		text_name: "Add and Edit Switchboard",
		icon_svg: <EditIconSVG />,
	},
];

const Switches_Screen = (props) => {
	const navigation = useNavigation();
	const { app_theme } = useSelector((state) => state.App_Theme);
	const [showMenu, setShowMenu] = useState(false);
	const [networkError, setNetworkError] = useState(false);
	const [loader, setLoader] = useState(true);
	const [allDevices, setAllDevices] = useState(associative_devices);
	const [loading, setLoading] = useState(false);

	const { loginState, Context_Socket_Establiment, deviceStateUpdate } =
		React.useContext(AuthContext);
	const { associative_devices } = loginState;
	let assosciate_dev = getAllDeviceList();
	const dispatch = useDispatch();
	const shareScreenInfo = useSelector((state) => state.Share_Screen.shareScreen);

	const listOfSwitch = props?.route?.params?.listOfDevice || [];
	const room_id = props?.route?.params?.room_id || null;
	const RoomData = props?.route?.params?.item || [];
	const Access = props?.route?.params?.Access || null;
	const serial_no = props?.route?.params?.serial_no || "";
	const devIndex = findIndexConfig(assosciate_dev, serial_no);
	const setlistOfDevices = props?.route?.params?.setlistOfDevices || null;
	const [listofSwithces, setListOfSwitches] = useState(
		() => panelInfo?.switches ?? listOfSwitch,
	);
	const [deviceInstallation, setDeviceInstallation] = useState({});
	const deviceName = panelInfo?.name ?? listOfSwitch[0]?.name;
	const connectivity = useSelector(
		(state) => state.Connection_type_status?.connection_type?.[serial_no],
	);
	const allPanelInfo = useSelector((state) => state.PanelInformation?.panelInfo);
	const panelInfo = useSelector((state) => state.PanelInformation?.panelInfo?.[serial_no]);

	const listOfSwitches =
		panelInfo?.switches?.length > 0 ? panelInfo.switches : (listOfSwitch?.[0]?.switches ?? []);
	const loading_status = useSelector(
		(state) => state.Loading_status?.loading_data?.[serial_no],
	);
	const connectivityLoader = useSelector((state) => state.Loader.loaderInfo);
	const settingsDetails = useSelector((state) => state.SettingInfo?.settingsDetails);
	const { isTablet } = useSelector((state) => state.SystemInfo);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const fetchAndSendData = async (enrg_id, serial_no, node_type = 1) => {
		try {
			let enrg_desired_ID =
				node_type == 4
					? threePhase_energy_id_Param[enrg_id] || threePhase_energy_id_Param[1]
					: energy_id_Param[enrg_id] || energy_id_Param[0];
			const { frame, trancact, data } = await queryPeriodic(enrg_desired_ID, node_type);
			sendMessage(frame, serial_no, undefined, undefined, undefined, 47, trancact, data);
		} catch (error) {
			saveConsole(
				"fetchAndSendData Error",
				{ enrg_id, serial_no, node_type, error: error.message },
				"",
				"",
			);
		}
	};

	const toggleMenu = () => setShowMenu((prev) => !prev);

	const handleSwitch = (item) => {
		let index = findIndexConfig(associative_devices, serial_no);
		if (associative_devices[index]?.app_id > 0) {
			const deviceSettings = settingsDetails?.settings_Switches?.[serial_no];

			if (deviceSettings?.periodic_on_off) {
				const panelInfo = store.getState().PanelInformation?.panelInfo?.[serial_no];
				const node_type = panelInfo?.node_type ?? 1;
				fetchAndSendData(item.enrg_id, serial_no, node_type);
			}

			navigation.navigate("Scheduler", {
				selectedDevice: index,
				switchData: item,
				dev_role: RoomData?.dev_role,
				room_id: room_id,
				deviceInstallation: deviceInstallation,
			});
		} else {
			toastShow("To proceed, make sure your device is connected for the first time.");
		}
	};

	const contextual_Func = async () => {
		Context_Socket_Establiment([...listofSwithces]);
		setTimeout(() => {
			setLoader(false);
		}, 800);
	};

	// // keep local list in sync with Redux panel info to avoid stale values
	// useEffect(() => {
	// 	if (panelInfo?.switches && panelInfo.switches.length >= 0) {
	// 		setListOfSwitches(panelInfo.switches);
	// 	}
	// }, [panelInfo]);

	const onOffStateUpdate = async () => {
		// const panelInfoTem = store.getState().PanelInformation?.panelInfo?.[serial_no];
		try {
			const updatedSwitches = panelInfo?.switches.map((sw) => ({
				...sw,
				switch_status: undefined,
			}));
			dispatch(
				await PanelInformation_Update(
					serial_no,
					{ ...allPanelInfo[serial_no], switches: updatedSwitches },
					allPanelInfo,
				),
			);
		} catch (e) {
			console.log(e);
		}
	};

	const clearRedux = async () => {
		if (panelInfo?.switches?.length > 0) {
			onOffStateUpdate();
		}
		dispatch(await removeLoadingRedux(serial_no));
		dispatch(await remove_AllConnection());

		// dispatch(await Remove_connectivity_Update(serial_no));
	};

	const backHandler = async () => {
		clearRedux();
		setRouterdetails(null);
		await handler.demolishConnection();
	};

	useEffect(() => {
		EventEmitter.on("routerDetailsUpdate", router_credentials_update);
		return () => {
			EventEmitter.off("routerDetailsUpdate", router_credentials_update);
		};
	}, [associative_devices]);

	const getDeviceInstallation = async () => {
		const payload = {
			method: "get",
			url: `${SUB_URL.GET_DEV_INSTALLATION}?device_id=${listofSwithces[0]?.device_Id}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			setDeviceInstallation(response?.data?.data);
		}
	};

	useLayoutEffect(() => {
		getDeviceInstallation();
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
			associative_devices,
			selectedDeviceIndex,
			false,
		);
		// return prev;
		// });
	};

	const handleNavigateMenu = (index) => {
		setShowMenu(false);

		switch (index) {
			case 0:
				if (associative_devices?.length > 0) {
					navigation.navigate("SettingsIndex", { room_id, Access, setlistOfDevices, serial_no });
				} else {
					toastShow("Pair a switch first");
				}
				break;
		}
	};

	const handleOnOff = (e, item, panelIndex, isConnected, is_loadingTrue) => {
		saveConsole(
			"INFO",
			CONSOLE_MODE[4],
			MODULE_NUMBER[10] + "1",
			`SWITCH TOGGLE PRESSED IN LIST OF SWITCHES`,
		);

		if (isConnected && !is_loadingTrue) {
			Vibration.vibrate([0, 70]);
			OnOffControl(e, item.switch_id, panelIndex);
		}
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
			borderRadius: 10,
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

	const renderHeader = ({ item }) => {
		return (
			<>
				<ImageBackground
					{...elementProps("RoomImageBackground")}
					source={{
						uri: `${BASEURL}users/v2/download-room-images?user_id=${
							shareScreenInfo?.isSharedScreen ? shareScreenInfo?.user_id : getUser()
						}&file_name=${encodeURIComponent(item?.catagory_image)}`,
					}}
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
						<Text style={{ color: "#fff", fontWeight: "bold" }}>
							{props.route?.params?.item?.name}
						</Text>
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
			</>
		);
	};
	const [switchAnimations, setSwitchAnimations] = useState({});
	useEffect(() => {
		if (listOfSwitches?.length > 0) {
			const animations = {};
			listOfSwitches.forEach((_, index) => {
				if (!switchAnimations[index]) {
					animations[index] = new Animated.Value(0);
				}
			});
			if (Object.keys(animations).length > 0) {
				setSwitchAnimations((prev) => ({ ...prev, ...animations }));
			}
		}
	}, [listOfSwitches?.length]);
	useEffect(() => {
		listOfSwitches?.forEach((item, index) => {
			const isConnected = connectivity?.connection || false;
			const onOffStatus = item?.switch_status ?? panelInfo?.switches?.[index]?.switch_status;

			if (switchAnimations[index]) {
				if (isConnected && onOffStatus !== undefined) {
					Animated.timing(switchAnimations[index], {
						toValue: 1,
						duration: 300,
						useNativeDriver: true,
					}).start();
				} else {
					switchAnimations[index].setValue(0);
				}
			}
		});
	}, [connectivity?.connection, panelInfo?.switches, listOfSwitches, switchAnimations]);

	const renderItem = useCallback(
		({ item, index }) => {
			const isConnected = connectivity?.connection || false;
			const loadingStatus = loading_status?.[index + 1]?.loading || false;

			const switchSetting = settingsDetails?.settings_Switches;
			const fadeAnim = switchAnimations[index] || new Animated.Value(0); // Get animation for this specific switch

			const lock_on =
				switchSetting &&
				switchSetting[serial_no] &&
				switchSetting[serial_no]?.[index + 1] &&
				switchSetting[serial_no]?.[index + 1]?.lock_on
					? switchSetting[serial_no][index + 1].lock_on
					: false;

			const app_switch_lock =
				switchSetting &&
				switchSetting[serial_no] &&
				switchSetting[serial_no]?.switches?.[index]?.app_switch_lock
					? switchSetting[serial_no].switches[index].app_switch_lock
					: false;
			const is_dimmer_supported =
				switchSetting &&
				switchSetting[serial_no] &&
				switchSetting[serial_no]?.switches?.[index]?.is_dimmer_supported != null
					? switchSetting[serial_no].switches[index].is_dimmer_supported
					: 0;
			const switch_type =
				switchSetting &&
				switchSetting[serial_no] &&
				switchSetting[serial_no]?.switches?.[index]?.switch_type != null
					? switchSetting[serial_no].switches[index].switch_type
					: 0;

			const onOffStatus =
				item?.switch_status != undefined
					? item?.switch_status
					: panelInfo != undefined &&
						  panelInfo?.switches?.length &&
						  panelInfo?.switches?.[index] &&
						  panelInfo?.switches?.[index]?.switch_status
						? panelInfo.switches[index].switch_status
						: undefined;

			return (
				<TouchableOpacity
					{...elementProps(`DeviceCard_${item.switch_id}`)}
					onPress={() => handleSwitch(item)}
					style={{
						...styles.card,
						borderWidth: isConnected ? 1 : 0,
						opacity: isConnected ? 1 : 0.8,
						backgroundColor: app_theme.mode == "dark" ? "#363637ed" : "#FFFFFF",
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

					{is_dimmer_supported ? (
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
					) : (
						<></>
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
							{lock_on ? <Lock_SVG {...elementProps(`LockIcon_${item?.switch_id}`)} /> : <></>}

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
								{deviceName?.length > 10 ? deviceName.substring(0, 10) + "..." : deviceName}
							</Text>
						</View>
						<View style={styles.verticalSwitchContainer}>
							{isConnected && onOffStatus !== undefined ? (
								<Animated.View style={{ opacity: app_switch_lock ? 0.5 : fadeAnim }}>
									<SwitchToggle
										{...elementProps(`SwitchToggle_${item.switch_id}`)}
										switchOn={onOffStatus}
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

											const toggleValue = !onOffStatus;

											RoomData?.dev_role == 1 || RoomData?.dev_role == 2 || RoomData?.dev_role == null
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
		[settingsDetails],
	);

	const handleReload = () => {
		setNetworkError(false);
	};

	return (
		<SafeAreaView
			style={[
				styles.container,
				{
					backgroundColor: app_theme.mode == "dark" ? "rgba(8, 16, 12, 1)" : "#F2F2F2",
				},
			]}
		>
			{showMenu && (
				<MenuBarComponent
					{...elementProps("SwitchesScreenMenuBar")}
					onPress={(index) => handleNavigateMenu(index)}
					onClose={() => setShowMenu(false)}
					MenuObj={associative_devices?.length > 0 ? MenuObj : MenuObj1}
				/>
			)}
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
						onPressTrigger={backHandler}
						navigation={navigation}
						showMenu={showMenu}
						toggleMenu={toggleMenu}
						title={props.route?.params?.listOfDevice[0]?.name}
					/>
					<View
						style={{
							// flex: 1,
							width: "100%",
							paddingHorizontal: isTablet ? wpFromPx(20) : wpFromPx(20),
						}}
					>
						{renderHeader(props.route?.params)}
					</View>
					{!associative_devices?.length ? (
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
									RoomData?.dev_role == null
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
								backgroundColor: app_theme.mode == "dark" ? "rgba(8, 16, 12, 1)" : "#F2F2F2",
								marginTop: hpFromPx(20),
							}}
						>
							{/* {connectivityLoader && (
								<View
									style={{
										flex: 1,
										position: "absolute",
										right: "47%",
										top: "5%",
										zIndex: 99,
										justifyContent: "center",
										alignItems: "center",
									}}
									{...elementProps("ConnectivityLoader")}
								>
									<ActivityIndicator size={30} color={app_theme.mode == "dark" ? "#ffff" : "#000"} />
								</View>
							)} */}
							{/* <Text
								{...elementProps("DevicesHeading")}
								style={{
									fontFamily: FONT_FAMILY_BOLD,
									fontSize: rfFromPx(isTablet ? 22 : 16),
									color: app_theme.mode == "dark" ? "#F2F2F2" : "#323232",
									textAlign: "center",
									textDecorationLine: "underline",
									textDecorationColor: "#797979",
									paddingBottom: hpFromPx(20),
								}}
							>
								Devices
							</Text> */}
							<ScrollView
								contentContainerStyle={{
									flexGrow: 1,
									flexDirection: "row",
									paddingHorizontal: wpFromPx(20),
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
