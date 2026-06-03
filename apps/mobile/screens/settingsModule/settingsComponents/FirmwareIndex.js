import React, { useEffect, useCallback, useState } from "react";
import { View, StyleSheet, Text, ScrollView, SafeAreaView, BackHandler } from "react-native";
import { useSelector } from "react-redux";
import { FONT_FAMILY_REGULAR } from "../../../config/theme";
import { ProgressBar } from "../../../components/progressBar";
import { SUB_URL } from "../../../constants";
import { sendFirmwareScheduledTimeToDevice } from "./FirmwareUpdatehelper";
import { FONT_FAMILY_BOLD } from "../../../Application_Configuration_Modules/common_constants";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useResponsive } from "../../../config/responsiveConvert";
import ButtonComponent from "../../../components/btn_Component";
import EventEmitter from "react-native-eventemitter";
import { allowToListenFunc, room_Join } from "../../../InstantSocket/InstantSocketIntialize";
import {
	apiService,
	useTheme,
	elementProps,
	getAllDeviceList,
	setAllDevicesList,
	NetworkErrorScreen,
} from "@packages/shared";
import FirmwareUptoDateSVG from "../settingsAssets/FirmwareUptoDateSVG";
import HeaderComponent from "../../../components/header_component";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../../utils/Utils";

