import {
	View,
	Text,
	KeyboardAvoidingView,
	SafeAreaView,
	TouchableOpacity,
	FlatList,
	Platform,
	StyleSheet,
} from "react-native";
import React, { useEffect } from "react";
import HeaderComponent from "./header_component";

import { hpFromPx, wpFromPx } from "../config/responsiveConvert";
import { useDispatch, useSelector } from "react-redux";
import { height, width } from "../config/theme";
import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import TimeZonePopUp from "./TimeZonePopup";
import { AuthContext } from "../Store/context";
import { apiService } from "../Application_Configuration_Modules/api/api_service";
import { TimeSyncStatus } from "../Application_Configuration_Modules/commonFunctions/Listeners";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import {
	getDeviceTimeZone,
	setDeviceTimeZone,
} from "../Application_Configuration_Modules/pojoFile/common_pojo";
// import { settingInfoUpdate } from "../Redux_Architecture/actions";
import { updateDeviceSettings } from "@packages/shared/src/redux/slice/settings_slice";

const TimezoneList = ({ navigation, route }) => {
	const { data, region, deviceIndex, serial_no, access, initialTimeZone } = route.params;
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { loginState, deviceStateUpdate } = React.useContext(AuthContext);
	const [timezoneData, setTimeZoneData] = React.useState(data || []);
	const dispatch = useDispatch();

	const { associative_devices } = loginState;

	const getTimeZoneList = async () => {
		let payload = {
			baseUrl: "https://api.timezonedb.com",
			url: "/v2.1/list-time-zone?key=U82VVOG7KO06&format=json",
			method: "get",
		};
		let response = await apiService(payload);
		if (response?.data?.status === "OK") {
			const zones = response.data.zones.filter((item) => item.countryName == region) || [];

			setTimeZoneData(zones);
		}
	};
	useEffect(() => {
		if (timezoneData.length === 0) {
			getTimeZoneList();
		}
	}, []);
	const gmtSecondsToHHMM = (seconds) => {
		const sign = seconds >= 0 ? "+" : "-";
		const abs = Math.abs(seconds);
		const h = Math.floor(abs / 3600);
		const m = Math.floor((abs % 3600) / 60);
		return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
	};

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: app_theme.background }]}>
			<HeaderComponent navigation={navigation} showMenu={true} title="TimeZone" />

			<KeyboardAvoidingView
				style={{ flex: 1, paddingHorizontal: hpFromPx(16) }}
				behavior={Platform.OS === "ios" ? "padding" : undefined}
				keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
			>
				<Text style={{ marginVertical: hpFromPx(10), color: app_theme.secondaryColor }}>
					{region}
				</Text>

				<FlatList
					style={{ flex: 1 }}
					data={timezoneData}
					keyExtractor={(item, index) => item.zoneName || index.toString()}
					keyboardShouldPersistTaps="handled"
					showsVerticalScrollIndicator={false}
					ListEmptyComponent={() => (
						<View style={styles.emptyContainer}>
							<Text style={styles.emptyText}>No regions found</Text>
						</View>
					)}
					contentContainerStyle={{ paddingBottom: 20 }}
					renderItem={({ item, index }) => {
						const isFirst = index === 0;
						const isLast = index === timezoneData.length - 1;
						const parts = (item.zoneName || "").split("/");
						const timezone = parts[parts.length - 1];

						return (
							<TouchableOpacity
								style={[
									styles.listouter,
									{
										backgroundColor: app_theme.alertButtonTextColor,
										borderTopEndRadius: isFirst ? 10 : 3,
										borderTopStartRadius: isFirst ? 10 : 3,
										borderBottomEndRadius: isLast ? 10 : 3,
										borderBottomStartRadius: isLast ? 10 : 3,
									},
								]}
								onPress={() => {
									if (item.zoneName != initialTimeZone) {
										DialogService.show({
											model: 7,
											ispopup: false,
											notClosePopup: true,
											but2Func: async () => {
												try {
													let data = {
														offset: item.gmtOffset,
														time_zone: 0,
														serial_no: associative_devices[deviceIndex]?.serial_no,
													};
													await TimeSyncStatus(data, 1);
													let payload = {
														url: "devices/deviceDetials",
														data: {
															serial_no: data.serial_no,
															name: associative_devices[deviceIndex]?.name,
															region: region,
															timezone: item.zoneName,
														},
													};

													const response = await apiService(payload);
													if (response?.status >= 200 && response?.status <= 299) {
														await deviceStateUpdate(
															associative_devices,
															{
																region: region,
																timezone: item.zoneName,
															},
															associative_devices[deviceIndex]?.serial_no,
														);
														// const updateData = {
														// 	...settingsDetails,
														// 	settings_Switches: {
														// 		...settingsDetails?.settings_Switches,
														// 		[serial_no]: {
														// 			...settingsDetails?.settings_Switches?.[serial_no],
														// 			region: region,
														// 			timezone: item.zoneName,
														// 		},
														// 	},
														// };
														let updateData = {
															serial_no: serial?.serial_no,
															settings: {
																region: region,
																timezone: item.zoneName,
															},
														};
														dispatch(updateDeviceSettings(updateData));
														// dispatch(settingInfoUpdate(updateData));

														toastShow("Timezone updated successfully");
														let deviceTimeZone = getDeviceTimeZone();
														setDeviceTimeZone({
															installationEpoch: deviceTimeZone?.installationEpoch,
															timezone: item?.zoneName,
														});
														navigation.navigate("SettingConfiguration", {
															voltageType: "Time Zone Configuration",
															selectedDeviceIndex: deviceIndex,
															serial_no: associative_devices[deviceIndex]?.serial_no,
															access: access,
														});
													}
												} catch (err) {
													console.error("Error in timezonelist", err);
												}
											},
											component: TimeZonePopUp,
										});
									} else {
										toastShow("You cannot select the same timezone.");
									}
								}}
							>
								<Text style={[styles.item, { color: app_theme.text }]}>{timezone}</Text>
								<Text style={[styles.item, { color: app_theme.secondaryColor }]}>
									{item.zoneName} (UTC {gmtSecondsToHHMM(item.gmtOffset)})
								</Text>
							</TouchableOpacity>
						);
					}}
				/>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

export default TimezoneList;

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	listouter: {
		height: height * 0.09,
		paddingHorizontal: hpFromPx(25),

		marginBottom: hpFromPx(3),
		alignItems: "flex-start",
		justifyContent: "center",
	},
	input: {
		flex: 1,
		paddingVertical: 0,
		fontSize: 16,
		marginLeft: wpFromPx(10),
	},
	inputContainer: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 12,
		marginVertical: hpFromPx(15),
		paddingHorizontal: hpFromPx(width * 0.05),
		height: height * 0.07,
		backgroundColor: "#FFF",
	},
});
