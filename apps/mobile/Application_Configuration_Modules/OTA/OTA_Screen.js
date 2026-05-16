import {
	StyleSheet,
	View,
	Text,
	ActivityIndicator,
	TouchableOpacity,
	AppState,
} from "react-native";
import React from "react";
import { useState, useEffect } from "react";
import {
	CONSOLE_MODE,
	FirmwareUpdated,
	FirmwareUpdateInprogress,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../commonConfiguration/commonConstants";
import { PRIMARY } from "../../config/theme";
import Globalstrings from "../Localisation/Localisation";
import ProgressBar from "./progressBar";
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

import { PRODUCT_TYPE } from "../../constants";
import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
import { AuthContext } from "../../Store/context";
import { deviceVersionCheck, fetchBinFile } from "../api/auth/http_api";
import { read_binData, store_binData } from "./cacheStorage";

var otaLog = "OTA Devices.js";
const OTA_Screen = ({ deviceIndex }) => {
	const { loginState, deviceStateUpdate, userDetailUpdate } = React.useContext(AuthContext);
	const { _id } =
		loginState.userToken == ""
			? loginState.guestDetails
				? loginState.guestDetails
				: {}
			: loginState.userDetails
			? loginState.userDetails
			: {};
	const { associative_devices, userDetails } = loginState;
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
	// const [isLoading, setIsLoading] = useState(true);
	const [allDevices, setAllDevices] = useState(associative_devices);
	const [latest_build_num_state, set_latest_build_num_state] = useState("");
	const [isBinFileAvailable, setisBinFileAvailable] = useState(null);
	var data = {
		user_id: _id,
	};

	const currentSegmentNumUpdate = (val) => {
		setCurrentSegmentNum(val);
	};
	const totalSegmentNumUpdate = (val) => {
		setTotalSegmentNum(val);
	};

	const updateOTAProgressState = (val) => {
		setOTA_Inprogress_Flag(val);
	};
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
		// let url = "_" + latest_build_num_state + ".bin";
		let url =
			"_" + associative_devices[deviceIndex]?.hw_vrs + "_" + latest_build_num_state + ".bin";
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "142",
			` downloadBinFunction URL ==>  ${url}`,
		);
		fetchBinFile(url)
			.then(
				async (resp) => {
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
						// else condition for invalid magic bit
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
		//  var appVersion = requireAppVersion();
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
		// setIsLoading(false);
		requireLatestDeviceVersion();
		var versionCheckData = {
			product_type: PRODUCT_TYPE,
			build_number: associative_devices[deviceIndex]?.build_number,
			hardware_vers: associative_devices[deviceIndex]?.hw_vrs,
		};
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "134",
			` useEffect deviceVersionCheck API data ==> ${versionCheckData}`,
		);
		deviceVersionCheck(versionCheckData, MODULE_NUMBER[3] + "132")
			.then(async (response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "135",
					` useEffect deviceVersionCheck API resp =======> ${response}`,
				);
				if (response) {
					setOTACheckInternet(true);
					if (response.vers_sts == 1) {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "136",
							` useEffect deviceVersionCheck associative_devices.length ==> ${associative_devices.length}`,
						);
						if (associative_devices[deviceIndex]?.update_Status != "Inprogress") {
							await deviceStateUpdate(
								associative_devices,
								{
									update_Status: "NotUpdated",
								},
								associative_devices[deviceIndex]?.serial_no,
							);
						}
						var LatestBuildNumber = await getAsyncStorage("LatestBuildNumber");
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "137",
							` useEffect deviceVersionCheck latest Device Version local ==> ${LatestBuildNumber}`,
						);
						set_latest_build_num_state(response?.currentBinVers?.build_number);
						checkBinAvailableInCache(response?.currentBinVers?.build_number);
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "138",
							` useEffect deviceVersionCheck latest bin version from server ==>  ${data}`,
						);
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
		const appStates = AppState.addEventListener("change", appStateFun);
		return () => {
			EventEmitter.off("otaCurrentSegment", currentSegmentNumUpdate);
			EventEmitter.off("otaTotalSegment", totalSegmentNumUpdate);
			EventEmitter.on("otaProgressState", updateOTAProgressState);
			appStates.remove();
		};
	}, []);
	return (
		<View>
			{ServerState && OTACheckNoInternet && (
				<View style={[styles.profile]}>
					<Text style={styles.profileText1}>{Globalstrings.FirmwareVersionUpToDateFor}</Text>
				</View>
			)}

			{(!ServerState &&
				OTACheckNoInternet &&
				associative_devices[deviceIndex]?.update_Status == FirmwareUpdated) ||
			(!ServerState && device_version_update_flag && OTACheckNoInternet) ? (
				<View style={styles.profile}>
					<Text style={styles.profileText1}>{Globalstrings.FirmwareVersionUpToDateFor}</Text>
				</View>
			) : (
				<>
					{associative_devices[deviceIndex]?.update_Status == FirmwareUpdateInprogress ? (
						<>
							{(currentSegmentNum / totalSegmentNum) * 100 == 100 ? (
								<View style={styles.profile}>
									<Text style={styles.profileText1}>{Globalstrings.FirmwareVersionUpToDateFor}</Text>
									<View style={styles.progressbar}></View>
								</View>
							) : (
								<>
									{currentSegmentNum > 0 && (
										<View style={styles.profile}>
											<Text style={styles.profileText1}>
												{Globalstrings.formatString(
													Globalstrings.FirmwareUpdateInProgressFor,
													associative_devices[deviceIndex]?.name,
												)}
											</Text>
											<View style={styles.progressbar}>
												<ProgressBar
													currentValue={Math.floor((currentSegmentNum / totalSegmentNum) * 100)}
													height={10}
													color={PRIMARY}
												/>
												<Text style={styles.softwareUpdateProgressViewText}>
													{Globalstrings.formatString(
														Globalstrings.YourUpdateIsComplete,
														Math.floor((currentSegmentNum / totalSegmentNum) * 100),
													)}
												</Text>
											</View>
										</View>
									)}
								</>
							)}
						</>
					) : (
						<>
							{OTA_Inprogress_Flag == true ? (
								<View style={styles.profile}>
									<Text style={styles.profileText1}>
										{Globalstrings.FirmwareUpdateIsAlreadyInProgressForAnotherDevice}
									</Text>
								</View>
							) : (
								<>
									{isBinFileAvailable == null ? (
										<>
											<View style={styles.profile}>
												<View
													style={{
														flexDirection: "row",
														justifyContent: "center",
														paddingHorizontal: "3%",
														// height: 30,
														alignItems: "center",
													}}
												>
													<Text
														style={{
															textAlign: "center",
															color: "#fff",
															flexWrap: "wrap",
															borderRadius: 20,
															fontSize: 17,
														}}
													>
														Checking for firmware update...
													</Text>
													<View style={{ paddingLeft: "2%" }}>
														<ActivityIndicator size="small" color="#2ebfbf" />
													</View>
												</View>
											</View>
										</>
									) : (
										<>
											{!isOTA_downloading &&
												!ServerState &&
												associative_devices[deviceIndex].is_admin &&
												associative_devices[deviceIndex].update_Status == "NotUpdated" &&
												latest_build_num_state == userDetails?.curCacheBuildNum &&
												isBinFileAvailable && (
													<View style={styles.profile}>
														<Text style={styles.profileText1}>
															{Globalstrings.formatString(
																Globalstrings.FirmwareUpdateRequiredFor,
																associative_devices[deviceIndex]?.name,
															)}
														</Text>
														<View style={styles.progressbar}>
															<TouchableOpacity
																{...elementProps("OTAScreen_Button1")}
																style={styles.DownloadBinButton}
																activeOpacity={0.1}
																onPress={() => {
																	updateBinFunc();
																}}
															>
																<Text style={styles.softwareUpdateButtonText}>
																	{Globalstrings.firmwareUpdate}
																</Text>
															</TouchableOpacity>
														</View>
													</View>
												)}
											{!isOTA_downloading &&
												!ServerState &&
												OTACheckNoInternet &&
												associative_devices[deviceIndex].is_admin &&
												!isBinFileAvailable && (
													<View style={styles.profile}>
														<Text style={styles.profileText1}>
															{Globalstrings.formatString(
																Globalstrings.FirmwareUpdateRequiredFor,
																associative_devices[deviceIndex]?.name,
															)}
														</Text>
														<View
															{...elementProps("sZep_info_downld_firmware_cont1")}
															style={styles.progressbar}
														>
															<TouchableOpacity
																{...elementProps("OTAScreen_Button2")}
																style={styles.DownloadBinButton}
																activeOpacity={0.1}
																onPress={() => {
																	downloadBinFunction();
																}}
															>
																<Text
																	{...elementProps("sZep_info_downld_firmware_txt1")}
																	style={styles.softwareUpdateButtonText}
																>
																	{"Download Firmware"}
																</Text>
															</TouchableOpacity>
														</View>
													</View>
												)}

											{isOTA_downloading && (
												<View style={styles.profile}>
													<Text style={styles.profileText1}>{Globalstrings.FirmwareDownloading}</Text>
													<View style={styles.progressbar}>
														<Text style={styles.softwareUpdateViewText}>
															{Globalstrings.DownloadInProgress}
														</Text>
													</View>
												</View>
											)}
										</>
									)}
								</>
							)}
						</>
					)}
				</>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	profile: {
		flex: 1,
		flexDirection: "column",
		justifyContent: "flex-start",
		marginHorizontal: "5%",
		marginTop: "5%",
		padding: "5%",
		paddingHorizontal: "5%",
		borderRadius: 25,
		backgroundColor: "#202020",
	},
	profileText1: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 17,
		color: "white",
	},
	SecondaryButton: {
		height: 50,
		color: PRIMARY,
		marginHorizontal: 20,
		borderRadius: 35,
		borderColor: PRIMARY,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 40,
		marginVertical: 20,
		paddingVertical: 10,
	},
	DownloadBinButton: {
		// width: "80%",
		backgroundColor: PRIMARY,
		marginTop: "5%",
		paddingVertical: "5%",
		borderRadius: 25,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
	},
	progressbar: {
		padding: 15,
		// width: width,
		// height:3,
		right: 13,
		marginBottom: 10,
		borderRadius: 25,
	},
	softwareUpdateButtonText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		color: "#fff",
	},
	softwareUpdateViewText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 13,
		color: "#fff",
	},
	softwareUpdateProgressViewText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 13,
		color: "#fff",
		paddingTop: "3%",
	},
});

export default OTA_Screen;