const FirmwareIndex = (props) => {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const title = props?.route?.params?.title;
	// const access = props?.route?.params?.access || null;
	const buildNoUpdate = props?.route?.params?.buildNoUpdate;
	const associative_device = props?.route?.params?.allDevices;

	const [loading, setLoading] = React.useState(true);
	const [devicesToUpdate, setDevicesToUpdate] = React.useState([]);
	const [curr_firm_ver, setCurr_firm_ver] = React.useState([]);
	const [error, setError] = useState(null);

	useEffect(() => {
		checkFirmwareAPI();
		EventEmitter.on("firmwareSuccess", UpdateBuildNumber);
		EventEmitter.on("OTA_Updated", checkFirmwareAPI);
		return () => {
			EventEmitter.off("firmwareSuccess", UpdateBuildNumber);
			EventEmitter.off("OTA_Updated", checkFirmwareAPI);
		};
	}, []);

	const UpdateBuildNumber = async (index, state, build_number, serial_no) => {
		if (state !== "Updated") {
			return;
		}
		const allDevices = (await getAllDeviceList()) || [];
		let updated_list = allDevices;
		if (serial_no) {
			updated_list = allDevices.map((device) =>
				device?.serial_no === serial_no ? { ...device, build_number } : device,
			);
		}
		setAllDevicesList(updated_list);
		setDevicesToUpdate((prevDevices) => prevDevices.filter((_, i) => i !== index));
		checkFirmwareAPI(updated_list);
	};

	const checkFirmwareAPI = useCallback(
		async (allDevice) => {
			try {
				setLoading(true);
				setError(null);
				let associative_devices_Array = Array.isArray(allDevice) ? allDevice : associative_device;

				const result = {
					deviceList: associative_devices_Array.map((device) => ({
						device_id: device?.serial_no,
						build_number: device?.build_number,
						hardware_version: device?.hw_vrs ? device?.hw_vrs : "0",
						product_id: String(device?.product_id),
					})),
				};
				var payload = {
					url: SUB_URL.FIRMWARE_AVAILABLITY_LIST,
					data: result,
				};

				const response = await apiService(payload);

				const deviceArray = response?.deviceList || response?.data?.deviceList;
				if (Array.isArray(deviceArray) && deviceArray.length !== 0) {
					const updatedDeviceArray = deviceArray.map((device) => {
						const matchedDevice = associative_devices_Array.find(
							(assoc) => assoc.serial_no === device?.deviceId,
						);
						if (matchedDevice?.cur_firm_vrs) {
							setCurr_firm_ver((prev) => [...prev, matchedDevice.cur_firm_vrs]);
						}
						return {
							...device,
							name: matchedDevice ? matchedDevice.name : null,
							app_id: matchedDevice.app_id,
							url: device?.url ? String(device?.url) : "",
							bin_file_size: device?.bin_file_size || 0,
							url_length: device?.url ? String(device?.url).length : 0,
						};
					});
					setDevicesToUpdate(updatedDeviceArray);
				} else if (Array.isArray(deviceArray) && deviceArray.length === 0) {
					setDevicesToUpdate([]);
				}
			} catch (err) {
				setError(err);
			} finally {
				setLoading(false);
			}
		},
		[setLoading],
	);

	const scheduleFirmwareUpdate = async (time) => {
		// if (access == null || access == "1") {
		let serial_Array = devicesToUpdate.map((device) => device.deviceId);
		await room_Join(serial_Array);
		allowToListenFunc(true);
		devicesToUpdate.forEach((device) => {
			const serial_no = device?.deviceId;
			const app_id = device?.app_id;
			const LatestBuildNumber = device?.latest_build_number;
			const url = device?.url;
			const url_length = device?.url_length;
			const bin_file_size = device?.bin_file_size;

			sendFirmwareScheduledTimeToDevice(
				serial_no,
				app_id,
				LatestBuildNumber,
				time == "Now" ? 0 : 1,
				url,
				url_length,
				bin_file_size,
			);
		});
		// } else {
		// 	return toastShow("You don’t have permission to modify these settings.");
		// }
	};
	useFocusEffect(
		useCallback(() => {
			const onBackPress = () => {
				if (navigation.canGoBack()) {
					navigation.goBack();
					return true;
				}
				return false;
			};

			const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);

			return () => subscription.remove();
		}, [navigation]),
	);

	const styles = StyleSheet.create({
		container: {
			flex: 1,
		},
		contentWrapper: {
			flex: 1,
			alignItems: "center",
			justifyContent: "center",
			paddingHorizontal: 24,
		},
		image: {
			width: 180,
			height: 180,
			marginBottom: 32,
		},
		title: {
			fontSize: 24,
			color: "#323232",
			marginBottom: 12,
			fontFamily: FONT_FAMILY_BOLD,
			textAlign: "center",
		},
		subtitle: {
			fontSize: 12,
			color: "#797979",
			marginBottom: 32,
			fontFamily: FONT_FAMILY_REGULAR,
			textAlign: "left",
		},
	});

	return (
		<SafeAreaView
			style={[styles.container, { backgroundColor: theme.colors.background }]}
			{...elementProps("FirmwareScreen_Container")}
		>
			<HeaderComponent
				{...elementProps("Firmware_Header")}
				navigation={navigation}
				title={title}
			/>
			{loading ? (
				<View
					style={{
						width: "100%",
						paddingHorizontal: isTablet
							? wpFromPx(TAB_SCREEN_PADDING)
							: wpFromPx(MOBILE_SCREEN_PADDING),
						marginBottom: 8,
					}}
					{...elementProps("FirmwareScreen_LoadingView")}
				>
					{loading && (
						<View style={{ marginTop: 8 }} {...elementProps("FirmwareScreen_LoadingContent")}>
							<ProgressBar
								currentValue={80}
								height={isTablet ? 8 : 4}
								color={"#cbaf87"}
								{...elementProps("Firmware_ProgressBar")}
							/>
							<Text
								style={{
									textAlign: "center",
									marginTop: hpFromPx(isTablet ? 20 : 10),
									fontFamily: FONT_FAMILY_REGULAR,
									color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232",
									fontSize: rfFromPx(isTablet ? 18 : 14),
								}}
								{...elementProps("Firmware_CheckingText")}
							>
								Checking for firmware update...
							</Text>
						</View>
					)}
				</View>
			) : (
				<NetworkErrorScreen
					loading={loading}
					error={error}
					onRetry={checkFirmwareAPI}
					theme={theme}
				>
					<View
						style={{ width: "100%", alignSelf: "center", flex: 1 }}
						{...elementProps("FirmwareScreen_MainView")}
					>
						<ScrollView
							style={{ flex: 1 }}
							contentContainerStyle={{
								flexGrow: 1,
								alignItems: "center",
								paddingBottom: isTablet ? "30%" : "45%",
							}}
							{...elementProps("Firmware_ScrollView")}
						>
							{!loading &&
								(devicesToUpdate.length > 0 ? (
									<View
										style={{
											width: "100%",
											paddingHorizontal: isTablet
												? wpFromPx(TAB_SCREEN_PADDING)
												: wpFromPx(MOBILE_SCREEN_PADDING),
										}}
										{...elementProps("Firmware_DevicesListContainer")}
									>
										<Text
											style={{
												fontFamily: FONT_FAMILY_REGULAR,
												fontSize: rfFromPx(isTablet ? 22 : 16),
												// marginBottom: hpFromPx(isTablet ? 20 : 10),
												// paddingLeft: "1%",
												color: theme.colors.textPrimary,
											}}
											{...elementProps("Firmware_Card_Firmware Update Available")}
										>
											Firmware Update Available:
										</Text>
										<Text
											{...elementProps("FirmwareNote")}
											style={{
												color: theme.colors.textSecondary,
												lineHeight: 20,
												fontSize: 14,
												fontFamily: "Lato",
												marginVertical: hpFromPx(isTablet ? 20 : 10),
											}}
										>
											<Text style={{ color: theme.colors.primaryBrand }}>Note:</Text> Firmware update will
											be triggered only for devices with active connectivity. Devices without connectivity
											will not be updated.
										</Text>
										{devicesToUpdate?.map((device, idx) => (
											<View
												key={device?.deviceId || idx}
												style={{
													padding: 13,
													backgroundColor: theme.colors.secondary,
													borderRadius: BORDER_RADIUS.md,
													marginBottom: hpFromPx(8),
													borderWidth: 1,
													borderColor: theme.colors.background,
													width: "100%",
												}}
												{...elementProps(`Firmware_DeviceCard_${device?.deviceId || idx}`)}
											>
												<Text
													style={{
														fontFamily: FONT_FAMILY_REGULAR,
														color: theme.colors.textSecondary,
														fontSize: rfFromPx(isTablet ? 18 : 14),
													}}
													{...elementProps(`Firmware_DeviceName_${device?.deviceId || idx}`)}
												>
													Name: {device?.name}
												</Text>
												<Text
													style={{
														fontFamily: FONT_FAMILY_REGULAR,
														color: theme.colors.textSecondary,
														fontSize: rfFromPx(isTablet ? 18 : 14),
														paddingTop: hpFromPx(isTablet ? 10 : 5),
													}}
													{...elementProps(`Firmware_DeviceVersion_${device?.deviceId || idx}`)}
												>
													Current Firmware Version: {curr_firm_ver[idx]}
												</Text>
											</View>
										))}
									</View>
								) : (
									<View
										style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
										{...elementProps("Firmware_UpToDateView")}
									>
										<FirmwareUptoDateSVG />
										<Text
											style={{
												fontFamily: FONT_FAMILY_REGULAR,
												fontSize: rfFromPx(isTablet ? 18 : 14),
												textAlign: "center",
												color: theme.colors.textSecondary,
											}}
											{...elementProps("Firmware_UpToDateText")}
										>
											Your device is up to date.
										</Text>
										<Text
											style={{
												fontFamily: FONT_FAMILY_REGULAR,
												fontSize: rfFromPx(isTablet ? 18 : 14),
												textAlign: "center",
												color: theme.colors.textSecondary,
											}}
											{...elementProps("Firmware_UpToDateText")}
										>
											Check again later for new firmware improvements.
										</Text>
									</View>
								))}
						</ScrollView>
						<View
							style={[
								{
									position: "absolute",
									left: 0,
									right: 0,
									bottom: 0,
									backgroundColor: theme.colors.background,
									paddingBottom: 30,
								},
							]}
							{...elementProps("Firmware_BottomButtonsContainer")}
						>
							{devicesToUpdate.length > 0 && (
								<>
									<Text
										style={[
											styles.subtitle,
											{ marginBottom: 0, paddingVertical: "2%", paddingHorizontal: 16 },
										]}
										{...elementProps("Firmware_OrText")}
									>
										Note: The firmware update is scheduled to run automatically at 2:00 AM. You may also
										choose to start the update now.
									</Text>
									<ButtonComponent
										{...elementProps("Firmware_UpdateNow_Button")}
										buttonName={"Update Now"}
										onPress={() => scheduleFirmwareUpdate("Now")}
										loader={false}
									/>
								</>
							)}
						</View>
					</View>
				</NetworkErrorScreen>
			)}
		</SafeAreaView>
	);
};

export default FirmwareIndex;
