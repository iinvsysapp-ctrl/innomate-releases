import {
	FlatList,
	Image,
	Platform,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { elementProps } from "../../helper/elementid";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import RightArrowSVG from "../../AccountsManagement/HelpSupportSvg/RightArrowSvg";
import { handleProceed, pingInternet, updateRouterStatus } from "../utlis/helper";
import { AuthContext } from "../../Store/context";
import { useContext, useState, useEffect, useRef } from "react";
import { paringLocation_enable } from "../../Application_Configuration_Modules/Pairing_Communication_Module/helper/permission";
import { router_connection_details_new } from "../../Application_Configuration_Modules/Pairing_Communication_Module/Worker_module/Wifi_manager";
import DialogService from "../../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import Entypo from "react-native-vector-icons/Entypo";
import { FONT_FAMILY_REGULAR, height, PRIMARY_COLOR, SECONDARY } from "../../config/theme";
import { useSelector } from "react-redux";
import BackIcon_Component from "../../UserControl_Management/components/back_icon";
import EventEmitter from "../../InstantSocket/eventEmitterStore";
import { wifi_config_encode } from "../../Application_Configuration_Modules/commonFunctions/functionJson";
import LottieView from "lottie-react-native";
import { saveConsole } from "../../Application_Configuration_Modules/applicationLog/console";
import { hasEmoji } from "../../Application_Configuration_Modules/Utility_Layer/helperFunction";

const SelectedRouterList_Screen = ({ navigation, route }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

	const { selectedRouterList } = route.params;
	const { loginState } = useContext(AuthContext);
	const { userDetails } = loginState;

	const [connectedRouterDetails, setConnectedRouterDetails] = useState([
		{
			ssid: "",
			connected_ssid: "",
			bssid: "",
			password: "",
			confirm_password: "",
		},
	]);
	const [loader, setLoader] = useState(false);
	const immConFlgStatus = useRef(null);
	const updateTimeout = useRef(null);
	const noDeviceConnectStatus = useRef(null);
	const noDeviceConnectTimeout = useRef(null);

	/**
	 * Process statuses for a single router (router_ssid),
	 * but enrich status entries with device metadata from ANY router in selectedRouterList.
	 *
	 * Returns: { details: [ { router_ssid, success_count, failed_count, success_devices, failed_devices } ] }
	 */
	const processAndSendDeviceData = (selectedRouterList, device_status, router_ssid) => {
		// Build a quick lookup of serial_no -> { name, location_details } across ALL routers
		const devMap = new Map();
		if (Array.isArray(selectedRouterList)) {
			for (let ri = 0; ri < selectedRouterList.length; ri++) {
				const r = selectedRouterList[ri] || {};
				const devList = Array.isArray(r.dev_list) ? r.dev_list : [];
				for (let di = 0; di < devList.length; di++) {
					const d = devList[di] || {};
					if (d.serial_no) {
						// Only set if not already present (first occurrence wins)
						if (!devMap.has(d.serial_no)) {
							devMap.set(d.serial_no, { name: d?.name, location_details: d.location_details });
						}
					}
				}
			}
		}

		// Find the target router (by ssid), fallback to first router if not found
		const list = Array.isArray(selectedRouterList) ? selectedRouterList : [];
		let targetRouter = null;
		if (router_ssid) {
			const ssidTrim = String(router_ssid).trim();
			for (let i = 0; i < list.length; i++) {
				if (String(list[i]?.router_ssid ?? "").trim() === ssidTrim) {
					targetRouter = list[i];
					break;
				}
			}
		}
		if (!targetRouter) targetRouter = list.length > 0 ? list[0] : null;

		if (!targetRouter) {
			return {
				details: [
					{
						router_ssid: router_ssid ?? "",
						success_count: 0,
						failed_count: 0,
						success_devices: [],
						failed_devices: [],
					},
				],
			};
		}

		// Iterate device_status (source of truth for success/failure)
		const success_devices = [];
		const failed_devices = [];

		if (Array.isArray(device_status)) {
			for (let i = 0; i < device_status.length; i++) {
				const s = device_status[i] || {};
				const serial = s.serial_no;
				const isSuccess = s?.status === true;

				// Try to enrich the status entry using devMap built from ALL routers
				const meta = devMap.get(serial);
				const deviceInfo = meta
					? {
							serial_no: serial,
							name: meta?.name,
							location_details: meta.location_details,
							immediate: s.immediate ?? false,
					  }
					: { serial_no: serial }; // metadata not found

				if (isSuccess) {
					success_devices.push(deviceInfo);
				} else {
					failed_devices.push(deviceInfo);
				}
			}
		}

		return {
			details: [
				{
					router_ssid: targetRouter.router_ssid ?? router_ssid ?? "",
					success_count: success_devices.length,
					failed_count: failed_devices.length,
					success_devices,
					failed_devices,
				},
			],
		};
	};

	const routerChangeUpdateStatus = async (data) => {
		setLoader(false);
		saveConsole("routerChangeUpdateStatus", data);
		// routerChangeUpdateStatus {"device_status": [{"immediate": true, "serial_no": "SPL0123456789PAN", "status": true}]}
		if (updateTimeout.current) {
			clearTimeout(updateTimeout.current);
			updateTimeout.current = null;
		}
		// if (immConFlgStatus.current == true && data?.device_status != "no_device_connected") {
		// 	toastShow("Router updated success, Please change now");
		// }
		if (data?.device_status === "no_device_connected") {
			noDeviceConnectStatus.current = true;
			navigation.navigate("routerUpdateStatus", { status: "router_update_failed" });
			return;
		}

		if (!Array.isArray(data?.device_status) || data?.device_status?.length === 0) return;

		const connectedRouter = connectedRouterDetails[0];

		const serialList = data?.device_status?.reduce((acc, d) => {
			if (d?.status && d?.immediate) acc.push(d.serial_no);
			return acc;
		}, []);

		if (serialList?.length > 0) {
			const payload = {
				serial_list: serialList,
				router_mac: connectedRouter.bssid,
				router_ssid: connectedRouter.ssid,
			};

			await updateRouterStatus(payload);
		}
		const { details } = processAndSendDeviceData(
			selectedRouterList,
			data?.device_status,
			connectedRouter?.ssid,
		);
		saveConsole("processAndSendDeviceData details", JSON.stringify(details));
		navigation.navigate("routerUpdateStatus", {
			status: "router_both_immediate_later_update_status",
			data: details,
		});
	};

	useEffect(() => {
		EventEmitter.on("router_change_update_status", routerChangeUpdateStatus);
		return () => {
			DialogService.hide();
			EventEmitter.off("router_change_update_status", routerChangeUpdateStatus);
			setLoader(false);
			if (updateTimeout.current) {
				clearTimeout(updateTimeout.current);
				updateTimeout.current = null;
			}
			if (noDeviceConnectTimeout.current) {
				clearTimeout(noDeviceConnectTimeout.current);
				noDeviceConnectTimeout.current = null;
			}
		};
	}, []);

	const styles = StyleSheet.create({
		lastItem: {
			borderBottomLeftRadius: 10,
			borderBottomRightRadius: 10,
		},
		firstItem: {
			borderTopStartRadius: 10,
			borderTopEndRadius: 10,
		},
	});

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

	const router_ssid_edit = (ssid) => {
		let temp = connectedRouterDetails ? [...connectedRouterDetails] : [];
		temp[0].ssid = ssid;
		setConnectedRouterDetails(temp);
	};

	const router_password_edit = (password) => {
		let temp = connectedRouterDetails ? [...connectedRouterDetails] : [];
		temp[0].password = password;
		setConnectedRouterDetails(temp);
	};

	const getUser_ID = () => {
		// let user_id = shareScreenInfo?.isSharedScreen
		// 	? shareScreenInfo?.user_id
		// 	: userDetails?.user_id;
		let user_id = userDetails?.user_id;
		return user_id;
	};

	const routerUpdateTimeout = () => {
		setLoader(false);
		navigation.navigate("routerUpdateStatus", { status: "router_update_failed" });
	};

	const onEntering = async () => {
		// navigation.navigate("routerUpdateStatus", { status: "router_update_later_info" });

		try {
			let state = await pingInternet();
			if (!state) {
				toastShow("Something went wrong!");
				setLoader(false);
				return;
			}

			const hasEmojiInPassword = hasEmoji(connectedRouterDetails[0].password);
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

			if (noDeviceConnectStatus.current) {
				noDeviceConnectStatus.current = false;
			}
			if (noDeviceConnectTimeout.current) {
				clearTimeout(noDeviceConnectTimeout.current);
				noDeviceConnectTimeout.current = null;
			}
			if (updateTimeout.current) {
				clearTimeout(updateTimeout.current);
				updateTimeout.current = null;
			}
			let temp = connectedRouterDetails ? [...connectedRouterDetails] : [];
			saveConsole("connectedRouterDetails temp", temp, "", "");
			if (temp[0].ssid.trim() != "") {
				setLoader(true);
				DialogService.hide();
				const deviceInfoPromises = [];
				let allFlagsZero = true;

				for (let i = 0; i < selectedRouterList.length; i++) {
					const router = selectedRouterList[i];
					const devList = router.dev_list;
					const isMatchingRouter =
						router?.router_ssid?.toLowerCase() === temp[0].connected_ssid?.toLowerCase();
					const immConFlag = isMatchingRouter ? 0 : 1;
					if (immConFlag != 0) {
						allFlagsZero = false;
					}

					for (let j = 0; j < devList.length; j++) {
						const { frame } = await wifi_config_encode(
							temp[0].bssid,
							temp[0].ssid,
							temp[0].password,
							2,
							devList[j].app_id,
							immConFlag,
						);
						deviceInfoPromises.push({
							serial_no: devList[j].serial_no,
							frame: frame,
							immediate: immConFlag,
						});
					}
				}

				if (deviceInfoPromises.length > 0) {
					try {
						const userId = getUser_ID();

						const objectPreparation = {
							user_id: userId,
							device_info: deviceInfoPromises,
							req_id: Date.now(),
							router_mac: temp[0].bssid,
							router_ssid: temp[0].ssid,
						};

						await handleProceed(objectPreparation);
						immConFlgStatus.current = allFlagsZero;

						// noDeviceConnectTimeout.current = setTimeout(() => {
						// 	if (!noDeviceConnectStatus.current && immConFlgStatus.current == true) {
						// 		setLoader(false);
						// 		clearTimeout(updateTimeout.current);
						// 		navigation.navigate("routerUpdateStatus", { status: "router_update_later_info" });
						// 		updateTimeout.current = null;
						// 		return;
						// 	}
						// }, 5000);

						updateTimeout.current = setTimeout(() => {
							routerUpdateTimeout();
						}, 45000);
					} catch (error) {
						saveConsole("Error processing devices:", error);
						toastShow("Error updating router configuration");
					}
				} else {
					toastShow("No devices found");
				}
			} else {
				toastShow("ssid field cannot be empty");
			}
		} catch (err) {
			saveConsole("Error while initiating modify router process", err);
		}
	};

	const handleProceedInnerFunction = () => {
		try {
			paringLocation_enable()
				.then((response) => {
					if (response) {
						router_connection_details_new()
							.then(async (state) => {
								if (state?.details?.ssid) {
									let temp = connectedRouterDetails ? [...connectedRouterDetails] : [];
									temp[0].ssid = state.details.ssid;
									temp[0].connected_ssid = state.details.ssid;
									temp[0].bssid = state.details.bssid;
									temp[0].password = "";
									temp[0].confirm_password = "";
									const hasEmojiInSSID =
										hasEmoji(state.details?.bssid) || hasEmoji(state.details?.ssid);
									if (!hasEmojiInSSID) {
										DialogService.show({
											model: 1,
											title: Globalstrings.toProvideInternet,
											desc: "",
											input1Plac: "Enter ssid",
											input1Func: (ssid) => router_ssid_edit(ssid),
											input1Value: connectedRouterDetails[0].ssid,
											input2Plac: "Enter Password",
											input2Func: (password) => router_password_edit(password),
											input2Value: connectedRouterDetails[0].password,
											image: renderImage(),
											extraTag: true,
											isClose: false,
											but1Text: "Cancel",
											but2Text: "Enter",
											checkBoxText: "Show Password",
											icon: renderIcon(),
											iconText:
												"The innomate device only supports 2.4GHz routers. Ensure to connect to a 2.4GHz router",
											icon1: renderIcon(),
											iconText1:
												"Make sure your mobile is connected to the router, which should be powered on during the setup. This router has been sent to your device",
											but1Func: () => {},
											but2Func: onEntering,
										});
										setConnectedRouterDetails(temp);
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
							.catch((err) => {
								toastShow("Make sure your mobile is connected to the router");
								saveConsole("Error in router_connection_details_new:", err);
							});
					} else {
						saveConsole("Location_enable error", response);
					}
				})
				.catch((error) => {
					console.log("Error in paringLocation_enable:", error);
				});
		} catch (err) {
			console.log("Error in handleProceedInnerFunction:", err);
		}
	};

	const handleNavigate = (data) => {
		navigation.navigate("deviceByRouter", {
			routerDetails: data,
			deviceDetails: data?.dev_list,
			screen: "selectedRouter",
		});
	};
	const renderRoomItem = ({ item, index }) => {
		return (
			<TouchableOpacity
				onPress={() => handleNavigate(item)}
				style={[
					index === 0 && styles.firstItem,
					index === selectedRouterList.length - 1 && styles.lastItem,
					{
						flexDirection: "row",
						alignItems: "center",
						paddingVertical: hpFromPx(isTablet ? 20 : 14),
						paddingHorizontal: wpFromPx(isTablet ? 30 : 23),
						backgroundColor: app_theme.profileBoxColor,
						justifyContent: "space-between",
						gap: wpFromPx(isTablet ? 28 : 17),
						marginBottom: 2,
					},
				]}
			>
				<View>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: app_theme.text,
							fontSize: rfFromPx(isTablet ? 20 : 16),
							paddingBottom: hpFromPx(isTablet ? 8 : 4),
						}}
					>
						{item.router_ssid}
					</Text>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: "#797979",
							fontSize: rfFromPx(isTablet ? 18 : 14),
						}}
					>
						{item?.dev_list?.length}
						{" Devices"}
					</Text>
				</View>

				<View>
					<RightArrowSVG />
				</View>
			</TouchableOpacity>
		);
	};

	return (
		<SafeAreaView
			style={{
				flex: 1,
				backgroundColor: app_theme.background,
			}}
		>
			<BackIcon_Component
				title={"Router Configuration"}
				navigation={navigation}
				{...elementProps("SelectedRouterScreen_BackIcon")}
			/>

			{loader && (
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
							source={require("../../Application_Configuration_Modules/commonAssets/lottie/sync1.json")}
							autoPlay
							resizeMode="contain"
						/>
					</View>
				</>
			)}

			<View style={{ paddingHorizontal: wpFromPx(22) }}>
				<Text
					style={{
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 20 : 16),
						color: "#797979",
						marginBottom: hpFromPx(20),
					}}
				>
					Selected Router List
				</Text>

				<FlatList
					{...elementProps("Selected_Router_List")}
					data={selectedRouterList}
					renderItem={renderRoomItem}
					keyExtractor={(_, idx) => idx.toString()}
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{
						paddingBottom: hpFromPx(250),
					}}
				/>
			</View>
			<View
				style={{
					flexDirection: "row",
					alignItems: "center",
					bottom: 50,
					position: "absolute",
					flex: 1,
					justifyContent: "space-around",
					width: "100%",
					zIndex: 999,
				}}
			>
				<TouchableOpacity
					style={{
						backgroundColor: PRIMARY_COLOR,
						width: wpFromPx(isTablet ? 150 : 137),
						height: hpFromPx(isTablet ? 55 : 50),
						borderRadius: 10,
						justifyContent: "center",
						alignItems: "center",
					}}
					onPress={handleProceedInnerFunction}
				>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: "#FFF",
							fontSize: rfFromPx(isTablet ? 20 : 16),
						}}
					>
						Proceed
					</Text>
				</TouchableOpacity>
			</View>
		</SafeAreaView>
	);
};

export default SelectedRouterList_Screen;
