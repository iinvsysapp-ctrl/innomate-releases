import {
	StyleSheet,
	View,
	Text,
	ActivityIndicator,
	TouchableOpacity,
	AppState,
} from "react-native";
import React from "react";
import { useState, useEffect, useRef } from "react";
import {
	CONSOLE_MODE,
	FirmwareUpdated,
	FirmwareUpdateInprogress,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../commonConfiguration/commonConstants";
import Globalstrings from "../Localisation/Localisation";
import { BLE } from "../Pairing_Communication_Module/config/communicationConfig";
import ConnectionHandler from "../Pairing_Communication_Module/Communication_Module/establish_Communication";
import EventEmitter from "react-native-eventemitter";
import {
	decode,
	getCurrSegmentNumber,
	getTotSegmentNumber,
	latest_OTAinProgressStatus,
	showSwfUpdateAlert,
} from "./binFileDownload";
import { toastShow } from "../screenComponents/All_toast";
import { saveConsole, setAllDevicesList, setLoginState, elementProps } from "@packages/shared";
import { useTheme } from "@packages/shared/theme";

import { PRODUCT_TYPE } from "../../constants";
import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
import { AuthContext } from "../../Store/context";
import { deviceVersionCheck, fetchBinFile } from "../api/auth/http_api";
import { read_binData, store_binData } from "./cacheStorage";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { FONT_FAMILY_BOLD } from "../../config/theme";

var otaLog = "OTA Devices.js";

// ── Themed horizontal progress bar ────────────────────────────────────────────
const ThemedProgressBar = ({ currentValue, theme }) => {
	const pct = Math.min(Math.max(currentValue || 0, 0), 100);
	return (
		<View style={{ width: "100%", marginTop: 14 }}>
			<View
				style={{
					height: 6,
					borderRadius: 6,
					backgroundColor: theme.colors.border,
					overflow: "hidden",
				}}
			>
				<View
					style={{
						height: 6,
						borderRadius: 6,
						width: pct + "%",
						backgroundColor: theme.colors.primaryBrand,
					}}
				/>
			</View>
		</View>
	);
};

const OTA_Screen = ({ deviceIndex, overrideAdmin = false }) => {
	const { loginState, deviceStateUpdate, userDetailUpdate } = React.useContext(AuthContext);
	const { theme } = useTheme();

	const { _id } =
		loginState.userToken == ""
			? loginState.guestDetails
				? loginState.guestDetails
				: {}
			: loginState.userDetails
			? loginState.userDetails
			: {};
	const { associative_devices, userDetails } = loginState;

	const isAdmin = associative_devices[deviceIndex]?.is_admin || overrideAdmin;
	const deviceName = associative_devices[deviceIndex]?.name || "";

	const [isOTA_downloading, setOTA_downloading] = useState(false);
	const [OTACheckNoInternet, setOTACheckInternet] = useState(false);
	const [currentSegmentNum, setCurrentSegmentNum] = useState(
		getCurrSegmentNumber() ? getCurrSegmentNumber() : 0,
	);
	const [totalSegmentNum, setTotalSegmentNum] = useState(
		getTotSegmentNumber() ? getTotSegmentNumber() : 381,
	);
	const [ServerState, setServerState] = useState(false);
	const [device_version_update_flag, setDeviceVersionUpdateFlag] = useState(false);
	const [connectionType, setConnectionType] = useState(
		ConnectionHandler.connectionStatus.get(associative_devices[deviceIndex]?.serial_no),
	);
	const [OTA_Inprogress_Flag, setOTA_Inprogress_Flag] = useState(latest_OTAinProgressStatus());
	const [allDevices, setAllDevices] = useState(associative_devices);
	const [latest_build_num_state, set_latest_build_num_state] = useState("");
	const [isBinFileAvailable, setisBinFileAvailable] = useState(null);

	var data = { user_id: _id };

	const currentSegmentNumUpdate = (val) => setCurrentSegmentNum(val);
	const totalSegmentNumUpdate = (val) => setTotalSegmentNum(val);
	const updateOTAProgressState = (val) => setOTA_Inprogress_Flag(val);

	const updateBinFunc = async () => {
		setCurrentSegmentNum(0);
		setTotalSegmentNum(381);
		if (connectionType == BLE) {
			if (OTA_Inprogress_Flag == true) {
				toastShow(
					`Firmware update already in progress with ${associative_devices[deviceIndex]?.name}`,
				);
			} else {
				setLoginState(loginState);
				saveConsole("set device count 7", associative_devices.length, associative_devices);
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "148",
					` set device count 7  ${(associative_devices.length, associative_devices)}`,
				);
				if (associative_devices.length) {
					let All_Devices = associative_devices;
					setAllDevices((nextState) => {
						All_Devices = [...nextState];
						return nextState;
					});
					setAllDevicesList(All_Devices, "ota1");
				}
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "149",
					` updateBinFunc associative device ==>  ${associative_devices[deviceIndex]}`,
				);
				showSwfUpdateAlert(
					1,
					associative_devices[deviceIndex]?.serial_no,
					deviceIndex,
					associative_devices[deviceIndex]?.name,
					latest_build_num_state,
				);
			}
		} else {
			toastShow(Globalstrings.UpdateFirmwareLocally);
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "150",
				` Please connect your device through Bluetooth and try again  ${associative_devices}`,
			);
		}
	};

	const downloadBinFunction = async () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "141",
			` downloadBinFunction ==> ${associative_devices[deviceIndex]}`,
		);
		setOTA_downloading(true);
		toastShow(Globalstrings.DownloadingDeviceFirmware);
		let url =
			"_" + associative_devices[deviceIndex]?.hw_vrs + "_" + latest_build_num_state + ".bin";
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "142",
			` downloadBinFunction URL ==>  ${url}`,
		);
		fetchBinFile(url)
			.then(async (resp) => {
				let decodedBinData = await decode(resp);
				if (decodedBinData[0] == 233) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "143",
						` downloadBinFunction bin file downloaded Length ==>  ${decodedBinData.length}`,
					);
					toastShow(Globalstrings.SoftwareDownloadedSuccessfully);
					saveConsole(otaLog + ":4 bin file downloaded", "", "", "");
					store_binData(decodedBinData, latest_build_num_state)
						.then(async (res) => {
							userDetailUpdate(userDetails, {
								latest_Bin_File_Length: decodedBinData.length,
								latest_build_num: latest_build_num_state,
								curCacheBuildNum: latest_build_num_state,
							});
							setOTA_downloading(false);
							checkBinAvailableInCache(latest_build_num_state);
						})
						.catch((err) => {
							setOTA_downloading(false);
							saveConsole(
								LOG_TYPE[2],
								CONSOLE_MODE[6],
								MODULE_NUMBER[3] + "144",
								`  downloadBinFunction retriveBinData  ${err}`,
							);
						});
				} else {
					setOTA_downloading(false);
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "145",
						` downloadBinFunction Invalid magic bit found in downloaded bin  ${decodedBinData[0]}`,
					);
					toastShow(Globalstrings.DeviceFirmwareDownloadFailed);
				}
			},
			(err) => {
				setOTA_downloading(false);
				toastShow(Globalstrings.DeviceFirmwareDownloadFailed);
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "146",
					` downloadBinFunction err in bin file downloaded  ${err}`,
				);
			},
		)
		.catch((e) => {
			setOTA_downloading(false);
			toastShow(Globalstrings.DeviceFirmwareDownloadFailed);
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "147",
				` downloadBinFunction e in bin file downloaded  ${e}`,
			);
		});
	};

	const appStateFun = async () => {
		var LatestBuildNumber = await getAsyncStorage("LatestBuildNumber");
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "125",
			` appStateFun requireLatestDeviceVersion latest Device Version ==> ${LatestBuildNumber}`,
		);
		set_latest_build_num_state(LatestBuildNumber);
		checkBinAvailableInCache(LatestBuildNumber);
	};

	const checkBinAvailableInCache = (LatestBuildNumber) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "126",
			` checkBinAvailableInCache called: ${LatestBuildNumber}`,
		);
		if (LatestBuildNumber) {
			read_binData(LatestBuildNumber)
				.then((res) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "127",
						` file available state 2 ==> ${JSON.stringify(res)}`,
					);
					setisBinFileAvailable(res);
					return true;
				})
				.catch((e) => {
					setisBinFileAvailable(false);
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "128",
						` read_binData error ==> ${e}`,
					);
					return false;
				});
		} else {
			read_binData(latest_build_num_state)
				.then((res) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "129",
						` file available state 3 ==> ${JSON.stringify(res)}`,
					);
					setisBinFileAvailable(res);
					return true;
				})
				.catch((e) => {
					setisBinFileAvailable(false);
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "130",
						` file available state 4 ==> ${JSON.stringify(e)}`,
					);
					return false;
				});
		}
	};

	useEffect(() => {
		if (
			associative_devices[deviceIndex]?.update_Status === "Inprogress" &&
			!latest_OTAinProgressStatus()
		) {
			deviceStateUpdate(
				associative_devices,
				{ update_Status: "NotUpdated" },
				associative_devices[deviceIndex]?.serial_no,
			);
		}

		const requireLatestDeviceVersion = async () => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "131",
				` useEffect requireLatestDeviceVersion func called `,
			);
			try {
				var LatestBuildNumber = await getAsyncStorage("LatestBuildNumber");
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "132",
					` useEffect requireLatestDeviceVersion latest Device Version ==> ${LatestBuildNumber}`,
				);
				set_latest_build_num_state(LatestBuildNumber);
				checkBinAvailableInCache(LatestBuildNumber);
			} catch (e) {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "133",
					` useEffect requireLatestDeviceVersion err requiring LatestBuildNumber ${e}`,
				);
			}
		};

		requireLatestDeviceVersion();

		var versionCheckData = {
			product_type: PRODUCT_TYPE,
			build_number: associative_devices[deviceIndex]?.build_number,
			hardware_vers: associative_devices[deviceIndex]?.hw_vrs,
		};

		deviceVersionCheck(versionCheckData, MODULE_NUMBER[3] + "132")
			.then(async (response) => {
				if (response) {
					setOTACheckInternet(true);
					if (response.vers_sts == 1) {
						if (associative_devices[deviceIndex]?.update_Status != "Inprogress") {
							await deviceStateUpdate(
								associative_devices,
								{ update_Status: "NotUpdated" },
								associative_devices[deviceIndex]?.serial_no,
							);
						}
						set_latest_build_num_state(response?.currentBinVers?.build_number);
						checkBinAvailableInCache(response?.currentBinVers?.build_number);
						await setAsyncStorage(
							["LatestBuildNumber"],
							[response?.currentBinVers?.build_number],
							"deviceVersionCheck ",
						);
					} else if (response.vers_sts == 0) {
						setServerState(true);
					} else {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "139",
							` useEffect deviceVersionCheck response negative  ${
								(response?.software_upt_version, response.vers_sts)
							}`,
						);
					}
				} else {
					setOTACheckInternet(false);
				}
			})
			.catch(async (e) => {
				setOTACheckInternet(false);
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "140",
					` useEffect deviceVersionCheck API Error ${e}`,
				);
			});

		EventEmitter.on("otaCurrentSegment", currentSegmentNumUpdate);
		EventEmitter.on("otaTotalSegment", totalSegmentNumUpdate);
		EventEmitter.on("otaProgressState", updateOTAProgressState);

		const handleOtaState = (index, state) => {
			if (index === deviceIndex) {
				if (state === "Inprogress") {
					deviceStateUpdate(
						associative_devices,
						{ update_Status: "Inprogress" },
						associative_devices[deviceIndex]?.serial_no,
					);
				} else if (state === "NotUpdated") {
					deviceStateUpdate(
						associative_devices,
						{ update_Status: "NotUpdated" },
						associative_devices[deviceIndex]?.serial_no,
					);
				}
			}
		};

		EventEmitter.on("otaState", handleOtaState);
		const appStates = AppState.addEventListener("change", appStateFun);

		return () => {
			EventEmitter.off("otaCurrentSegment", currentSegmentNumUpdate);
			EventEmitter.off("otaTotalSegment", totalSegmentNumUpdate);
			EventEmitter.off("otaProgressState", updateOTAProgressState);
			EventEmitter.off("otaState", handleOtaState);
			appStates.remove();
		};
	}, []);

	// ── Styles ────────────────────────────────────────────────────────────────
	const s = StyleSheet.create({
		// Outer ring + inner white circle icon area
		iconArea: {
			alignItems: "center",
			marginTop: 32,
			marginBottom: 28,
		},
		outerRing: {
			width: 160,
			height: 160,
			borderRadius: 80,
			backgroundColor: theme.colors.card2,
			alignItems: "center",
			justifyContent: "center",
		},
		innerCircle: {
			width: 110,
			height: 110,
			borderRadius: 55,
			backgroundColor: theme.colors.card1,
			alignItems: "center",
			justifyContent: "center",
		},
		// Status text area
		statusLabel: {
			fontSize: 16,
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center",
			marginHorizontal: 24,
		},
		statusSub: {
			fontSize: 14,
			color: theme.colors.textSecondary,
			textAlign: "center",
			marginTop: 6,
			lineHeight: 20,
			marginHorizontal: 24,
		},
		// Primary pill button
		pillBtn: {
			marginHorizontal: 24,
			marginTop: 28,
			paddingVertical: 16,
			borderRadius: 30,
			backgroundColor: theme.colors.primaryBrand,
			alignItems: "center",
			justifyContent: "center",
		},
		pillBtnText: {
			fontSize: 15,
			fontFamily: FONT_FAMILY_BOLD,
			color: "#FFFFFF",
		},
		// Up to date card
		upToDateCard: {
			marginHorizontal: 24,
			marginTop: 16,
			padding: 16,
			borderRadius: 14,
			backgroundColor: theme.colors.greenLight,
			alignItems: "center",
			flexDirection: "row",
			gap: 10,
		},
		upToDateText: {
			flex: 1,
			fontSize: 14,
			color: theme.colors.green,
			fontFamily: FONT_FAMILY_BOLD,
			lineHeight: 18,
		},
		// Checking loader
		checkingRow: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 10,
			marginTop: 12,
		},
		checkingText: {
			fontSize: 14,
			color: theme.colors.textSecondary,
		},
		// Progress section
		progressWrap: {
			marginHorizontal: 24,
			marginTop: 8,
		},
		progressTitle: {
			fontSize: 16,
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
		},
		progressSub: {
			fontSize: 13,
			color: theme.colors.textSecondary,
			marginTop: 6,
		},
	});

	// ── Determine current state ────────────────────────────────────────────────
	const progressPct =
		totalSegmentNum > 0 ? Math.floor((currentSegmentNum / totalSegmentNum) * 100) : 0;
	const isInProgress =
		associative_devices[deviceIndex]?.update_Status == FirmwareUpdateInprogress;
	const isUpToDate =
		(ServerState && OTACheckNoInternet) ||
		(!ServerState && OTACheckNoInternet &&
			associative_devices[deviceIndex]?.update_Status == FirmwareUpdated) ||
		(!ServerState && device_version_update_flag && OTACheckNoInternet);
	const isAlreadyRunning = OTA_Inprogress_Flag == true && !isInProgress;
	const isBinReady =
		!isOTA_downloading && !ServerState && isAdmin &&
		associative_devices[deviceIndex]?.update_Status == "NotUpdated" &&
		isBinFileAvailable;
	const needsDownload =
		!isOTA_downloading && !ServerState && OTACheckNoInternet && isAdmin && !isBinFileAvailable;
	const isChecking = isBinFileAvailable === null;

	// ── Icon to show in the center circle ─────────────────────────────────────
	const renderCenterIcon = () => {
		if (isInProgress || isOTA_downloading) {
			return (
				<MaterialCommunityIcons
					name="cloud-download-outline"
					size={48}
					color={theme.colors.primaryBrand}
				/>
			);
		}
		if (isUpToDate) {
			return (
				<MaterialCommunityIcons
					name="check-circle-outline"
					size={48}
					color={theme.colors.green}
				/>
			);
		}
		return (
			<MaterialCommunityIcons
				name="tray-arrow-down"
				size={48}
				color={theme.colors.primaryBrand}
			/>
		);
	};

	return (
		<View>
			{/* ── Center icon area ─────────────────────────────────────────────── */}
			<View style={s.iconArea}>
				<View style={s.outerRing}>
					<View style={s.innerCircle}>{renderCenterIcon()}</View>
				</View>
			</View>

			{/* ── Up to date ───────────────────────────────────────────────────── */}
			{isUpToDate && (
				<View style={s.upToDateCard}>
					<MaterialCommunityIcons name="check-circle" size={20} color={theme.colors.green} />
					<Text style={s.upToDateText}>{Globalstrings.FirmwareVersionUpToDateFor}</Text>
				</View>
			)}

			{/* ── Already in progress on another device ────────────────────────── */}
			{!isUpToDate && isAlreadyRunning && (
				<>
					<Text style={s.statusLabel}>
						{Globalstrings.FirmwareUpdateIsAlreadyInProgressForAnotherDevice}
					</Text>
				</>
			)}

			{/* ── OTA currently in progress ─────────────────────────────────────── */}
			{isInProgress && (
				<>
					{progressPct >= 100 ? (
						<View style={s.upToDateCard}>
							<MaterialCommunityIcons
								name="check-circle"
								size={20}
								color={theme.colors.green}
							/>
							<Text style={s.upToDateText}>
								{Globalstrings.FirmwareVersionUpToDateFor}
							</Text>
						</View>
					) : (
						currentSegmentNum > 0 && (
							<View style={s.progressWrap}>
								<Text style={s.progressTitle}>
									{Globalstrings.formatString(
										Globalstrings.FirmwareUpdateInProgressFor,
										deviceName,
									)}
								</Text>
								<ThemedProgressBar currentValue={progressPct} theme={theme} />
								<Text style={s.progressSub}>
									{Globalstrings.formatString(
										Globalstrings.YourUpdateIsComplete,
										progressPct,
									)}
								</Text>
							</View>
						)
					)}
				</>
			)}

			{/* ── Checking state (null = loading) ───────────────────────────────── */}
			{!isUpToDate && !isInProgress && !isAlreadyRunning && isChecking && (
				<View style={s.checkingRow}>
					<ActivityIndicator size="small" color={theme.colors.primaryBrand} />
					<Text style={s.checkingText}>Checking for firmware update...</Text>
				</View>
			)}

			{/* ── Bin already downloaded → show "Firmware Update" button ──────── */}
			{!isUpToDate && !isInProgress && !isAlreadyRunning && !isChecking && isBinReady && (
				<>
					<Text style={s.statusLabel}>
						{Globalstrings.formatString(
							Globalstrings.FirmwareUpdateRequiredFor,
							deviceName,
						)}
					</Text>
					<TouchableOpacity
						{...elementProps("OTAScreen_Button1")}
						style={s.pillBtn}
						activeOpacity={0.8}
						onPress={updateBinFunc}
					>
						<Text style={s.pillBtnText}>{Globalstrings.firmwareUpdate}</Text>
					</TouchableOpacity>
				</>
			)}

			{/* ── Need to download bin ──────────────────────────────────────────── */}
			{!isUpToDate && !isInProgress && !isAlreadyRunning && !isChecking && needsDownload && (
				<>
					<Text style={s.statusLabel}>
						{Globalstrings.formatString(
							Globalstrings.FirmwareUpdateRequiredFor,
							deviceName,
						)}
					</Text>
					<TouchableOpacity
						{...elementProps("OTAScreen_Button2")}
						style={s.pillBtn}
						activeOpacity={0.8}
						onPress={downloadBinFunction}
					>
						<Text style={s.pillBtnText}>{"Download Firmware"}</Text>
					</TouchableOpacity>
				</>
			)}

			{/* ── Downloading in progress ───────────────────────────────────────── */}
			{isOTA_downloading && (
				<>
					<View style={s.checkingRow}>
						<ActivityIndicator size="small" color={theme.colors.primaryBrand} />
						<Text style={s.checkingText}>{Globalstrings.FirmwareDownloading}</Text>
					</View>
					<Text style={[s.statusSub, { marginTop: 4 }]}>
						{Globalstrings.DownloadInProgress}
					</Text>
				</>
			)}
		</View>
	);
};

export default OTA_Screen;
