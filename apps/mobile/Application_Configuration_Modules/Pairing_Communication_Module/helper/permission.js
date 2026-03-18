import { NativeModules, Alert, Platform, Linking } from "react-native";
import EventEmitter from "react-native-eventemitter";
import { promptForEnableLocationIfNeeded } from "react-native-android-location-enabler";
import {
	request,
	PERMISSIONS,
	RESULTS,
	requestMultiple,
	openSettings,
	check,
	checkLocationAccuracy,
} from "react-native-permissions";
import Geolocation from "react-native-geolocation-service";
import { BLE, MODE } from "../config/pairingConfig";
const { NativePermissions } = NativeModules;
//*************Dependent Module change for multi product**************//
import { singleAlert, toastShow } from "../../screenComponents/All_toast";
import { setDeviceLocation, getDeviceLocation } from "@packages/shared";
import { saveConsole } from "../../applicationLog/console";
import DeviceInfo from "react-native-device-info";
import { APP_NAME } from "../../../config/theme";
import Globalstrings from "../../Localisation/Localisation";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../../commonConfiguration/commonConstants";
import DialogService from "../../Component_Layer/DialogBox/popUpClass";

var infoLog = "[info] ";
var errorLog = "[err ] ";
var js = "permission";

export const Permissions = async (permissionType) => {
	if (permissionType == "location") {
		await prePermissionCheck(MODE.CONNECTIVITY).then(
			async (res) => {
				if (Platform.OS === "ios") {
					EventEmitter.emit("startingstatus", "LOCATION");
					// saveConsole("Location Permission", res);
					return true;
				} else {
					var turnon = await turnOnLocation();
					return turnon;
				}
			},
			(err) => {
				return false;
			},
		);
	} else return false;
};

const turnOnLocation = async () => {
	try {
		const data = await promptForEnableLocationIfNeeded({
			interval: 10000,
			fastInterval: 5000,
		});
		if (data == "already-enabled") {
			EventEmitter.emit("startingstatus", "LOCATION");
			return true;
		} else if (data == "enabled") {
			EventEmitter.emit("startingstatus", "LOCATION");
			return true;
		}
	} catch (err) {
		if (err.toString() == "Error: denied") {
			return false;
		}
	}
};

export const paringLocation_enable = async () => {
	return new Promise(async (resolve, reject) => {
		if (Platform.OS === "android") {
			// saveConsole("Permission.js Checking airplan mode for permission");
			DeviceInfo.isAirplaneMode()
				.then(async (airplaneModeOn) => {
					if (!airplaneModeOn) {
						try {
							// saveConsole("Permission.js airplane mode not turned on");
							const data = await promptForEnableLocationIfNeeded({
								interval: 10000,
								fastInterval: 5000,
							});
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.PERMISSION,
								MODULE_NUMBER.permission,
								"VERIFIYING LOCATION STATUS " + JSON.stringify(data),
							);
							if (data == "already-enabled") {
								// saveConsole("Permission.js log", "data", data);
								resolve(true);
							} else if (data == "enabled") {
								// saveConsole("Permission.js log", "data", data);
								resolve(true);
							}
						} catch (err) {
							if (err.toString() == "Error: denied") {
								reject({ status: "Location disabled by user", message: err });
							}
						}
					} else {
						reject({
							status: "Please turn off Airplane mode",
							message: "Please turn off Airplane mode",
						});
					}
				})
				.catch((error) => {
					reject({ status: "Please turn off Airplane mode", message: error });
				});
		} else {
			resolve(true);
		}
	});
};
export const requestLocationPermission = async () => {
	const perm = await request(
		Platform.select({
			android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
			ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
		}),
	);
	if (perm === RESULTS.GRANTED) {
		return true;
	} else {
		return false;
	}
};

