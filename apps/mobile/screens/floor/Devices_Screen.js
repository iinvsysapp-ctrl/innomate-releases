import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import {
	ImageBackground,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	FlatList,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import NetworkErrorScreen from "../../Application_Configuration_Modules/Component_Layer/NoInternet/no_internet_component";
import EditIconSVG from "../../assets/Svg/edit_svg";

import { FONT_FAMILY_REGULAR, height } from "../../config/theme";
import HeaderComponent from "../../components/header_component";
import LinearGradient from "react-native-linear-gradient";
import { BASEURL } from "../../Application_Configuration_Modules/api/base_url";
import {
	getDatacentre_info,
	getNavigation_info,
	getUser,
	setAllDevicesList,
	setLocation_Id,
	setSwitchesDetails_Temp,
	setTempBreadCrumb,
} from "../../Application_Configuration_Modules/pojoFile/common_pojo";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import MenuBarComponent from "../../Application_Configuration_Modules/Component_Layer/Menu/menu_component";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import ButtonComponent from "../../components/btn_Component";
import { useResponsive } from "../../config/responsiveConvert";
import { elementProps } from "../../helper/elementid";
import Firmware_Svg from "../../assets/Svg/Firmware_Svg";
import { toPascalCase } from "../../UserControl_Management/helper";
import RightArrowSVG from "../../assets/Svg/right_arrow_svg";
import { allowToListenFunc } from "../../InstantSocket/InstantSocketIntialize";
import EventEmitter from "react-native-eventemitter";
// import {
// 	PanelAllInformation_Update,
// 	settingInfoUpdate,
// } from "../../Redux_Architecture/actions";
// import AsyncStorage from "@react-native-async-storage/async-storage";
import {
	setDatacentre_info,
	setNavigation_info,
} from "../../Application_Configuration_Modules/pojoFile/common_pojo";
import MainBottomTabBar from "../../components/MainBottomTabBar";
import { updateMultipleDeviceSettings } from "@packages/shared/src/redux/slice/settings_slice";
import { setPanelInfo } from "@packages/shared/src/redux/slice/associativeDevice_slice";

const MenuObj = [
	{
		text_name: "Add and Edit Switchboard",
		icon_svg: <EditIconSVG {...elementProps("Menu_AddEditSwitchboardIcon")} />,
	},
	{
		text_name: "Firmware Update",
		icon_svg: <Firmware_Svg {...elementProps("Menu_FirmwareIcon")} />,
	},
];

const MenuObj1 = [
	{
		text_name: "Add and Edit Switchboard",
		icon_svg: <EditIconSVG />,
	},
];

const Devices_Screen = (props) => {
	const navigation = useNavigation();
	const Dispatch = useDispatch();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [showMenu, setShowMenu] = useState(false);
	const [networkError, setNetworkError] = useState(false);

	const listOfDevice = props?.route?.params?.listOfDevice || [];
	const room_id = props?.route?.params?.room_id || null;
	const RoomData = props?.route?.params?.item || [];
	const Access = props?.route?.params?.access || null;

	const data = [
		{
			BLE_mac: "4C:75:25:EE:6E:22",
			app_id: 3,
			auto_onoff_enable: false,
			build_number: 57,
			cur_firm_vrs: "1.1",
			dev_role: "1",
			device_Id: "6979ddfcb5cdb7bab4d6d72e",
			high_temp_thrs: 28,
			hw_vrs: "1.2",
			latitude: 11.9392093,
			longitude: 79.8083546,
			low_temp_thrs: 24,
			name: "Panel list",
			node_type: "2",
			periodic_on_off: false,
			region: "India",
			router_mac: "be:80:58:26:42:f3",
			router_ssid: "S25",
			serial_no: "SPL00020260128KL",
			svr_ota: true,
			switches: [
				{
					app_switch_lock: false,
					enrg_id: "1",
					is_dimmer_supported: false,
					set_timer: false,
					src_name: true,
					switch_id: "1",
					switch_image: "fan.png",
					switch_name: "Fan",
					switch_type: "fan",
					timer_dur: 0,
				},
				{
					app_switch_lock: false,
					enrg_id: "1",
					is_dimmer_supported: false,
					set_timer: false,
					src_name: true,
					switch_id: "2",
					switch_image: "light.png",
					switch_name: "Light",
					switch_type: "light",
					timer_dur: 0,
				},
			],
			timezone: "Asia/Kolkata",
			token_key: 1769604529,
		},
		{
			BLE_mac: "34:98:7A:9F:57:B2",
			IP_add: "",
			app_id: 0,
			auth_status: 2,
			auto_onoff_enable: false,
			brand_name: "",
			build_number: 81,
			capacity: "",
			connection: false,
			cur_firm_vrs: "2.4",
			current: "",
			dev_led_quiet_mode: false,
			device_OTA_State: 0,
			eleTempQueryStatus: false,
			enable_high_volt: false,
			enable_low_volt: false,
			energy_config_mode: 0,
			heating_dur_usg_limit: 0,
			high_temp_thrs: 28,
			high_volt_thrsh: 275,
			hw_vrs: "0.7",
			infinityOn_Toggle: true,
			inverse_schedule_dur: 20,
			is_admin: true,
			is_appid_exist: true,
			latitude: 11.9392331,
			loading: false,
			localConnection: false,
			longitude: 79.8083645,
			low_temp_thrs: 24,
			low_volt_thrs: 160,
			max_alaram_supported: 16,
			model_name: "",
			name: "device1",
			onOffStatus: false,
			power: "",
			product_type: "6",
			room_size: "",
			router_mac: "4A:22:54:89:51:CF",
			router_ssid: "",
			sch_ovr_auto_onoff: false,
			serial_no: "SAC00020260129KL",
			serverConnection: false,
			svr_ota: false,
			temp: "",
			temp_connect_status: false,
			temperQueryStatus: false,
			token_key: 0,
			update_Status: "NotUpdated",
			voltage: "",
			switches: [
				{
					app_switch_lock: false,
					enrg_id: "1",
					is_dimmer_supported: false,
					set_timer: false,
					src_name: true,
					switch_id: "1",
					switch_image: "fan.png",
					switch_name: "Fan",
					switch_type: "fan",
					timer_dur: 0,
				},
			],
		},
	];

	const [listOfDevices, setlistOfDevices] = useState(listOfDevice);

	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const panelInfo = useSelector((state) => state.PanelInformation?.panelInfo);

	const toggleMenu = () => setShowMenu((prev) => !prev);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

	const storeDataforNavigation = () => {
		const state = navigation.getState();
		const previousRoutes = state.routes.slice(0, -1);
		const prevData = getDatacentre_info();
		const prevNavData = getNavigation_info();
		if (prevData.length != 0 || prevNavData.length != 0) {
			setDatacentre_info({});
			setNavigation_info([]);
		}

		try {
			const data = {
				room_id: room_id,
				item: RoomData,
				access: Access,
				listOfDevice: listOfDevices,
			};

			setDatacentre_info(data);

			setNavigation_info(previousRoutes);
		} catch (error) {
			console.log("Error storing data:", error);
		}
	};

	useLayoutEffect(() => {
		getHeirarchy();
		storeDataforNavigation();
		setAllDevicesList(listOfDevice, "device1");
		switchenablerFunc(listOfDevice);

		return () => {
			setDatacentre_info({});
			setNavigation_info([]);
		};
	}, []);

	const removeFunc = async (data) => {
		const filteredList = listOfDevices.filter((item) => item?.serial_no !== data);
		const payload = {
			method: "get",
			url: `users/get-devices-in-room?location_id=${room_id}`,
			data: "",
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			const connectedDeviceList = response?.data?.devices;
			console.log(connectedDeviceList, "listOfDevice================>", filteredList);
			const matchedDevices = filteredList.filter((item) =>
				connectedDeviceList.some((cd) => cd?.serial_number == item?.serial_no),
			);

			setlistOfDevices(matchedDevices);
			navigation.pop(2);
		} else {
			if (!(response?.status >= 400 && response?.status <= 499)) {
				// setNetworkError(true);
			}
		}
	};

	const switchenablerFunc = async (listOfSwitches) => {
		if (listOfSwitches.length) {
			let settingsList = {};
			let panelInfoList = {};

			listOfSwitches.forEach((item) => {
				if (item?.switches?.length) {
					settingsList[item.serial_no] = {
						switches: item.switches,
						node_type: item.node_type,
						periodic_on_off: item?.periodic_on_off || false,
						region: item?.region,
						timezone: item?.timezone,
					};

					panelInfoList[item.serial_no] = {
						switches: item.switches,
						node_type: item.node_type,
						periodic_on_off: item?.periodic_on_off || false,
					};
				}
			});

			setSwitchesDetails_Temp(settingsList);

			// const updateData = {
			// 	settings_Switches: {
			// 		...settingsList,
			// 	},
			// };
			Dispatch(updateMultipleDeviceSettings(settingsList));

			// Dispatch(settingInfoUpdate(updateData));
			Dispatch(setPanelInfo(panelInfoList));
		}
	};
	const getAccess = () => {
		if (RoomData?.dev_role == null) {
			return "Owner";
		} else if (RoomData?.dev_role == 1) {
			return "Full Access";
		} else if (RoomData?.dev_role == 2) {
			return "Partial Access";
		} else if (RoomData?.dev_role == 3) {
			return "View Only";
		}
	};

	const handleDeviceStateUpdate = (data) => {
		setlistOfDevices(data);
	};

	const handleNavigateMenu = (index) => {
		setShowMenu(false);

		switch (index) {
			case 0:
				navigation.navigate("SwitchBoardEdit", {
					room_id,
					RoomData,
					allDevices: listOfDevices,
					setlistOfDevices: handleDeviceStateUpdate,
				});
				break;

			case 1:
				EventEmitter.emit("OTA_BUILD_UPDATE", buildNoUpdate);
				navigation.navigate("FirmwareIndex", {
					title: "Firmware Update",
					access: Access,
					allDevices: listOfDevices,
					buildNoUpdate: buildNoUpdate,
				});
				break;
		}
	};

	useEffect(() => {
		setAllDevicesList(listOfDevices, "device2");
	}, [listOfDevices]);

	const getHeirarchy = async () => {
		const payload = {
			method: "get",
			url: `users/get-hierarchy-details?hierarchy_id=${room_id}`,
			data: "",
		};
		const response = await apiService(payload);

		setTempBreadCrumb(response?.data?.data);
	};

	const styles = StyleSheet.create({
		container: { flex: 1 },
		background: { height: height / 2, width: "100%" },
		gradient: {},
		card: {
			position: "relative",
			alignSelf: "center",
			borderRadius: 10,
			overflow: "hidden",
			height: hpFromPx(isTablet ? 200 : 170),
			justifyContent: "center",
			alignItems: "center",
			width: "100%",
		},
		cardText: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 22 : 16),
			fontWeight: "500",
			overflow: "hidden",
			color: app_theme.text,
		},
		cardText1: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 16 : 14),
			fontWeight: "400",
			overflow: "hidden",
			paddingTop: 4,
			color: app_theme.secondaryColor,
			width: wpFromPx(isTablet ? 150 : 100),
		},

		image: {
			width: wpFromPx(isTablet ? 100 : 100),
			height: hpFromPx(isTablet ? 110 : 100),
			objectFit: "contain",
			marginTop: hpFromPx(20),
			marginLeft: wpFromPx(25),
		},
		verticalSwitchContainer: {
			transform: [{ rotate: "-90deg" }],
			bottom: 10,
		},
		lastItem: { borderBottomLeftRadius: 10, borderBottomRightRadius: 10 },
		firstItem: { borderTopStartRadius: 10, borderTopEndRadius: 10 },
		fadeGradient: {
			position: "absolute",
			// top: "40%",
			bottom: 0,
			left: 0,
			right: 0,
			height: "60%",
		}, // Gradient covers bottom 30% of image
	});

	const onPressTrigger = async () => {
		allowToListenFunc(false);
	};

	const RenderHeader = () => {
		return (
			<HeaderComponent
				onPressTrigger={onPressTrigger}
				navigation={navigation}
				showMenu={showMenu}
				toggleMenu={toggleMenu}
				title={"Panel List"}
			/>
		);
	};

	useLayoutEffect(() => {
		navigation.addListener("beforeRemove", onPressTrigger);
	}, []);
	// const RenderProductAndDevice = ({ item, index, onPress }) => {
	// 	console.log(item, "RenderProductAndDevice");
	// 	return (
	// 		<View>
	// 			<Text>{item.ProductName}</Text>
	// 			{item?.Product?.map((item, index) => {
	// 				return <Text key={index}>{item.serial_no}</Text>;
	// 			})}
	// 		</View>
	// 	);
	// };
	const RenderRoomItem = ({ item, index, onPress }) => {
		const switches = panelInfo?.[item.serial_no]?.switches?.length;
		const switchLength = switches ? switches : item?.switches?.length;
		return (
			<TouchableOpacity
				{...elementProps(`panel-item-${index}`)}
				activeOpacity={0.7}
				onPress={() => onPress(item)}
				nativeID={`room-item-${index}`}
				style={[
					index === 0
						? styles.firstItem
						: index === listOfDevices.length - 1
						? styles.lastItem
						: {},
					{
						flexDirection: "row",
						width: "100%",
						alignItems: "center",
						paddingVertical: hpFromPx(isTablet ? 24 : 19),
						paddingHorizontal: wpFromPx(24),
						backgroundColor: app_theme.profileBoxColor,
						justifyContent: "space-between",
					},
				]}
			>
				<View>
					<Text style={styles.cardText}>{item?.name}</Text>

					<Text style={styles.cardText1}>
						{switchLength} {switchLength > 1 ? "Switches" : "Switch"}
					</Text>
				</View>

				<View>
					<RightArrowSVG color={app_theme.secondaryColor} />
				</View>
			</TouchableOpacity>
		);
	};
	const RenderRoomCard = () => {
		return (
			<ImageBackground
				key={RoomData?._id}
				source={{
					uri: `${BASEURL}users/v2/download-room-images?user_id=${
						shareScreenInfo?.isSharedScreen ? shareScreenInfo?.user_id : getUser()
					}&file_name=${encodeURIComponent(RoomData?.catagory_image)}`,
				}}
				style={styles.card}
				resizeMode="cover"
				{...elementProps(`RoomCardContainer_${toPascalCase(RoomData?.name)}`)}
			>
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
				<View
					style={{
						flexDirection: "column",
						alignItems: "start",
						position: "absolute",
						bottom: 10,
						left: 20,
						justifyContent: "center",
					}}
				>
					<Text
						style={{
							color: "#FFFFFF",
							fontSize: 16,
							fontWeight: 700,
							// textTransform: "capitalize",
						}}
					>
						{RoomData?.name}
					</Text>
					<Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: 600 }}>{getAccess()}</Text>
				</View>
			</ImageBackground>
		);
	};

	useEffect(() => {
		EventEmitter.on("otaState", buildNoUpdate);
		EventEmitter.on("updatefirmVersion", updateFirmVersion);
		EventEmitter.on("removedevice_Listener", removeFunc);
		allowToListenFunc(true);
		return () => {
			EventEmitter.off("otaState", buildNoUpdate);
			EventEmitter.off("updatefirmVersion", updateFirmVersion);
			EventEmitter.off("removedevice_Listener", removeFunc);
		};
	}, []);

	const updateFirmVersion = useCallback((updated_list) => {
		setlistOfDevices(updated_list);
	}, []);

	const buildNoUpdate = useCallback((index, state, build_number) => {
		if (state === "Updated") {
			let updated_list;

			setlistOfDevices((prev) => {
				updated_list = [...prev];
				updated_list[index] = {
					...updated_list[index],
					build_number,
				};
				return updated_list;
			});

			setAllDevicesList(updated_list, "device3");
			EventEmitter.emit("OTA_Updated", updated_list);
		}
	}, []);

	const handleReload = () => {
		setNetworkError(false);
	};

	const handleNavigate = (item) => {
		navigation.navigate("Switches", {
			listOfDevice: [item],
			serial_no: item?.serial_no,
			item: RoomData,
			room_id,
			setlistOfDevices,
			Access,
		});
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
					MenuObj={listOfDevices?.length > 0 ? MenuObj : MenuObj1}
				/>
			)}
			{networkError && (
				<NetworkErrorScreen
					{...elementProps("NetworkErrorScreen")}
					Reload={() => handleReload()}
				/>
			)}
			<RenderHeader props={props.route?.params} />
			<View
				style={{
					flex: 1,
					width: "100%",
					paddingHorizontal: isTablet ? wpFromPx(20) : wpFromPx(20),
				}}
			>
				<RenderRoomCard />
				{!listOfDevices?.length ? (
					<View
						style={{
							flex: 1,
							alignItems: "center",
							justifyContent: "start",
							marginTop: hpFromPx(90),
						}}
					>
						<ButtonComponent
							{...elementProps("AddSwitchboardButton")}
							buttonName={"Add Device"}
							onPress={() => {
								RoomData?.dev_role == null
									? // ?
									  (setLocation_Id(room_id), navigation.navigate("AddNewDevice"))
									: // (setLocation_Id(room_id), navigation.navigate("ProductSelection"))
									  toastShow("you don't have access for this");
							}}
							loader={false}
						/>
					</View>
				) : (
					<View style={{ flex: 1, paddingVertical: 20 }}>
						<View style={{ marginBottom: 10 }}>
							<ButtonComponent
								{...elementProps("AddSwitchboardButton")}
								buttonName={"Add Device"}
								onPress={() => {
									RoomData?.dev_role == null
										? // ?
										  (setLocation_Id(room_id), navigation.navigate("AddNewDevice"))
										: // (setLocation_Id(room_id), navigation.navigate("ProductSelection"))
										  toastShow("you don't have access for this");
								}}
								loader={false}
							/>
						</View>

						<FlatList
							data={listOfDevices}
							keyExtractor={(item) => String(item.device_Id)}
							renderItem={({ item, index }) => (
								<RenderRoomItem item={item} index={index} onPress={(item) => handleNavigate(item)} />
								// <RenderProductAndDevice
								// 	item={item}
								// 	index={index}
								// 	onPress={(item) => handleNavigate(item)}
								// />
							)}
							contentContainerStyle={{
								gap: 2,
							}}
							showsVerticalScrollIndicator={false}
							style={{ flex: 1, width: "100%" }}
						/>
					</View>
				)}
			</View>
			<View>
				<MainBottomTabBar currentTab="Apartment" />
			</View>
		</SafeAreaView>
	);
};

export default Devices_Screen;
