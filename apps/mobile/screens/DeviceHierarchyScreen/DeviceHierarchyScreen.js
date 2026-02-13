import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import HeaderComponent from "../../components/header_component";
import { elementProps } from "../../helper/elementid";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import RightArrowSVG from "../../assets/Svg/right_arrow_svg";

const DeviceHierarchyScreen = (props) => {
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
			color: "rgba(203, 175, 135, 1)",
		},
		lastItem: { borderBottomLeftRadius: 10, borderBottomRightRadius: 10 },
		firstItem: { borderTopStartRadius: 10, borderTopEndRadius: 10 },
	});

	return (
		<View style={styles.container}>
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
				<TouchableOpacity style={styles.chooseHierarchyView}>
					<Text style={styles.chooseHierarchyText}>Choose your Apartment +</Text>
				</TouchableOpacity>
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