export const MultiRequest_permissions = async () => {
	try {
		var perm = await requestMultiple(
			Platform.select({
				android: [
					PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
					PERMISSIONS.ANDROID.BLUETOOTH_CONNECT,
					PERMISSIONS.ANDROID.BLUETOOTH_SCAN,
				],
				ios: [PERMISSIONS.IOS.LOCATION_WHEN_IN_USE, PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL],
			}),
		);
	} catch (err) {
		// saveConsole("Permission.js error in MultiRequest_permissions entering", err, perm);
	}
	return perm;
};

export const getLocationPermissions = async () => {
	const granted = await request(
		Platform.select({
			android: PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION,
			ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
		}),
		{
			title: APP_NAME,
			message: `${APP_NAME} would like access to your location `,
		},
	);

	return granted === RESULTS.GRANTED;
};

export const storeGeoLocation = async () => {
	// saveConsole("Permission.js storeGeoLocation called");
	return new Promise((resolve, reject) => {
		getLocationPermissions()
			.then(
				async (data) => {
					Geolocation.getCurrentPosition(
						async (position) => {
							try {
								var DeviceLocation = {
									latitude: position.coords.latitude,
									longitude: position.coords.longitude,
								};
								setDeviceLocation(DeviceLocation);
								resolve(true);
							} catch (e) {
								reject(e);
							}
						},
						(error) => {
							toastShow(Globalstrings.PleaseAllowLocationAndRePairTheDevice);
							reject(error);
							//    this.props.navigation.pop();
						},
						{
							enableHighAccuracy: true,
						},
					);
				},
				(error) => {
					reject(error);
				},
			)
			.catch((err) => {
				reject(err);
			});
	});
};

export const ios_prePermisssion = async (type) => {
	return new Promise(async (resolve, reject) => {
		var perm = await MultiRequest_permissions();
		try {
			if (Platform.OS === "android") {
				resolve(true);
			} else {
				if (perm[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE] === RESULTS.GRANTED) {
					checkLocationAccuracy()
						.then((accuracy) => {
							if (accuracy == "full") {
								if (perm[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL] === RESULTS.GRANTED) {
									resolve(true);
								} else {
									if (type == BLE) {
										AlertFunction(
											"Allow Bluetooth Connections",
											`App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under SETTING > BUETOOTH and PRIVACY > BUETOOTH > ${APP_NAME}`,
										);
										resolve(false);
									} else {
										resolve(true);
									}
								}
							} else {
								AlertFunction(
									"Location Services",
									"Allow precise location while using application, It can enable under SETTING > LOCATION > PRECISE LOCATION",
								);
								resolve(false);
							}
						})
						.catch((err) => {});
				} else {
					AlertFunction(
						"Allow Location Permission",
						`${APP_NAME} app needs your location for connecting with devices`,
					);
					resolve(false);
				}
			}
		} catch (err) {
			resolve(false);
		}
	});
};

export const ios_localNetworkPermission = () => {
	return new Promise(async (resolve, reject) => {
		if (Platform.OS === "android") {
			resolve(true);
		} else {
			NativePermissions.requestLocalNetworkAuthorization()
				.then(async (granted) => {
					if (granted == "yes") {
						resolve(true);
					} else {
						AlertFunction(
							"Local Network Access Permission",
							"Please allow local Network access permission from settings for connecting with devices",
						);
						resolve(false);
					}
				})
				.catch((err) => {
					resolve(false);
				});
		}
	});
};

export const AlertFunction = async (title, description) => {
	DialogService.show({
		model: 3,
		title: title,

		desc: description,

		but1Text: Globalstrings.cancel,

		but2Text: Globalstrings.settings,
		but2Func: openSettings,
	});
};

