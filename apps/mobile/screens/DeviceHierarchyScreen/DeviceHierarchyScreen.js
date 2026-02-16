import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import HeaderComponent from "../../components/header_component";
import { elementProps } from "../../helper/elementid";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import RightArrowSVG from "../../assets/Svg/right_arrow_svg";
import MenuBarComponent from "../../Application_Configuration_Modules/Component_Layer/Menu/menu_component";
import EditIconSVG from "../../assets/Svg/edit_svg";
import Firmware_Svg from "../../assets/Svg/Firmware_Svg";
import ReLocateSVG from "../../assets/Svg/ReLocateSVG";
import DialogService from "../../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import CloseIconSVG from "../../assets/Svg/CloseIconSVG";

const DeviceHierarchyScreen = (props) => {
	const MenuObj = [
		{
			text_name: "Add and Edit Switchboard",
			icon_svg: <EditIconSVG {...elementProps("Menu_AddEditSwitchboardIcon")} />,
		},
		{
			text_name: "Re-locate device",
			icon_svg: <ReLocateSVG {...elementProps("Menu_ReLocateIcon")} />,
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
	const navigation = useNavigation();
	const RoomData = props?.route?.params?.item || [];
	const listOfDevice = props?.route?.params?.listOfDevice || [];
	const room_id = props?.route?.params?.room_id || null;
	const Access = props?.route?.params?.access || null;
	const { app_theme } = useSelector((state) => state.App_Theme);
	const { isTablet } = useSelector((state) => state.SystemInfo);
	const panelInfo = useSelector((state) => state.PanelInformation?.panelInfo);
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
	const [showMenu, setShowMenu] = useState(false);
	const [hierarchyLevel, setHierarchyLevel] = useState(["Device List"]);
	const [listOfDevices, setlistOfDevices] = useState(data);

	const toggleMenu = () => setShowMenu((prev) => !prev);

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

	const handleNavigate = (item) => {
		console.error(item, "handleNavigate");
		navigation.navigate("Switches", {
			listOfDevice: [item],
			serial_no: item?.serial_no,
			item: RoomData,
			room_id,
			setlistOfDevices,
			Access,
		});
	};

	const PopUpComponent = ({ title, onSubmit, onClose }) => {
		return (
			<View style={styles.popUpView}>
				<ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
					<View style={styles.popUpTitleView}>
						<Text style={styles.popUpTitle}>Select apartment</Text>
						<TouchableOpacity onPress={() => onClose()}>
							<CloseIconSVG />
						</TouchableOpacity>
					</View>
					<Text style={styles.popUpSubTitle}>Choose a apartment to move selected devices</Text>
					<TouchableOpacity style={styles.hierarchyView}>
						<Text style={[styles.popUpTitle, { fontSize: 16 }]}>Apartment 1</Text>
						<Text style={styles.popUpSubTitle}>12 Devices</Text>
					</TouchableOpacity>
				</ScrollView>
			</View>
		);
	};

	const handleShowPopup = () => {
		DialogService.show({
			model: 7,
			ispopup: false,
			notClosePopup: true,
			but2Func: async () => {
				console.log("button");
			},
			component: PopUpComponent,
		});
	};

	const handleNavigateMenu = (index) => {
		setShowMenu(false);
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			width: "100%",
			backgroundColor: app_theme.background,
		},
		chooseHierarchyView: {
			height: "8%",
			// backgroundColor: "red",
		},
		chooseHierarchyText: {
			fontSize: 14,
			color: "rgba(203, 175, 135, 1)",
		},
		hierarchyText: {
			fontSize: 12,
			color: "rgba(113, 113, 130, 1)",
		},
		lastItem: { borderBottomLeftRadius: 10, borderBottomRightRadius: 10 },
		firstItem: { borderTopStartRadius: 10, borderTopEndRadius: 10 },
		popUpView: {
			width: "85%",
			alignSelf: "center",
			marginTop: 5,
			height: hpFromPx(isTablet ? 500 : 500),
		},
		popUpTitleView: {
			marginTop: 10,
			height: hpFromPx(isTablet ? 50 : 50),
			justifyContent: "space-between",
			flexDirection: "row",
		},
		popUpTitle: {
			fontWeight: "bold",
			fontSize: 18,
			color: "rgba(50, 50, 50, 1)",
		},
		popUpSubTitle: {
			fontSize: 13,
			color: "rgba(121, 121, 121, 1)",
			marginBottom: 10,
		},
		hierarchyView: {
			height: hpFromPx(isTablet ? 90 : 90),
			gap: 5,
		},
	});

	return (
		<View style={styles.container}>
			{showMenu && (
				<MenuBarComponent
					{...elementProps("SwitchesScreenMenuBar")}
					onPress={(index) => handleNavigateMenu(index)}
					onClose={() => setShowMenu(false)}
					MenuObj={listOfDevices?.length > 0 ? MenuObj : MenuObj1}
				/>
			)}
			{hierarchyLevel.length > 0 && (
				<HeaderComponent
					navigation={navigation}
					showMenu={showMenu}
					toggleMenu={toggleMenu}
					title={hierarchyLevel[0]}
				/>
			)}
			<View
				style={{
					flex: 1,
					paddingHorizontal: isTablet ? wpFromPx(20) : wpFromPx(20),
					// backgroundColor: "red",
				}}
			>
				<TouchableOpacity onPress={handleShowPopup} style={styles.chooseHierarchyView}>
					<Text style={styles.chooseHierarchyText}>Choose your Apartment +</Text>
				</TouchableOpacity>
				<View style={{ height: "4%" }}>
					<Text style={styles.hierarchyText}>Apartment 1</Text>
				</View>
				<FlatList
					data={listOfDevices}
					keyExtractor={(item) => String(item.device_Id)}
					renderItem={({ item, index }) => (
						<RenderRoomItem item={item} index={index} onPress={(item) => handleNavigate(item)} />
					)}
					contentContainerStyle={{
						gap: 2,
					}}
					showsVerticalScrollIndicator={false}
					style={{ flex: 1, width: "100%" }}
				/>
			</View>
		</View>
	);
};

export default DeviceHierarchyScreen;