export const prePermissionCheck = async (Mode) => {
	//WIFI ENABLE CHECK
	// saveConsole("Permission.js Inside Permission check", Mode);
	return new Promise(async (resolve, reject) => {
		await paringLocation_enable()
			.then(async () => {
				// saveConsole("Permission.js Inside Permission check2", Mode);
				var perm = await MultiRequest_permissions();
				try {
					var Granted_permission = Platform.select({
						android: [
							perm[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] === RESULTS.GRANTED &&
								perm[PERMISSIONS.ANDROID.BLUETOOTH_SCAN] === RESULTS.GRANTED &&
								perm[PERMISSIONS.ANDROID.BLUETOOTH_CONNECT] === RESULTS.GRANTED,
						],
						ios: [
							PERMISSIONS.IOS.LOCATION_WHEN_IN_USE === RESULTS.GRANTED &&
								PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL === RESULTS.GRANTED,
						],
					});
					if (
						Platform.OS === "android" &&
						Platform.Version < 31 &&
						perm[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] === RESULTS.GRANTED
					) {
						Granted_permission = [true];
						// saveConsole("INFO_LOG", "Add_New_device", Platform.Version);
					} else if (
						Platform.OS === "ios" &&
						perm[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE] === RESULTS.GRANTED
					) {
						Granted_permission = [true];
					}
					if (Granted_permission[0]) {
						// Checking Whether the device location is already stored in POJO
						if (Mode == MODE.PAIRING) {
							var devicelocation = await getDeviceLocation();
							if (devicelocation) {
								resolve(true);
							} else {
								storeGeoLocation().then(
									(bool) => {
										resolve(bool);
									},
									(err) => reject({ status: "error", message: err }),
								);
							}
						} else if (Mode == MODE.CONNECTIVITY) {
							// saveConsole( "Permission.js resolved connectivity", Mode, MODE );
							resolve(true);
						} else {
							// saveConsole("Permission.js Not in mode of permission", Mode, MODE);
						}
					} else {
						// saveConsole("INFOLOG", "Permission.js location off or bluetooth permission denied")
						// this.props.navigation.pop(); // Permission denied
						let param = {};
						if (Platform.OS === "android") {
							if (
								perm[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] != RESULTS.GRANTED &&
								perm[PERMISSIONS.ANDROID.BLUETOOTH_SCAN] !== RESULTS.GRANTED
							) {
								param = {
									title: "Location & Nearby Devices Permission",
									message:
										"Turn on Location and Precise Location while using this application, and allow Nearby Devices permission to find, connect, and communicate with devices.",
								};
							} else if (perm[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] != RESULTS.GRANTED) {
								param = {
									title: "Location Permission",
									message: "Turn On Precise Location and Allow Location While Using This Application",
								};
							} else {
								param = {
									title: "Nearby Devices Permission",
									message: "Please Allow Nearby Device Permission",
								};
							}
						} else {
							//Platform IOS
							// saveConsole("IOS platform else condition", perm[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE], perm[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL]);
							if (perm[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE] != RESULTS.GRANTED) {
								param = {
									title: "Location Permission",
									message: "Please turn On location while using this app",
								};
							} else if (perm[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL] != RESULTS.GRANTED) {
								param = {
									title: `${APP_NAME}  Bluetooth permission`,
									message: `${APP_NAME} uses Bluetooth to find, connect and communicate with nearby devices, It can be enabled under SETTING > PRIVACY > BLUETOOTH > ${APP_NAME}`,
								};
							} else {
								// saveConsole("Permission.js else check location in ios");
								//else condition
							}
						}
						// saveConsole("Permission platform else condition 1", param);
						reject({
							status: "permissionDenied",
							param: param,
							message: "Permission denied",
						});
					}
				} catch (err) {
					reject({ status: "error", message: err });
				}
			})
			.catch((err) => {
				if (err?.status == "Location disabled by user") {
					toastShow(Globalstrings.PleaseAllowLocationAndRePairTheDevice);
					reject(err);
				} else if (err?.status == "Please turn off Airplane mode") {
					singleAlert("Alert!", "Please turn off Airplane mode");
					reject(err);
				} else {
					reject(err);
				}
			});
	});
};

export const airPlaneTurnOFF = async () => {
	return new Promise(async (resolve, reject) => {
		if (Platform.OS === "android") {
			DeviceInfo.isAirplaneMode()
				.then((airPlaneState) => {
					if (!airPlaneState) {
						resolve(true);
					} else {
						reject({
							status: "Please turn off Airplane mode",
							message: "Please turn off Airplane mode",
						});
					}
				})
				.catch((error) => {
					reject({ status: "Please turn off Airplane mode", message: error });
				});
		} else {
			resolve(true);
		}
	});
};
export const locationPermission = async () => {
	return new Promise(async (resolve, reject) => {
		let reqPerm = await request(
			Platform.select({
				android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
				ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
			}),
		);
		if (reqPerm == RESULTS.GRANTED) {
			resolve(RESULTS.GRANTED);
		} else if (reqPerm == RESULTS.DENIED) {
			reject(RESULTS.DENIED);
		} else {
			reject(false);
		}
	});
};
export const TurnONLocation = async () => {
	return new Promise(async (resolve, reject) => {
		if (Platform.OS == "android") {
			try {
				const data = await promptForEnableLocationIfNeeded({
					interval: 10000,
					fastInterval: 5000,
				});
				if (data == "already-enabled") {
					// saveConsole(infoLog, js, "TurnONLocation", data);
					resolve(true);
				} else if (data == "enabled") {
					// saveConsole(infoLog, js, "TurnONLocation", data);
					resolve(true);
				}
			} catch (err) {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PERMISSION,
					MODULE_NUMBER.permission,
					"REASON FOR NOT TURNED ON " + JSON.stringify(err),
				);
				if (err.toString() == "Error: denied") {
					reject({ status: "Location disabled by user", message: "denied" });
				} else {
					reject({
						status: "Error in Turn ON Location",
						message: "Turn ON Manually",
					});
				}
			}
		} else {
			resolve(true);
		}
	});
};
export const BlePermission = async () => {
	return new Promise(async (resolve, reject) => {
		if (Platform.OS === "android" && Platform.Version < 31) {
			resolve(RESULTS.GRANTED);
		} else {
			let reqPerm = await requestMultiple(
				Platform.select({
					android: [PERMISSIONS.ANDROID.BLUETOOTH_SCAN, PERMISSIONS.ANDROID.BLUETOOTH_CONNECT],
					ios: [PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL],
				}),
			);
			if (Platform.OS === "android") {
				if (
					reqPerm[PERMISSIONS.ANDROID.BLUETOOTH_SCAN] === RESULTS.GRANTED &&
					reqPerm[PERMISSIONS.ANDROID.BLUETOOTH_CONNECT] === RESULTS.GRANTED
				) {
					resolve(RESULTS.GRANTED);
				} else if (reqPerm == RESULTS.DENIED) {
					reject(RESULTS.DENIED);
				} else {
					reject(false);
				}
			} else {
				if (reqPerm[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL] === RESULTS.GRANTED) {
					resolve(RESULTS.GRANTED);
				} else if (reqPerm[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL] == RESULTS.DENIED) {
					reject(RESULTS.DENIED);
				} else if (reqPerm[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL] == RESULTS.BLOCKED) {
					reject(RESULTS.BLOCKED);
				} else if (reqPerm[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL] == RESULTS.UNAVAILABLE) {
					reject(RESULTS.UNAVAILABLE);
				}
			}
		}
	});
};

export const storeCurrentGeoLocation = async () => {
	return new Promise((resolve, reject) => {
		getLocationPermissions()
			.then(
				async (data) => {
					Geolocation.getCurrentPosition(
						async (position) => {
							try {
								var DeviceLocation = {
									latitude: position.coords.latitude,
									longitude: position.coords.longitude,
								};

								setDeviceLocation(DeviceLocation);
								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE.PERMISSION,
									MODULE_NUMBER.permission,
									"STORING GEO LOCATION " + JSON.stringify(DeviceLocation),
								);
							} catch (e) {
								saveConsole(
									LOG_TYPE[2],
									CONSOLE_MODE.PERMISSION,
									MODULE_NUMBER.permission,
									"ERROR NOT ABLE TO STORE THE GEO LOCATION " + JSON.stringify(e),
								);
								reject(e);
							}
						},
						(error) => {
							saveConsole(
								LOG_TYPE[2],
								CONSOLE_MODE.PERMISSION,
								MODULE_NUMBER.permission,
								"ERROR EXCEPTIONAL WHILE STORING GEO LOCATION " + JSON.stringify(error),
							);
							toastShow(Globalstrings.PleaseAllowLocationAndRePairTheDevice);
							reject(error);
							//    this.props.navigation.pop();
						},
						{
							enableHighAccuracy: true,
						},
					);
				},
				(error) => reject(error),
			)
			.catch((err) => {
				reject(err);
			});
	});
};

export const checkPermission = async () => {
	let permission;

	if (Platform.OS === "ios") {
		permission = PERMISSIONS.IOS.PHOTO_LIBRARY;
	} else {
		// Handle different Android versions
		if (Platform.Version >= 29) {
			permission = PERMISSIONS.ANDROID.ACCESS_MEDIA_LOCATION; // Android 10+ (Optional for metadata)
		} else {
			permission = PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE; // Android 9 and below
		}
	}

	const result = await check(permission);

	const permissionCheck = await handlePermissionResult(result, permission, "Files");
	return permissionCheck;
};

export const cameraPermission = async () => {
	const permission =
		Platform.OS === "ios" ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA;

	const result = await check(permission);
	const permissionCheck = await handlePermissionResult(result, permission, "camera");
	return permissionCheck;
};

const handlePermissionResult = async (result, permission, PermissionName) => {
	var returnState;
	switch (result) {
		case RESULTS.UNAVAILABLE:
			DialogService.show({
				model: 3,
				title: "Alert",
				desc: "This feature is not available on this device/context",
				but2Text: "ok",
			});
			returnState = false;
			break;
		case RESULTS.DENIED:
			const requestResult = await request(permission);
			if (requestResult === RESULTS.GRANTED) {
				returnState = true;
			} else {
				if (PermissionName == "camera") {
					DialogService.show({
						model: 3,
						title: "Permission",
						desc: "Allow permission for camera",
						but2Text: "ok",
					});
				} else {
					DialogService.show({
						model: 3,
						title: "Permission",
						desc: "Allow permission for Files and media access",
						but2Text: "ok",
					});
					//  Alert.alert("Permission", "Allow permission for Files and media access");
				}
				returnState = false;
			}
			break;
		// case RESULTS.LIMITED:
		//   returnState = false;
		case RESULTS.GRANTED:
			returnState = true;
			break;
		case RESULTS.BLOCKED:
			if (PermissionName == "camera") {
				DialogService.show({
					model: 3,
					title: "Permission",
					desc: "Camera access is blocked. Please enable it in settings",
					but2Text: "ok",
				});
				// Alert.alert("Permission", "camera access is blocked. Please enable it in settings.");
			} else {
				DialogService.show({
					model: 3,
					title: "Permission",
					desc: "Files and media access is blocked! Please enable it in settings",
					but2Text: "ok",
				});
				// Alert.alert(
				//  "Permission",
				//  "Files and media access is blocked. Please enable it in settings."
				// );
			}
			break;
		case RESULTS.LIMITED:
			// DialogService.show({
			// 	model: 3,
			// 	title: "Permission",
			// 	desc:
			// 		"Files and media access is in Limited Access! Please allow access to photos in settings",
			// 	but2Text: "ok",
			// });
			returnState = true;
			break;
	}
	return returnState;
};
