import {
	wrapperscanBLEManager,
	wrapperBluetooth_connect_Communication,
	Bluetooth_initate,
	enable_Bluetooth,
	Blutooth_intiateListerner,
	Bluetooth_removeListener,
	disconnect_Bluetooth,
	currentBLEState,
} from "../Worker_module/Bluetooth_manager";
import Globalstrings from "../../Localisation/Localisation";
import { bleManagerPLX } from "../Worker_module/BLEInitializer";
import EventEmitter from "react-native-eventemitter";
import { interval, Observable, Subject } from "@react-native-community/rxjs";
import { prePermissionCheck, TurnONLocation } from "../helper/permission";
import {
	intializeMDNS,
	checkRouterForMdns,
	wrapperScanMDNS,
	getMDNSservice,
	wrapperScanDeviceAPCommunication,
	wrapperConnectToAPCommunication,
	checkWifiTurnON,
	deviceAccessPointIP,
	getCurrentSSID,
	showAlert,
	getWifiConnectionStatus,
	showAlertWithoutCancel,
	// goToWifiSettings
} from "../Worker_module/Wifi_manager";
import { goToWifiSettings, goToSettings } from "../helper/wifiHelper";
import { wrapperCreateSocket } from "../Worker_module/Socket_manager";
import { throttle } from "@react-native-community/rxjs/operators";
import { AppState, Linking, Platform } from "react-native";
//*************Dependent Module change for multi product**************//
import { BLESECURITY, PRODUCT_TYPE, SINGLE_SOCKET } from "../../../constants";
import {
	MDNS,
	CONNECTIVITY_MODE,
	BLE_COMMUNICATION,
	COMMUNICATION_SETUP,
	BLE,
	DEVICE_EXTENSION,
	MDNS_COMMUNICATION,
	WIFI,
	WIFI_COMMUNICATION,
	DEVICE_WIFI_PASSWORD,
	MDNS_SCAN_TIME,
	USEBLE,
	wifiProcessConfig,
	wifiProcessThrottleTime,
	BLE_CONNECT_TIMEOUT,
	BLE_SCAN_ERROR_600,
	BLE_SCAN_ERROR_DEFAULT,
	WIFI_AP_COMMUNICATION,
	TCP_SOCKET_CREATION_TIME,
} from "../config/communicationConfig";
import { MODE } from "../config/pairingConfig";
import { SERVICE_UUID } from "../config/bleConfiguration";
import {
	createLocalSocket_New,
	destroyClient,
	destroyParticularClient,
} from "./tcpSocket/Socket";
import {
	setSerialNoMacAdd,
	getConnection_SecurityStatus,
	setConnection_securityDetails,
	setAuthStatus,
	saveConsole,
	initilizeMessageStore,
	messageStore,
	refreshMessgeStore,
	DialogService,
	messageDistributer,
	socketioEmit_Events,
	socketio_room_Join,
	socketio_allowToListenFunc,
	store,
	resetConnection,
} from "@packages/shared";
// import { messageDistributer } from "../../Common_MessageDistributer/MessageDistributer";
// import { clearSocketTimeout, leaveDeviceRoom } from "./socketIo/socketio";
import { securityAuthentication } from "../../BluetoothSecurity/security";
import RetryMsg_Timer from "./retry_Message";
import { setDeviceMTU } from "../config/bleConfiguration";
import { APP_NAME } from "../../../config/theme";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../../commonConfiguration/commonConstants";
import { localsetConnectionFunc1 } from "../../Utility_Layer/home_helper";
var infoLog = "[info] ";
var errorLog = "[err] ";
var warnLog = "[warn]";
const JSFile = "establish_Communication.js ";

class CreateConnection {
	constructor() {
		this.listners = [];
		this.bleplxinstance = bleManagerPLX;
		this.search$ = new Subject();
		this.Priority = this.search$.asObservable();
		this.listenerOn = true;
		this.PermissionDenied = false;
		this.listener_Call = true;
		this.appState = AppState.currentState;
		this.wifiProcess$ = new Subject();
		this.wifiProcessIns = this.wifiProcess$
			.asObservable()
			.pipe(throttle(() => interval(wifiProcessThrottleTime), wifiProcessConfig));
	}

	removeAppStateListener() {
		try {
			if (this.appStateListener) {
				this.appStateListener.remove(); // Remove listener
				this.appStateListener = null; // Reset listener
			}
			this.listenerOn = false; // Ensure listener flag is reset
		} catch (err) {}
	}

	fetchDeviceName = (alldevice, type) => {
		let deviceArray = [];
		let deviceIdToDeviceName = {};
		let extension = DEVICE_EXTENSION;
		alldevice.forEach((value) => {
			var deviceID = value?.serial_no;
			deviceID = deviceID.slice(10);
			if (type == "devicearray") {
				deviceArray.push(value?.serial_no);
				this.connectionStatus.set(value?.serial_no, false);
				this.messageSendingStatus.set(value?.serial_no, false);
			} else if (type == "deviceIdToDeviceName")
				deviceIdToDeviceName[value?.serial_no] = value?.serial_no;
		});
		if (type == "devicearray") return deviceArray;
		else if (type == "deviceIdToDeviceName") return deviceIdToDeviceName;
	};

	fetchBLEMacAddress = (alldevice) => {
		let bleMacArray = {};
		alldevice.forEach((value) => {
			bleMacArray[value?.serial_no] = value.BLE_mac.toUpperCase();
			this.bleMacAddressToDeviceName.set(
				value.BLE_mac.toUpperCase(),
				// value.deviceBLE_info.name
				value.serial_no,
			);
			if (value?.BLE_mac === "") {
				bleMacArray[value?.serial_no] = value.serial_no;
				this.bleMacAddressToDeviceName.set(
					value.serial_no,
					value.serial_no,
					// value.deviceBLE_info.name
				);
			}
		});
		return bleMacArray;
	};
	fetchIPAddress = (alldevice) => {
		let ipaddress = {};
		alldevice.forEach((value) => {
			if (value?.IP_add === "" || value?.IP_add == undefined) {
				ipaddress[value?.serial_no] = "";
			} else {
				ipaddress[value?.serial_no] = value?.IP_add;
			}
		});
		return ipaddress;
	};
	fetchRouter = (alldevice) => {
		let router = {};
		alldevice.forEach((value) => {
			if (value?.router_ssid === "" || value?.router_ssid == undefined) {
				router[value?.serial_no] = "";
			} else {
				router[value?.serial_no] = value?.router_ssid;
			}
		});
		return router;
	};

	establishCommunication = (alldevice, forceFlag) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 1,
			"ESTABLISH COMMUNICATION TRIGGERED" + JSON.stringify(alldevice),
		);
		this.ALLDEVICE = alldevice;
		if (this.ALLDEVICE?.length) {
			this.BLE_state_value = "";
			this.BLE_store_id = 0;
			this.connectionStatus = new Map();
			this.bleMacAddressToDeviceName = new Map();
			this.messageSendingStatus = new Map();
			this.deviceArray = this.fetchDeviceName(alldevice, "devicearray");
			this.BLEConnectAccess = [];
			this.deviceIdToDeviceName = this.fetchDeviceName(alldevice, "deviceIdToDeviceName");

			this.deviceBLEMacAddresses = this.fetchBLEMacAddress(alldevice);
			// this.device_ip_address = this.fetchIPAddress(alldevice);
			// this.serialnumber_to_router = this.fetchRouter(alldevice)
			this.device_ip_address = {};
			this.serialnumber_to_router = {};

			this.disconnectedDevice = [...this.deviceArray];
			this.WiFiIP = "";
			this.wrongBLEUuidFormateNames = [];
			this.isSwitchRouterAlertShown = false;
			this.userPermissionToSwitchRouter = false;
			if (!forceFlag) {
				// updateServerConnection(true, this.deviceArray);
				socketio_allowToListenFunc(true);
				alldevice.forEach(async (device) => {
					setAuthStatus(device?.serial_no, 0);
					initilizeMessageStore(device?.serial_no);
					await socketio_room_Join([device?.serial_no]);
					// if (SINGLE_SOCKET) {
					// 	joinDeviceRoom(device?.serial_no);
					// } else {
					// 	createSocket(device?.serial_no, false);
					// }
				});
			}

			this.PrioritySubscription = this.Priority.subscribe((data) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 27,
					"ESTABLISH CONNECTION WITH DEVICE FOR DATA: " + JSON.stringify(data),
				);

				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 28,
					"ALL CONNECTION STATUS: " + this.connectionStatus.get(data.serial_no),
				);

				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 29,
					"ALL MESSAGE SENDING STATUS : " + this.messageSendingStatus.get(data.serial_no),
				);
				if (this.connectionStatus.get(data.serial_no) === false) {
					this.connectionStatus.set(data.serial_no, data.mode);
					if (data.mode == BLE)
						this.proceedBLECommunication(BLE_COMMUNICATION.CONNECT, data.address);
					else if (data.mode == MDNS) this.createClient(data.address, data.serial_no, data.mode);
					// else if (data.mode == WIFI)
					//   this.createClient(data.address, data.serial_no, data.mode);
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 30,
						"ALREADY TRYING TO ESTABLISH COMMUNICATION FOR SERIAL NO : " + data.serial_no,
					);
				}
			});
			// this.addDevice_toConnectArray();
			//    this.communicationSetup(COMMUNICATION_SETUP.PERMISSION);
			this.communicationAbstract(forceFlag);
			// this.init();
			// this.wifiProcessSubscription = this.wifiProcessIns.subscribe((step) => {
			// 	// saveConsole(infoLog, JSFile, "step to proceed in wifi", step);
			// 	switch (step) {
			// 		case MDNS:
			// 			this.proceedMDNS_Communication(MDNS_COMMUNICATION.PERMISSONCHECK_MDNS);
			// 			break;
			// 		case WIFI:
			// 			this.proceedWIFICommunication(WIFI_COMMUNICATION.PERMISSONCHECK_WIFI);
			// 			break;
			// 	}
			// });
		}
	};

	/**
	 * @description Communication abstract layer.
	 * @param {*} step
	 */
	communicationAbstract = (forceFlag) => {
		switch (PRODUCT_TYPE) {
			case "5":
				forceFlag && this.communicationSetup(COMMUNICATION_SETUP.PERMISSION);
				break;
			default:
				this.communicationSetup(COMMUNICATION_SETUP.PERMISSION);
				break;
		}
	};

	communicationSetup = (step) => {
		switch (step) {
			case COMMUNICATION_SETUP.PERMISSION:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 2,
					"COMMUNICATION SETUP STEP-" + step + " CHECKING PERMISSION",
				);
				this.checkPermissions();
				break;
			case COMMUNICATION_SETUP.TURN_ON_BLE:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 3,
					"COMMUNICATION SETUP STEP-" + step + " TRYING TO TURN ON BLE",
				);
				this.turnOnBLE();
				break;
			case COMMUNICATION_SETUP.TURN_ON_LISTNER:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 8,
					"COMMUNICATION SETUP STEP-" + step + " TRYING TO TURN ON NECESSARY LISTENER",
				);
				this.turnOnBLEListner();
				break;
			case COMMUNICATION_SETUP.COMPLETED:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 10,
					"COMMUNICATION SETUP STEP-" +
						step +
						" COMMUNICATION SETUP COMPLETED, TRYING TO PREOCEED COMMUNICATION",
				);
				this.proceedCommunication();
				break;
		}
	};

	checkPermissions = async (type, state) => {
		await prePermissionCheck(MODE.CONNECTIVITY)
			.then(() => {
				this.listenerOn = false;
				this.removeAppStateListener();

				if (type == "BLE") {
					if (state) {
						// Due to ios randomized mac not stored in server even first time then
						//only resolve it auto connect option until use the scan as first
						if (Platform.OS === "ios") {
							this.proceedBLECommunication(BLE_COMMUNICATION.SCAN);
						} else {
							this.proceedBLECommunication(BLE_COMMUNICATION.AUTOCONNECT);
						}
					} else {
						this.proceedBLECommunication(BLE_COMMUNICATION.SCAN);
					}
				} else if (type == "WIFI") {
					this.proceedWIFICommunication(WIFI_COMMUNICATION.CURRENT_CONNECTION);
				} else if (type == "MDNS") {
					this.proceedMDNS_Communication(MDNS_COMMUNICATION.initilizeMDNS);
				} else {
					this.communicationSetup(COMMUNICATION_SETUP.TURN_ON_BLE);
				}
			})
			.catch((err) => {
				if (err?.status == "permissionDenied" && err.param) {
					DialogService.show({
						model: 3,
						title: err.param.title,
						desc: err.param.message,
						but1Text: Globalstrings.cancel,
						but1Func: () => {
							this.listenerOn = false;
							this.removeAppStateListener();
						},
						but2Text: "Go to Settings",
						but2Func: () => {
							goToSettings();
							this.listenerOn = true;
							this.appStateListener = AppState?.addEventListener("change", (nextAppState) => {
								if (this.listenerOn && nextAppState === "active") {
									this.removeAppStateListener();
									this.communicationSetup(COMMUNICATION_SETUP.PERMISSION);
								}
							});
						},
					});
				}
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 69,
					JSON.stringify(err),
				);
			});
		// }
	};

	turnOnBLE = async () => {
		await Bluetooth_initate();
		this.zeroconfinstance = await intializeMDNS();
		if (Platform.OS === "android") {
			await enable_Bluetooth()
				.then((boolean) => {
					if (boolean) {
						this.communicationSetup(COMMUNICATION_SETUP.TURN_ON_LISTNER);
					} else {
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 4,
							"BLE is not turned ON",
						);
					}
				})
				.catch((error) => {
					saveConsole(
						LOG_TYPE[1],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 5,
						"error in BLE Turn ON",
						error,
					);
					showAlertWithoutCancel(
						Globalstrings.TurnOnBluetooth,
						Globalstrings.PleaseTurnONBLEForConnectivity,
					);
					this.communicationSetup(COMMUNICATION_SETUP.TURN_ON_LISTNER);
				});
		} else {
			try {
				let BLEState = await currentBLEState();
				if (BLEState) {
					saveConsole(
						LOG_TYPE[1],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 6,
						"BLE is already turned ON " + BLEState,
					);
				}
			} catch (error) {
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 7,
					"error in Turn ON BLE, show alert to turn on BLE " + error,
				);
				if (Platform.OS === "ios") {
					if (error == "Unauthorized") {
						DialogService.show({
							model: 3,
							title: "Allow Bluetooth Permission",
							desc: `App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under SETTINGS > PRIVACY & SECURITY > BUETOOTH > ${APP_NAME} `,
							but1Text: Globalstrings.cancel,
							but1Func: () => {
								this.listenerOn = false;
								this.removeAppStateListener();
							},
							but2Text: "Go to Settings",
							but2Func: () => goToSettings(),
						});
						// showAlertWithoutCancel(
						// 	"Allow Bluetooth Permission",
						// 	`App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under SETTINGS > PRIVACY & SECURITY > BUETOOTH > ${APP_NAME} `
						// );
					} else {
						showAlertWithoutCancel(
							Globalstrings.TurnOnBluetooth,
							Globalstrings.PleaseTurnONBLEForConnectivity,
						);
					}
				} else {
					showAlertWithoutCancel(
						Globalstrings.TurnOnBluetooth,
						Globalstrings.PleaseTurnONBLEForConnectivity,
					);
				}
			}
			this.communicationSetup(COMMUNICATION_SETUP.TURN_ON_LISTNER);
		}
	};

	turnOnBLEListner = async () => {
		if (!this.listners?.length) {
			this.listners = await Blutooth_intiateListerner(
				MODE.CONNECTIVITY,
				this.handleUpdateCharacteristicValue,
				this.BleManagerDisconnectPeripheral,
				this.BLEStateListner,
			);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 9,
				"listners enable successfully " + JSON.stringify(this.listners),
			);
		} else {
			saveConsole(
				LOG_TYPE[3],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 10,
				"listner already enabled " + this.listners,
			);
		}
		this.communicationSetup(COMMUNICATION_SETUP.COMPLETED);
	};

	detectMDNS_or_Wifi = async () => {
		let currentWifiState = await checkWifiTurnON();
		// saveConsole(infoLog, JSFile, "currentWifiState", currentWifiState);
		if (currentWifiState) {
			try {
				let wifeConnectionStatus = await getWifiConnectionStatus(DEVICE_EXTENSION);
				// saveConsole(
				//   infoLog,
				//   JSFile,
				//   "wifeConnectionStatus " + wifeConnectionStatus,
				//   ""
				// );
				if (wifeConnectionStatus) {
					let mdnsRouter = await checkRouterForMdns(this.mdns_ssid);
					// saveConsole(infoLog, JSFile, "mdnsRouter " + mdnsRouter, "");
					if (mdnsRouter) {
						return MDNS;
					}
					// else if(this.userPermissionToSwitchRouter){
					//   // show alert for router switching
					//   return WIFI
					// }
					else {
						if (!this.isSwitchRouterAlertShown) {
							// showAlert
							this.alertUserforSwitchingRouter();
						} else {
							if (this.userPermissionToSwitchRouter) {
								return WIFI;
							} else {
								return MDNS;
							}
						}
					}
				} else {
					return WIFI;
				}
			} catch (error) {
				// saveConsole(
				//   errorLog,
				//   JSFile,
				//   "error in try catch block of detectMDNS_or_Wifi ap communication",
				//   error
				// );
				return WIFI;
			}
		} else {
			return WIFI;
		}
	};
	alertUserforSwitchingRouter = () => {
		if (this.disconnectedDevice.length) {
			this.isSwitchRouterAlertShown = true;
			showAlert(
				"Alert To Switch Router",
				`By clicking Allow Application Switch Router To Establish Communication With The Device`,
			)
				.then(
					(value) => {
						this.userPermissionToSwitchRouter = true;
						this.proceedCommunication();
					},
					(err) => {
						this.userPermissionToSwitchRouter = false;
						this.proceedCommunication();
					},
				)
				.catch((err) => {
					// saveConsole(errorLog, JSFile, "err in turn on wifi alert", err);
				});
		}
	};
	proceedCommunication = async (bleproceed) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 10,
			"PROCEED COMMUNICATION WITH BLE: " + bleproceed,
		);
		TurnONLocation()
			.then((locationState) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 12,
					"TURNED ON LOCATION" + locationState,
				);
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 13,
					"ERROR: TURNING ON THE LOCATION" + JSON.stringify(error),
				);
				if (error.message == "denied") {
					TurnONLocation();
				} else if (error.message == "Turn ON Manually") {
					TurnONLocation();
				} else {
				}
			});
		if (bleproceed) {
			this.proceedBLECommunication(BLE_COMMUNICATION.PERMISSONCHECK_BLE);
		}
		let step;
		if (WIFI_AP_COMMUNICATION) {
			step = await this.detectMDNS_or_Wifi();
			// saveConsole(infoLog, JSFile, "step in detectMDNS_or_Wifi", step);
		} else {
			step = MDNS;
		}
		this.wifiProcess$.next(step);
	};

	proceedBLECommunication = (step, deviceMAC) => {
		// saveConsole(infoLog, JSFile, "proceedBLECommunication " + step, deviceMAC);
		switch (step) {
			case BLE_COMMUNICATION.PERMISSONCHECK_BLE:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 11,
					"PROCEED BLE COMMUNICATION STEP-" +
						step +
						" CHECKING BLE PERMISSION " +
						" DEVICE MAC " +
						deviceMAC,
				);
				this.checkPermissions("BLE", deviceMAC);
				break;
			case BLE_COMMUNICATION.AUTOCONNECT:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 12,
					"PROCEED BLE COMMUNICATION STEP-" + step + " AUTO CONNECTION",
				);
				this.bleAutoConnect();
				break;
			case BLE_COMMUNICATION.SCAN:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 20,
					"PROCEED BLE COMMUNICATION STEP-" + step + " INITIATE THE BLE SCAN",
				);
				this.scanBLEDevice();
				break;
			case BLE_COMMUNICATION.CONNECT:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 31,
					"PROCEED BLE COMMUNICATION STEP-" +
						step +
						" INITIATE THE BLE CONNECT FOR ID: " +
						deviceMAC,
				);
				this.connectBLEDevice(deviceMAC);
				break;
			case BLE_COMMUNICATION.CONNECTIVITY_ESTABLISHED:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 44,
					"PROCEED BLE COMMUNICATION STEP-" +
						step +
						" INITIATE THE BLE CONNECTIVITY ESTABLISHMENT: " +
						deviceMAC,
				);
				this.establishConnection(deviceMAC);
				break;
		}
	};
	bleAutoConnect = async () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 13,
			"AVAILABLE BLE MAC ADDRESS" +
				JSON.stringify(this.deviceBLEMacAddresses) +
				" DISCONNECTED DEVICE " +
				JSON.stringify(this.disconnectedDevice),
		);
		if (this.disconnectedDevice?.length) {
			if (this.BLE_state_value == "PoweredOn") {
				this.disconnectedDevice?.forEach(async (serial) => {
					setSerialNoMacAdd(this.deviceBLEMacAddresses[serial], serial);
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 14,
						"AUTO CONNECT " +
							JSON.stringify({
								mode: BLE,
								address: this.deviceBLEMacAddresses[serial],
								serial_no: serial,
							}),
					);
					this.search$.next({
						mode: BLE,
						address: this.deviceBLEMacAddresses[serial],
						serial_no: serial,
					});
					this.disconnectedDevice = this.disconnectedDevice.filter((elem) => {
						return elem != serial;
					});
				});
			} else {
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 15,
					"BLE IS NOT IN POWER ON STATE FOR AUTO CONNECT " + this.BLE_state_value,
				);
			}
		} else {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 16,
				"NO DISCONNECTED DEVICE FOR BLE AUTO CONNECT" + JSON.stringify(this.disconnectedDevice),
			);
		}
	};
	delay = async (time) => {
		return new Promise((res, rej) => {
			setTimeout(() => {
				res();
			}, time);
		});
	};
	scanBLEDevice = async () => {
		this.establishBLEScan();
	};
	establishBLEScan = () => {
		if (this.disconnectedDevice?.length && this.BLE_state_value == "PoweredOn") {
			this.bleplxinstance.startDeviceScan(
				null,
				{ allowDuplicates: false },
				async (err, device) => {
					if (err) {
						saveConsole(
							LOG_TYPE[3],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 17,
							"ERROR IN BLE SCAN " + JSON.stringify(err),
						);
						switch (err.errorCode) {
							case 600:
								saveConsole(
									LOG_TYPE[3],
									CONSOLE_MODE.COMMUNICATION,
									MODULE_NUMBER.communication + 18,
									"COMES UNDER ERROR CODE 600 " +
										` START SCAN AFTER ${BLE_SCAN_ERROR_600} MILLISECONDS`,
								);
								this.startBLEscanWithTimeout(BLE_SCAN_ERROR_600);
								break;
							default:
							// saveConsole(infoLog, JSFile, "comes under error default", `start scan after ${BLE_SCAN_ERROR_DEFAULT} millisecond` )
							// this.startBLEscanWithTimeout(BLE_SCAN_ERROR_DEFAULT)
						}
					}
					if (device && device.localName != null) {
						if (
							this.disconnectedDevice.includes(device.localName)
							// && For unified above condition is enough
							// device.localName.startsWith(DEVICE_EXTENSION)
						) {
							if (device.rssi >= -90 || device.rssi == undefined) {
								let index = this.disconnectedDevice.indexOf(device.localName);
								if (index > -1) {
									this.disconnectedDevice.splice(index, 1);
								}

								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE.COMMUNICATION,
									MODULE_NUMBER.communication + 19,
									"NAME OF THE DEVICE FOUND IN BLE SCAN: " + device.localName,
									+" " + JSON.stringify(device),
								);
								if (this.wrongBLEUuidFormateNames.includes(device.localName)) {
									this.bleMacAddressToDeviceName.set(device.id, device.localName);
									this.deviceBLEMacAddresses[this.deviceIdToDeviceName[device?.localName]] = device.id;
									this.wrongBLEUuidFormateNames = this.wrongBLEUuidFormateNames.filter((elem) => {
										return elem != device.localName;
									});
									let deviceBLE_info = {
										mac: device.id,
										name: device.localName,
									};
									let deviceID = this.getKeyByValue(this.deviceIdToDeviceName, device.localName);

									saveConsole(
										LOG_TYPE[0],
										CONSOLE_MODE.COMMUNICATION,
										MODULE_NUMBER.communication + 121,
										"UPDATING THE BLE UUID " + JSON.stringify(deviceBLE_info),
										+" " + deviceID,
									);
									this.updateAsyncStorageData(deviceBLE_info, deviceID, 1);
								} else if (this.BLE_store_id && Platform.OS === "ios") {
									this.bleMacAddressToDeviceName.set(device.id, device.localName);
									this.deviceBLEMacAddresses[this.deviceIdToDeviceName[device?.localName]] = device.id;
									let deviceBLE_info = {
										mac: device.id,
										name: device.localName,
									};
									let deviceID = this.getKeyByValue(this.deviceIdToDeviceName, device.localName);

									saveConsole(
										LOG_TYPE[0],
										CONSOLE_MODE.COMMUNICATION,
										MODULE_NUMBER.communication + 21,
										"UPDATING THE BLE UUID FOR IOS " + JSON.stringify(deviceBLE_info),
										+" " + deviceID,
									);
									this.updateAsyncStorageData(deviceBLE_info, deviceID, 1);
									if (this.BLE_store_id === 1) {
										this.BLE_store_id = 0;
									}
								} else if (this.bleMacAddressToDeviceName.get(device.id) == undefined) {
									this.bleMacAddressToDeviceName.set(device.id, device.localName);
									this.deviceBLEMacAddresses[this.deviceIdToDeviceName[device?.localName]] = device.id;
									let deviceBLE_info = {
										mac: device.id,
										name: device.localName,
									};
									let deviceID = this.getKeyByValue(this.deviceIdToDeviceName, device.localName);

									saveConsole(
										LOG_TYPE[0],
										CONSOLE_MODE.COMMUNICATION,
										MODULE_NUMBER.communication + 22,
										"UPDATING THE BLE UUID WHEN FOUND UNDEFINED" + JSON.stringify(deviceBLE_info),
										+" " + deviceID,
									);
									this.updateAsyncStorageData(deviceBLE_info, deviceID, 1);
								}

								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE.COMMUNICATION,
									MODULE_NUMBER.communication + 23,
									"BLE MAC ADDRESS TO DEVICE NAME MAPPING" +
										JSON.stringify(this.bleMacAddressToDeviceName),
								);
								setSerialNoMacAdd(device.id, this.deviceIdToDeviceName[device.localName]);
								this.search$.next({
									mode: BLE,
									address: device.id,
									serial_no: this.deviceIdToDeviceName[device.localName],
								});
							} else {
								saveConsole(
									LOG_TYPE[2],
									CONSOLE_MODE.COMMUNICATION,
									MODULE_NUMBER.communication + 24,
									"NOT PROCESSING TO CONNECT WITH BLE DUE TO LOW RSSI " + device.rssi,
								);
							}
						}
						if (!this.disconnectedDevice.length) {
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.COMMUNICATION,
								MODULE_NUMBER.communication + 25,
								"STOPPING BLE SCAN SINCE DISCONNECTED DEVICE IS EMPTY" +
									JSON.stringify(this.disconnectedDevice),
							);
							this.bleplxinstance.stopDeviceScan();
						}
					}
				},
			);
		} else {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 26,
				"CAN'T INITIATE SCAN AS NO DISCONNECTED DEVICE AVAILABLE OR BLE IS POWERED OFF " +
					JSON.stringify(this.disconnectedDevice) +
					" BLE STATE: " +
					this.BLE_state_value,
			);
		}
	};

	startBLEscanWithTimeout = (timeout) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 122,
			"START BLE COMMUNICATION FOR SCAN ERROR AFTER: " + timeout + " ms",
		);
		setTimeout(() => {
			this.proceedBLECommunication(BLE_COMMUNICATION.PERMISSONCHECK_BLE);
		}, timeout);
	};

	getKeyByValue(object, value) {
		return Object.keys(object).find((key) => object[key] === value);
	}

	connectBLEDevice = async (deviceMAC) => {
		wrapperBluetooth_connect_Communication(
			deviceMAC,
			SERVICE_UUID,
			BLE_CONNECT_TIMEOUT,
			"communication",
		)
			.then(
				async (resolve) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 32,
						"BLE CONNECT RESOLVED FOR MAC: " + deviceMAC + " " + JSON.stringify(resolve),
					);
					if (resolve.listner == "Listener") {
						this.proceedBLECommunication(BLE_COMMUNICATION.CONNECTIVITY_ESTABLISHED, deviceMAC);
						let deviceid = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)];
						setDeviceMTU(deviceid, resolve.mtu);
						this.BLEConnectAPIAccess(deviceid, 0);
					} else {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 33,
							"BLE NOT CONNECT FOR MAC: " +
								deviceMAC +
								" " +
								this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)],
						);
						let serial = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)];
						this.BLEConnectAPIAccess(serial, 0);
						if (this.deviceArray?.includes(serial)) {
							this.updateConnectionStatus(serial);
							this.proceedCommunication(USEBLE);
							this.pushInDisconnectedDevice(serial);
						} else {
							saveConsole(
								LOG_TYPE[2],
								CONSOLE_MODE.COMMUNICATION,
								MODULE_NUMBER.communication + 34,
								"DIDN'T RETRY CONNECTIVITY AS DEVICE NOT FOUND IN DEVICE ARRAY: " +
									serial +
									" " +
									deviceMAC,
							);
						}
					}
				},
				(err) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 35,
						"ERROR IN CONNECT FOR BLE: " +
							err +
							" FOR SERIAL NO. " +
							this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)] +
							" MAC ADDRESS " +
							deviceMAC,
					);
					if (err == "Wrong UUID format " + deviceMAC && Platform.OS === "ios") {
						this.wrongBLEUuidFormateNames.push(this.bleMacAddressToDeviceName.get(deviceMAC));
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 36,
							"WRONG UUID FOR IOS " +
								deviceMAC +
								" FOR SERIAL NO. " +
								this.bleMacAddressToDeviceName.get(deviceMAC),
						);
					}

					if (err == "Could not find peripheral " + deviceMAC + "." && Platform.OS === "ios") {
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 37,
							"COULD NOT FIND PERIPHERAL FOR IOS " +
								deviceMAC +
								" FOR SERIAL NO. " +
								this.bleMacAddressToDeviceName.get(deviceMAC),
						);
						this.wrongBLEUuidFormateNames.push(this.bleMacAddressToDeviceName.get(deviceMAC));
					}
					if (err == "Invalid peripheral uuid" && Platform.OS === "android") {
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 38,
							"INVALID PERIPHERAL UUID FOR ANDROID " +
								deviceMAC +
								" FOR SERIAL NO. " +
								this.bleMacAddressToDeviceName.get(deviceMAC),
						);
						this.wrongBLEUuidFormateNames.push(this.bleMacAddressToDeviceName.get(deviceMAC));
					}
					if (
						err == "Bluetooth_connect Timed out in " + BLE_CONNECT_TIMEOUT + "ms." &&
						Platform.OS === "ios"
					) {
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 39,
							"BLUETOOTH CONNECTION TIMED OUT FOR IOS, TRYING TO TRIGGER DISCONNECT FOR " + deviceMAC,
						);
						disconnect_Bluetooth(deviceMAC);
					} else if (
						err == "Bluetooth_connect Timed out in " + BLE_CONNECT_TIMEOUT + "ms." &&
						Platform.OS === "android"
					) {
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 40,
							"BLUETOOTH CONNECTION TIMED OUT FOR ANDROID, NO ACTION TRIGGERED " + deviceMAC,
						);
						return;
					}

					let serial = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)];
					this.BLEConnectAPIAccess(serial, 0);
					if (this.deviceArray?.includes(serial)) {
						this.updateConnectionStatus(serial);
						this.proceedCommunication(USEBLE);
						this.pushInDisconnectedDevice(serial);
					} else {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 41,
							"DIDN'T RETRY CONNECTIVITY AS DEVICE NOT FOUND IN DEVICE ARRAY: " +
								serial +
								" " +
								deviceMAC,
						);
					}
				},
			)
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 42,
					"ERROR IN CONNECT FOR BLE" +
						error +
						" SERIAL NO. " +
						this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)],
				);
				let serial = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)];
				this.BLEConnectAPIAccess(serial, 0);
				if (this.deviceArray?.includes(serial)) {
					this.updateConnectionStatus(serial);
					this.proceedCommunication(USEBLE);
					this.pushInDisconnectedDevice(serial);
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 43,
						"DIDN'T RETRY CONNECTIVITY AS DEVICE NOT FOUND IN DEVICE ARRAY: " +
							serial +
							" " +
							deviceMAC,
					);
				}
			});
		let serial_no = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)];
		this.BLEConnectAPIAccess(serial_no, 1);
	};
	establishConnection = async (deviceMAC) => {
		var serial_Number = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)];
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 45,
			"CONNECTED TO DEVICE THROUGH BLE: " + deviceMAC + " SERIAL NO: " + serial_Number,
		);
		if (BLESECURITY == true) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 46,
				"TRYING TO ESTABLISH SECURITY FOR DEVICE: " + deviceMAC + " SERIAL NO: " + serial_Number,
			);
			setConnection_securityDetails(
				{
					serial_Number: serial_Number,
					randomNumber: false,
					securityStatus: false,
				},
				1,
			);
			var frame = await securityAuthentication(false, serial_Number);
			// this.messageSendingStatus.set(serial_Number, BLE);
			if (this.BLE_state_value === "PoweredOn") {
				await RetryMsg_Timer.retries_Message_Function(
					frame.frame,
					serial_Number,
					frame.trancact,
					39,
					BLE,
				);
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 47,
					"SENDING BLE SECURITY FRAME " + JSON.stringify(frame) + " SERIAL NO: " + serial_Number,
				);
			} else {
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 48,
					"BLE SECURITY MESSAGE NOT SENT TO DEVICE, SINCE BLE POWER STATE CHANGED " +
						serial_Number +
						" POWER STATE: " +
						this.BLE_state_value,
				);
			}
		} else {
			let data = {};
			data.data = true;
			data.serial_no = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)];
			this.messageSendingStatus.set(
				this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(deviceMAC)],
				BLE,
			);

			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 49,
				"SECURITY NOT ENABLED TRYING TO ESTABLISH CONNECTIVITY " + JSON.stringify(data),
			);
			localsetConnectionFunc1(data);
		}
	};
	BLEStateListner = async (state) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 50,
			"BLE POWER STATUS: " + state,
		);
		if (state === "PoweredOn" && state != this.BLE_state_value) {
			this.BLE_state_value = state;
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 51,
				"BLE POWER ON TRIGGERING BLE COMMUNICATION " + state,
			);
			this.proceedBLECommunication(BLE_COMMUNICATION.PERMISSONCHECK_BLE, true);
		} else if (state === "Resetting") {
			this.BLE_state_value = state;
		} else if (state === "PoweredOff") {
			this.BLE_state_value = state;
			this.BleManagerDisconnectPeripheral({ status: "ios ble off" });
		}
	};

	handleUpdateCharacteristicValue = async (data) => {
		if (data) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[0],
				MODULE_NUMBER.communication + 52,
				"RAW DATA FROM BLE " + JSON.stringify(data.value),
			);
			let payload = await messageStore(
				data.value,
				this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(data.peripheral)],
				"BLE",
				false,
			);
			let serialNumber =
				this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(data.peripheral)];
			if (BLESECURITY == true) {
				/*BELOW CODE USED FOR IF SECURITY ENABLED ONLY FIRST HANDSHAKE
    MESSAGE GOES DIRECTLY TO MESSAGE DISTRIBUTOR ELSE OTHER MESSAGES IT GOES
    THROUGH SECURITY
    */
				if (
					payload?.length &&
					payload[0][0]?.id == 39 &&
					payload[0][0]?.data &&
					payload[0][0]?.data?.handshake_status == 0
				) {
					setConnection_securityDetails(
						{
							serial_Number: serialNumber,
							securityStatus: true,
						},
						0,
					);
					await RetryMsg_Timer.timer_Message_Data_Eliminator(
						serialNumber,
						payload[0][0].transactionbit,
						39,
					);
					let data = {};
					data.data = true;
					data.serial_no = serialNumber;
					localsetConnectionFunc1(data);
					this.messageSendingStatus.set(serialNumber, BLE);
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 53,
						"HANDSHAKE SUCCESSFUL FOR BLE ",
					);
				}
				let securityState = getConnection_SecurityStatus(serialNumber);
				if (securityState) {
					if (payload?.length) {
						for (let i = 0; i < payload.length; i++) {
							messageDistributer(payload[i], serialNumber, BLE);
						}
					} else {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 100,
							"INVALID PAYLOAD LENGTH: " + payload,
						);
					}
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 54,
						"HANDSHAKE NOT SUCCESSFUL, BUT MESSAGE RECEIVED IN BLE",
					);
				}
			}
			// ELSE WITHOUT SECURITY MODULE WORKING
			else {
				for (let i = 0; i < payload.length; i++) {
					messageDistributer(payload[i], serialNumber, BLE);
				}
			}
		}
	};

	BleManagerDisconnectPeripheral = async (error) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 55,
			"BLE DISCONNECTED FOR SERIAL NUMBER " +
				this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(error.peripheral)] +
				" DISCONNECTED REASON " +
				JSON.stringify(error),
		);
		try {
			//need to add condition and work
			if (
				(error && error?.status == 0) ||
				(Platform.OS === "ios" && error?.status != "ios ble off" && error?.status != 99999)
			) {
				//Security disconnection.....||
				setConnection_securityDetails(
					{
						serial_Number:
							this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(error.peripheral)],
						randomNumber: false,
						securityStatus: false,
					},
					0,
				);
				await RetryMsg_Timer.destroySpecific_deviceTimer(
					this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(error.peripheral)],
				);
				//...................||
				var data = {};
				data.data = false;
				data.serial_no =
					this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(error.peripheral)];
				localsetConnectionFunc1(data);
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 56,
					"BLE CONNECTION CLOSED TRIGGERED " + JSON.stringify(data),
				);
				refreshMessgeStore(
					this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(error.peripheral)],
					"BLE",
				);

				if (
					!this.disconnectedDevice.includes(this.bleMacAddressToDeviceName.get(error.peripheral)) &&
					this.bleMacAddressToDeviceName.get(error?.peripheral) != undefined
				) {
					let serial =
						this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(error.peripheral)];
					this.BLEConnectAPIAccess(serial, 0);
					if (this.deviceArray?.includes(serial)) {
						this.pushInDisconnectedDevice(serial);
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 57,
							"PROCEED BLE COMMUNICATION DUE TO BLE DISCONNECT " +
								serial +
								" DEVICE MAC: " +
								error.peripheral,
						);
						this.proceedCommunication(USEBLE);
						this.updateConnectionStatus(serial);
					} else {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 58,
							"DIDN'T RETRY CONNECTIVITY AS DEVICE NOT FOUND IN DEVICE ARRAY: " + serial,
						);
					}
				}
			}
			if (error && error?.status == 99999) {
				const iterator1 = this.bleMacAddressToDeviceName.keys();
				for (const item of iterator1) {
					var data = {};
					data.data = false;
					data.serial_no = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(item)];
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 59,
						"BLE CONNECTION CLOSED TRIGGERED " + JSON.stringify(data),
					);
					localsetConnectionFunc1(data);
					await disconnect_Bluetooth(item);
					setConnection_securityDetails(
						{
							serial_Number: this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(item)],
							randomNumber: false,
							securityStatus: false,
						},
						0,
					);
					await RetryMsg_Timer.destroySpecific_deviceTimer(
						this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(item)],
					);
				}
				return 1;
			}
			if (error && error?.status == "ios ble off") {
				if (Platform.OS === "ios") {
					const iterator1 = this.bleMacAddressToDeviceName.keys();
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 60,
						"BLE TURN OFF FOR IOS: " +
							iterator1 +
							" DEVICE MAC ADDRESS TO DEVICE NAME: " +
							JSON.stringify(this.bleMacAddressToDeviceName),
					);
					for (const item of iterator1) {
						var data = {};
						data.data = false;
						data.serial_no = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(item)];
						let serial = this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(item)];

						if (this.connectionStatus.get(serial) == BLE) {
							localsetConnectionFunc1(data);
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.COMMUNICATION,
								MODULE_NUMBER.communication + 61,
								"BLE CONNECTION CLOSED TRIGGERED " + JSON.stringify(data),
							);
							// this.disconnectedDevice?.push(this.bleMacAddressToDeviceName.get(item));
							if (this.deviceArray?.includes(serial)) {
								this.pushInDisconnectedDevice(serial);
								this.proceedCommunication();
								this.updateConnectionStatus(serial);
							} else {
								saveConsole(
									LOG_TYPE[2],
									CONSOLE_MODE.COMMUNICATION,
									MODULE_NUMBER.communication + 62,
									"DIDN'T RETRY CONNECTIVITY AS DEVICE NOT FOUND IN DEVICE ARRAY: " + serial,
								);
							}
							setConnection_securityDetails(
								{
									serial_Number: this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(item)],
									randomNumber: false,
									securityStatus: false,
								},
								0,
							);
							await RetryMsg_Timer.destroySpecific_deviceTimer(
								this.deviceIdToDeviceName[this.bleMacAddressToDeviceName.get(item)],
							);
						} else {
							saveConsole(
								LOG_TYPE[2],
								CONSOLE_MODE.COMMUNICATION,
								MODULE_NUMBER.communication + 63,
								"IOS NOT INITIATING BLE DISCONNECT, SINCE CONNECTIVITY IS IN ANOTHER MODE " +
									this.connectionStatus.get(serial),
							);
						}
					}
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 64,
						"DEVICE WHICH ARE ACCESSING, CONNECT API BEFORE BLE POWERED OFF" +
							JSON.stringify(this.BLEConnectAccess),
					);
					this.BLEConnectAccess.forEach((ele, ind) => {
						let serial = ele;
						if (this.deviceArray?.includes(serial)) {
							this.pushInDisconnectedDevice(serial);
							this.updateConnectionStatus(serial);
						} else {
							saveConsole(
								LOG_TYPE[2],
								CONSOLE_MODE.COMMUNICATION,
								MODULE_NUMBER.communication + 65,
								"DIDN'T RETRY CONNECTIVITY AS DEVICE NOT FOUND IN DEVICE ARRAY: " + serial,
							);
						}
					});
					this.BLEConnectAccess = [];
					this.proceedCommunication();
				}
			}
		} catch (err) {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 66,
				"ERROR OCCURED IN BLE DISCONNECT HANDLE " + err,
			);
		}
	};
	demolishConnection = async () => {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 123,
			"PRE CONDITION: DEMOLISH EXISTING CONNECTIVITY ",
		);
		if (this.ALLDEVICE?.length) {
			let alldevice = this.ALLDEVICE;
			this.ALLDEVICE = [];
			this.deviceArray = [];
			this.BLEConnectAccess = [];
			// updateServerConnection(false, this.deviceArray);
			socketio_allowToListenFunc(false);
			if (this.listners?.length) {
				Bluetooth_removeListener(MODE.CONNECTIVITY, this.listners);
				this.listners = [];
			}
			this.bleplxinstance.stopDeviceScan();
			// dropMessageStore();
			await this.BleManagerDisconnectPeripheral({ status: 99999 });
			this.PrioritySubscription?.unsubscribe();
			this.wifiProcessSubscription?.unsubscribe();
			await destroyClient();
			// dropMessageStore();
			// this.mdns_MappedDevices?.clear();
			this.connectionStatus?.clear();
			this.messageSendingStatus?.clear();
			// clearSocketTimeout();
			clearTimeout(this.wifiTimeOut);
			clearTimeout(this.MdnsTimeOut);
			clearTimeout(this.mdns_rescan_timeout);
			this.disconnectedDevice = [];
			this.isSwitchRouterAlertShown = false;
			this.userPermissionToSwitchRouter = false;
			console.log("room data========>", JSON.stringify(alldevice));
			alldevice?.forEach((device) => {
				socketioEmit_Events(device?.serial_no, "9");
			});
			store.dispatch(resetConnection());
		} else {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 125,
				"FIRST DEVICE PAIRING",
			);
		}
	};

	//MDNS MODULE:
	proceedMDNS_Communication = (step) => {
		switch (step) {
			case MDNS_COMMUNICATION.PERMISSONCHECK_MDNS:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 67,
					"PROCEED MDNS COMMUNICATION STEP-" + step + " INITIATE THE MDNS PERMISSION CHECK",
				);
				this.checkPermissions("MDNS");
				break;
			case MDNS_COMMUNICATION.initilizeMDNS:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 70,
					"PROCEED MDNS COMMUNICATION STEP-" + step + " INITIATE THE MDNS INITIALIZATION",
				);
				this.intialize_MDNS();
				break;
			case MDNS_COMMUNICATION.checkRouterForMdns:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 72,
					"PROCEED MDNS COMMUNICATION STEP-" + step + " CHECK ROUTER FOR CONECTIVITY",
				);
				this.checkRouter_MDNS();
				break;
			case MDNS_COMMUNICATION.AUTOCONNECT:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 77,
					"PROCEED MDNS COMMUNICATION STEP-" + step + " INITIATE MDNS AUTO CONNECT",
				);
				this.mdnsAutoConnect();
				break;
			case MDNS_COMMUNICATION.startMDNSscan:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 84,
					"PROCEED MDNS COMMUNICATION STEP-" + step + " INITIATE THE MDNS SCAN",
				);
				this.scan_MDNS();
				break;
			case MDNS_COMMUNICATION.getMDNSservice:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 86,
					"PROCEED MDNS COMMUNICATION STEP-" + step + " INITIATE GET MDNS SERVICE",
				);
				this.getService();
				break;
			case MDNS_COMMUNICATION.sendMessage_Through_socket:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 124,
					"PROCEED MDNS COMMUNICATION STEP-" +
						step +
						" INITIATE THE MDNS CONNECTIVITY ESTABLISHMENT",
				);
				this.sendMessage_Localsocket();
				break;
		}
	};

	intialize_MDNS = async () => {
		//wifi off and on need to handle
		// this.disconnectedDevice = []; //need to handle
		// this.zeroconfinstance = await intializeMDNS();
		this.mdns_MappedDevices = new Map();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 71,
			"TRYING TO INITIALIZE ZEROCONFIG",
		);
		if (this.disconnectedDevice.length) {
			// this.addDevice_toConnectArray();
			this.proceedMDNS_Communication(MDNS_COMMUNICATION.checkRouterForMdns);
		}
	};

	addDevice_toConnectArray = async () => {
		// this.zeroconfinstance = await intializeMDNS();
		this.mdns_ssid = [];
		this.ALLDEVICE?.forEach((element) => {
			if (element?.serial_no && element?.router_ssid) {
				this.mdns_ssid.includes(element.router_ssid)
					? saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 125,
							"THE ROUTER IS ALREADY ADDED FOR ROUTER CHECKING, ROUTER NAME: " + element.router_ssid,
					  )
					: this.mdns_ssid.push(element.router_ssid);
			}
			if (element?.serial_no) {
				if (element?.router_ssid === "" || element?.router_ssid == undefined) {
					this.serialnumber_to_router[element?.serial_no] = "";
				} else {
					this.serialnumber_to_router[element?.serial_no] = element?.router_ssid;
				}
			}
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 126,
				"SERIAL NO. TO ROUTER MAPPING " + JSON.stringify(this.serialnumber_to_router),
			);
			if (element?.serial_no) {
				if (element?.IP_add === "" || element?.IP_add == undefined) {
					this.device_ip_address[element?.serial_no] = "";
				} else {
					this.device_ip_address[element?.serial_no] = element?.IP_add;
				}
			}
		});
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 128,
			"ALL ROUTERS TO VERIFY FOR COMMUNICATION: " + JSON.stringify(this.mdns_ssid),
		);
	};

	checkRouter_MDNS = async () => {
		clearTimeout(this.MdnsTimeOut);
		if (this.disconnectedDevice.length && this.mdns_ssid) {
			checkRouterForMdns(this.mdns_ssid)
				.then((resultforRouterCheck) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 73,
						"RESULT OF ROUTER CHECK: " + JSON.stringify(resultforRouterCheck),
					);
					if (resultforRouterCheck?.status) {
						this.current_router_ssid = resultforRouterCheck.SSID;
						this.proceedMDNS_Communication(MDNS_COMMUNICATION.AUTOCONNECT);
					} else {
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 74,
							"RESULT OF ROUTER CHECK INDICATE IT IS NOT A SUITABLE ROUTER ",
						);
						this.current_router_ssid = "";
						clearTimeout(this.MdnsTimeOut);
						this.MdnsTimeOut = setTimeout(() => {
							this.proceedCommunication(BLE);
						}, MDNS_SCAN_TIME);
					}
				})
				.catch((err) => {
					saveConsole(
						LOG_TYPE[1],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 75,
						"ERROR OCCURED WHILE CHECKING WHETHER WE CAN PERFORM MDNS OR NOT ERROR: " + err,
					);
					clearTimeout(this.MdnsTimeOut);
					this.MdnsTimeOut = setTimeout(() => {
						this.proceedCommunication(BLE);
					}, MDNS_SCAN_TIME);
				});
		} else {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 76,
				"CAN'T INITIATE MDNS ROUTER CHECK, NO DISCONNECTED DEVICE AVAILABLE OR NO ROUTER AVAILABLE FOR COMMUNICATION; DICONNECTED DEVICE LENGTH: " +
					this.disconnectedDevice.length +
					" ROUTER AVAILABILITY: " +
					JSON.stringify(this.mdns_ssid),
			);
		}
	};

	mdnsAutoConnect = async () => {
		let proceed_mdns_scan = false;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 78,
			"DISCONNECTED DEVICES IN MDNS AUTO CONNECT: " + JSON.stringify(this.disconnectedDevice),
		);
		let zerogetservice = this.zeroconfinstance.getServices();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 79,
			"ZERO CONFIG GET SERVICES: " + JSON.stringify(zerogetservice),
		);
		for (let k = 0; k < this.disconnectedDevice.length; k++) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 80,
				"AVAILABLE SERIAL NO. TO DEVICE IP MAP " +
					JSON.stringify(this.device_ip_address) +
					"CURRENT DEVICE " +
					this.disconnectedDevice[k] +
					": " +
					this.device_ip_address[this.disconnectedDevice[k]],
			);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 81,
				"AVAILABLE SERIAL NO. TO DEVICE ROUTER MAP " +
					JSON.stringify(this.serialnumber_to_router) +
					"CURRENT DEVICE " +
					this.disconnectedDevice[k] +
					": " +
					this.serialnumber_to_router[this.disconnectedDevice[k]],
			);
			if (
				this.serialnumber_to_router[this.disconnectedDevice[k]] != "" &&
				this.serialnumber_to_router[this.disconnectedDevice[k]] == this.current_router_ssid
			) {
				if (this.device_ip_address[this.disconnectedDevice[k]] != "") {
					this.search$.next({
						mode: MDNS,
						address: this.device_ip_address[this.disconnectedDevice[k]], //need to be changed
						serial_no: this.disconnectedDevice[k],
					});
				} else {
					proceed_mdns_scan = true;
				}
			} else {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 82,
					"NOT PROCEEDING MDNS, SINCE ROUTER DOES NOT MATCH: " +
						this.disconnectedDevice[k] +
						JSON.stringify(this.serialnumber_to_router),
				);
			}
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 83,
				"DO WE NEED TO PROCEED WITH MDNS SCAN TO FIND DEVICES: " + proceed_mdns_scan,
			);
			if (proceed_mdns_scan) {
				this.proceedMDNS_Communication(MDNS_COMMUNICATION.startMDNSscan);
			}
		}
	};

	scan_MDNS = () => {
		if (this.disconnectedDevice.length) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 85,
				"INITIATE MDNS SCAN ",
			);
			// this.zeroconfinstance.scan();
			this.proceedMDNS_Communication(MDNS_COMMUNICATION.getMDNSservice);
		}
	};

	getService = () => {
		if (this.disconnectedDevice.length) {
			// this.zeroconfinstance.stop();
			this.zeroconfinstance.off("resolved", this.resolved);
			this.zeroconfinstance.off("error", this.mdnsError);
			this.zeroconfinstance.off("start", this.mdnsStart);
			this.zeroconfinstance.off("stop", this.mdnsStop);
			this.zeroconfinstance.on("resolved", this.resolved);
			this.zeroconfinstance.on("error", this.mdnsError);
			this.zeroconfinstance.on("start", this.mdnsStart);
			this.zeroconfinstance.on("stop", this.mdnsStop);
			this.zeroconfinstance.scan();
			this.mdnsRescanTimeout();
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 87,
				"MDNS SCAN STARTED ",
			);
		} else {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 88,
				"CAN'T INITIATE MDNS SCAN AS NO DISCONNECTED DEVICE AVAILABLE ",
			);
		}
	};
	resolved = (services) => {
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 89,
			"SERVICE RESOLVED IN MDNS " + JSON.stringify(services),
		);
		if (
			this.disconnectedDevice.includes(services?.name) &&
			services?.name.startsWith(DEVICE_EXTENSION)
		) {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 90,
				"DEVICE FOUND IN MDNS " + services.name,
			);
			this.remove_DevicefromConnectArray(services.name);
			this.search$.next({
				mode: MDNS,
				address: services["addresses"][0],
				serial_no: services.name,
			});
		}
		if (!this.disconnectedDevice.length) {
			this.zeroconfinstance.off("resolved", this.resolved);
			this.zeroconfinstance.off("error", this.mdnsError);
			this.zeroconfinstance.off("start", this.mdnsStart);
			this.zeroconfinstance.off("stop", this.mdnsStop);
			this.zeroconfinstance.stop();
			clearTimeout(this.mdns_rescan_timeout);
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 91,
				"DEVICE NEED TO BE FOUND " + JSON.stringify(this.disconnectedDevice),
			);
		}
		if (
			this.serialnumber_to_router[services.name] != "" &&
			this.device_ip_address[services.name] == ""
		) {
			let deviceIP_info = {
				IP_add: services["addresses"][0],
				name: services.name,
			};
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 92,
				"INITIATED TO UPDATE IP ADDRESS IN ASYNC STORAGE " + JSON.stringify(deviceIP_info),
			);
			this.updateAsyncStorageData(deviceIP_info, services.name, 2);
			this.device_ip_address[services.name] = services["addresses"][0];
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 93,
				"UPDATED DEVICE SERIAL NO. AND IP ADDRESS " + JSON.stringify(this.device_ip_address),
			);
		}
	};
	mdnsError = (error) => {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 94,
			"ERROR OCCURED IN MDNS: " + JSON.stringify(error),
		);
		this.proceedCommunication();
	};
	mdnsStart = () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 95,
			"MDNS SCAN STARTED ",
		);
	};
	mdnsStop = () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 96,
			"MDNS SCAN STOPPED ",
		);
	};
	mdnsRescanTimeout = () => {
		if (this.disconnectedDevice.length) {
			// clearTimeout(this.mdns_rescan_timeout);
			this.mdns_rescan_timeout = setTimeout(() => {
				this.zeroconfinstance.off("resolved", this.resolved);
				this.zeroconfinstance.off("error", this.mdnsError);
				this.zeroconfinstance.off("start", this.mdnsStart);
				this.zeroconfinstance.off("stop", this.mdnsStop);
				this.zeroconfinstance.stop();
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 129,
					"INITIATING COMMUNICATION DUE TO MDNS RE-SCAN ",
				);
				this.proceedCommunication(BLE);
			}, MDNS_SCAN_TIME);
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 130,
				"NO DEVICE TO INITIATING MDNS RE-SCAN ",
			);
		}
	};
	mdnsMapping_function = (services) => {
		// this.disconnectedDevice?.forEach((element) => {
		//   if (
		//     services.hasOwnProperty(element) &&
		//     services[element].hasOwnProperty("addresses")
		//   )
		//   {
		//     this.mdns_MappedDevices.set(element, services[element]?.addresses[0]);
		//     this.remove_DevicefromConnectArray(element);
		//   } else
		//   {
		//     saveConsole(
		//       warnLog,
		//       JSFile,
		//       "Specified serial number not found in services",
		//       element
		//     );
		//   }
		// });
	};

	remove_DevicefromConnectArray = (serial_number) => {
		let index = this.disconnectedDevice.indexOf(serial_number);
		index !== -1
			? this.disconnectedDevice.splice(index, 1)
			: saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 131,
					"INVALID SERIAL NUMBER FOUND WHILE REMOVING DEVICE FROM CONNECT ARRAY " +
						serial_number +
						" DISCONNECTED ARRAY " +
						JSON.stringify(this.disconnectedDevice),
			  );
	};

	sendMessage_Localsocket = () => {
		if (this.mdns_MappedDevices) {
			const serial_number = this.mdns_MappedDevices.keys();
			for (const item of serial_number) {
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 132,
					"MDNS MAP DEVICE: " + JSON.stringify(this.mdns_MappedDevices) + " SERIAL NO. " + item,
				);
				this.search$.next({
					mode: MDNS,
					address: this.mdns_MappedDevices?.get(item),
					serial_no: item,
				});
			}
		}
	};

	//************************MDNS END***********************/

	proceedWIFICommunication = (step, info, ip) => {
		if (WIFI_AP_COMMUNICATION) {
			saveConsole(infoLog, JSFile, "PROCEED WIFI COMMUNICATION", step);
			switch (step) {
				case WIFI_COMMUNICATION.PERMISSONCHECK_WIFI:
					this.checkPermissions("WIFI");
					break;
				case WIFI_COMMUNICATION.CURRENT_CONNECTION:
					this.checkCurrentConnection();
					break;
				case WIFI_COMMUNICATION.SCAN:
					this.scanWiFiDevice(this.disconnectedDevice[0]);
					break;
				case WIFI_COMMUNICATION.CHECK_WIFI_STATUS:
					this.checkWiFiStatus(info);
					break;
				case WIFI_COMMUNICATION.CONNECT:
					this.connectWIFIDevice(info);
					break;
				case WIFI_COMMUNICATION.CONNECT_MANUALLY:
					this.connectWIFIDeviceManually(info);
					break;
				case WIFI_COMMUNICATION.GATEWAY:
					this.gateWay(info);
					break;
				case WIFI_COMMUNICATION.CREATE_SOCKET:
					// this.createClient(ip, this.deviceIdToDeviceName[info]);
					this.search$.next({
						mode: WIFI,
						address: ip,
						serial_no: this.deviceIdToDeviceName[info],
					});
					saveConsole(
						infoLog,
						JSFile,
						"CREATE CLIENT " + this.deviceIdToDeviceName,
						this.deviceIdToDeviceName[info] + info + ip,
					);
					break;
				case WIFI_COMMUNICATION.FAILURE:
					this.wifiCommunicationFailure();
					break;
			}
		} else {
			saveConsole(
				warnLog,
				JSFile,
				"WIFI AP COMMUNICATION IS CURRENTLY NOT ENABLED BUT TRYING ATTEMPT WHICH IS PROHIBITED " +
					step,
				info + ip,
			);
		}
	};

	checkCurrentConnection = () => {
		if (this.disconnectedDevice.length) {
			clearTimeout(this.wifiTimeOut);
			getCurrentSSID()
				.then(
					(SSID) => {
						saveConsole(infoLog, JSFile, "CURRENT SSID", SSID, this.disconnectedDevice);
						const intersection = this.disconnectedDevice.includes(SSID);
						if (intersection) {
							saveConsole(infoLog, JSFile, "WIFI IP", this.WiFiIP);
							if (this.WiFiIP) {
								this.proceedWIFICommunication(WIFI_COMMUNICATION.CREATE_SOCKET, SSID, this.WiFiIP);
							} else {
								this.proceedWIFICommunication(WIFI_COMMUNICATION.SCAN);
							}
						} else {
							this.proceedWIFICommunication(WIFI_COMMUNICATION.SCAN);
						}
					},
					(err) => {
						saveConsole(errorLog, JSFile, "ERROR IN checkCurrentConnection ", err);
						this.proceedWIFICommunication(WIFI_COMMUNICATION.SCAN);
					},
				)
				.catch((error) => {
					saveConsole(errorLog, JSFile, "ERROR IN checkCurrentConnection getCurrentSSID", error);
					this.proceedWIFICommunication(WIFI_COMMUNICATION.FAILURE);
				});
		}
	};
	scanWiFiDevice = (EXTENSION) => {
		if (this.disconnectedDevice.length) {
			saveConsole(infoLog, JSFile, "DISCONNECTED DEVICE IN SCAN", this.disconnectedDevice);
			if (Platform.OS === "android") {
				wrapperScanDeviceAPCommunication(EXTENSION)
					.then(
						(scanlist) => {
							saveConsole(infoLog, JSFile, "WIFI SCAN LIST" + scanlist, this.disconnectedDevice);
							const intersection = scanlist.filter((element) =>
								this.disconnectedDevice.includes(element),
							);
							saveConsole(infoLog, JSFile, "INTERSECTION", intersection);
							if (intersection.length)
								this.proceedWIFICommunication(WIFI_COMMUNICATION.CHECK_WIFI_STATUS, intersection[0]);
							else this.proceedWIFICommunication(WIFI_COMMUNICATION.FAILURE);
						},
						(error) => {
							saveConsole(errorLog, JSFile, "ERROR IN SCAN WIFI DEVICE", error);
							this.proceedWIFICommunication(WIFI_COMMUNICATION.FAILURE);
						},
					)
					.catch((err) => {
						saveConsole(
							errorLog,
							JSFile,
							"ERROR IN SCAN WIFI DEVICE wrapperScanDeviceAPCommunication",
							err,
						);
					});
			} else {
				clearTimeout(this.wifiTimeOut);
				this.wifiTimeOut = setTimeout(() => {
					this.proceedWIFICommunication(WIFI_COMMUNICATION.CHECK_WIFI_STATUS, EXTENSION);
				}, 5000);
			}
		}
	};

	connectWIFIDevice = (SSID) => {
		if (this.disconnectedDevice.length) {
			wrapperConnectToAPCommunication(SSID, DEVICE_WIFI_PASSWORD, 5000)
				.then((connectionStatus) => {
					if (connectionStatus) {
						saveConsole(infoLog, JSFile, "connectWIFIDevice CONNECTION STATUS", connectionStatus);
						this.proceedWIFICommunication(WIFI_COMMUNICATION.GATEWAY, SSID);
					} else {
						saveConsole(
							warnLog,
							JSFile,
							"connectWIFIDevice CONNECTION STATUS FALSE",
							connectionStatus,
						);
					}
				})
				.catch((err) => {
					saveConsole(errorLog, JSFile, "WIFI CONNECT FAILURE", err);
					this.proceedWIFICommunication(WIFI_COMMUNICATION.CONNECT_MANUALLY, SSID);
				});
		}
	};
	connectWIFIDeviceManually = (SSID) => {
		if (this.disconnectedDevice.length && SSID != undefined) {
			const PAIRING_WIFI_PASSWORD = "mypassword";
			showAlert(
				"Please Connect Manually",
				`Connect To ${SSID} manually using the password ${PAIRING_WIFI_PASSWORD} in the app settings. After connecting return back to app`,
			)
				.then(
					(value) => {
						saveConsole(value);
						if (value) {
							goToWifiSettings();
							clearTimeout(this.wifiTimeOut);
							this.wifiTimeOut = setTimeout(() => {
								this.proceedWIFICommunication(WIFI_COMMUNICATION.PERMISSONCHECK_WIFI);
							}, 10000);
						}
					},
					(err) => {
						saveConsole(errorLog, JSFile, "CAN'T CONNECT WITH WIFI ");
					},
				)
				.catch((err) => {
					saveConsole(errorLog, JSFile, "ERROR IN TURN ON WIFI ALERT", err);
				});
		}
	};

	checkWiFiStatus = async (SSID) => {
		if (this.disconnectedDevice.length) {
			saveConsole(infoLog, JSFile, "CHECK WIFI TURN ON", SSID);
			checkWifiTurnON()
				.then(
					(wifiState) => {
						saveConsole(infoLog, JSFile, "CHECK WIFI TURN ON STATE", wifiState);
						if (wifiState) {
							this.proceedWIFICommunication(WIFI_COMMUNICATION.CONNECT, SSID);
						} else {
							showAlert(
								Globalstrings.turnOnWifi,
								"Please Turn ON WiFI To Provide Connection To The Device",
							)
								.then(
									(value) => {
										saveConsole(value);
										if (value) {
											clearTimeout(this.wifiTimeOut);
											this.wifiTimeOut = setTimeout(() => {
												// this.proceedWIFICommunication(
												//   WIFI_COMMUNICATION.PERMISSONCHECK_WIFI
												// );
												this.proceedCommunication(USEBLE);
											}, 10000);
										}
									},
									(err) => {
										saveConsole(errorLog, JSFile, "NOT HAVING WIFI PERMISSION");
									},
								)
								.catch((err) => {
									saveConsole(errorLog, JSFile, "ERROR IN TURN ON WIFI ALERT", err);
								});
						}
					},
					(err) => {
						saveConsole(errorLog, JSFile, "ERROR IN checkWiFiStatus wifiState", err);
					},
				)
				.catch((error) => {
					saveConsole(errorLog, JSFile, "ERROR IN checkWiFiStatus", error);
				});
		}
	};

	gateWay = (SSID) => {
		if (this.disconnectedDevice.length) {
			deviceAccessPointIP()
				.then(
					(gateway) => {
						this.WiFiIP = gateway;
						this.proceedWIFICommunication(WIFI_COMMUNICATION.CREATE_SOCKET, SSID, gateway);
						this.remove_DevicefromConnectArray(this.deviceIdToDeviceName[SSID]);
					},
					(err) => {
						saveConsole(errorLog, JSFile, "ERROR IN deviceAccessPointIP gateway", err);
						this.proceedWIFICommunication(WIFI_COMMUNICATION.FAILURE, SSID);
					},
				)
				.catch((error) => {
					saveConsole(errorLog, JSFile, "ERROR IN deviceAccessPointIP", error);
				});
		}
	};
	createClient = (ipAddress, serial_number, interFace) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 97,
			"PARAMS AVAILABLE TO CREATE CLIENT, IP ADDRESS: " +
				ipAddress +
				" SERIAL NO: " +
				serial_number +
				" INTERFACE: " +
				interFace,
		);
		if (ipAddress) {
			wrapperCreateSocket(ipAddress, TCP_SOCKET_CREATION_TIME)
				.then(
					(client) => {
						if (this.deviceArray.includes(serial_number)) {
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.COMMUNICATION,
								MODULE_NUMBER.communication + 98,
								"SOCKET CREATED SUCCESSFUL FOR SERIAL NO: " + serial_number + " CLIENT: " + client,
							);
							client.id = serial_number;
							client["retry"] = 0;
							client["interface"] = interFace;
							var data = {};
							data.data = true;
							data.serial_no = serial_number;
							this.messageSendingStatus.set(serial_number, interFace);
							localsetConnectionFunc1(data);
							refreshMessgeStore(serial_number, "SOCKET");
							createLocalSocket_New(client, serial_number, this.socketClose);
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.COMMUNICATION,
								MODULE_NUMBER.communication + 99,
								"DEVICE TO CONNECT AFTER SOCKET CREATION " + JSON.stringify(this.disconnectedDevice),
							);
						} else {
							destroyParticularClient(serial_number);
						}
					},
					(err) => {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication + 100,
							"ERROR OCCURED WHILE CREATING SOCKET FOR SERIAL NO: " +
								serial_number +
								" " +
								JSON.stringify(err),
						);
						this.device_ip_address[serial_number] = "";
						let deviceIP_info = {
							IP_add: "",
							name: serial_number,
						};
						this.updateAsyncStorageData(deviceIP_info, serial_number, 2);
						if (this.ALLDEVICE?.length) {
							// saveConsole("proceed communication due to client error");
							if (this.deviceArray?.includes(serial_number)) {
								this.pushInDisconnectedDevice(serial_number);
								this.updateConnectionStatus(serial_number);
								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE.COMMUNICATION,
									MODULE_NUMBER.communication + 101,
									"PROCEED BLE COMMUNICATION DUE TO SOCKET ERROR FOR SERIAL NO: " +
										serial_number +
										" IP ADDRESS: " +
										ipAddress,
								);
								this.proceedCommunication(USEBLE);
							} else {
								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE.COMMUNICATION,
									MODULE_NUMBER.communication + 102,
									"DIDN'T RETRY CONNECTIVITY AS DEVICE AS DEVICE NOT FOUND IN DEVICE ARRAY: " +
										serial_number,
								);
							}
						} else {
							saveConsole(
								LOG_TYPE[1],
								JSFile,
								"CAN'T PROCEED COMMUNICATION FURTHER AS NO DEVICE FOUND IN COMMUNICATION: ",
								this.ALLDEVICE?.length,
							);
						}
					},
				)
				.catch((error) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 104,
						"ERROR OCCURED WHILE CREATING SOCKET FOR SERIAL NO: " +
							serial_number +
							" " +
							JSON.stringify(error),
					);
					this.device_ip_address[serial_number] = "";
					let deviceIP_info = {
						IP_add: "",
						name: serial_number,
					};
					this.updateAsyncStorageData(deviceIP_info, serial_number, 2);
					if (this.ALLDEVICE?.length) {
						// saveConsole("proceed communication due to client error");
						if (this.deviceArray?.includes(serial_number)) {
							this.pushInDisconnectedDevice(serial_number);
							this.updateConnectionStatus(serial_number);
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.COMMUNICATION,
								MODULE_NUMBER.communication + 101,
								"PROCEED BLE COMMUNICATION DUE TO SOCKET ERROR FOR SERIAL NO: " +
									serial_number +
									" IP ADDRESS: " +
									ipAddress,
							);
							this.proceedCommunication(USEBLE);
						} else {
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.COMMUNICATION,
								MODULE_NUMBER.communication + 102,
								"DIDN'T RETRY CONECTIVITY AS DEVICE NOT FOUND IN DEVICE ARRAY: " + serial_number,
							);
						}
					} else {
						saveConsole(
							infoLog,
							JSFile,
							"CAN'T PROCEED COMMUNICATION FURTHER AS NO DEVICE FOUND IN COMMUNICATION:",
							this.ALLDEVICE?.length,
						);
					}
				});
		} else {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 105,
				"IP ADDRESS NOT FOUND: " + serial_number,
			);
		}
	};
	socketClose = (remoteAddress, serial_number) => {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 106,
			"CLIENT SOCKET CLOSED PROCEEDING TO RETRY FOR SERIAL NO: " +
				serial_number +
				" WITH ADDRESS: " +
				remoteAddress,
		);
		if (this.ALLDEVICE?.length) {
			if (this.deviceArray?.includes(serial_number)) {
				this.pushInDisconnectedDevice(serial_number);
				this.updateConnectionStatus(serial_number);
				this.proceedCommunication(USEBLE);
			} else {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 107,
					"DIDN'T RETRY CONNECTIVITY AS DEVICE NOT FOUND IN DEVICE ARRAY: " + serial_number,
				);
			}
		} else {
			// saveConsole(infoLog, JSFile, "no device in alldevice of communication", this.ALLDEVICE?.length);
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 108,
				"CAN'T PROCEED COMMUNICATION FURTHER AS NO DEVICE FOUND IN COMMUNIATION: " +
					this.ALLDEVICE?.length,
			);
		}
	};
	wifiCommunicationFailure = () => {
		clearTimeout(this.wifiTimeOut);
		this.wifiTimeOut = setTimeout(() => {
			// this.proceedWIFICommunication(WIFI_COMMUNICATION.CURRENT_CONNECTION);
			this.proceedCommunication(USEBLE);
		}, 10000);
	};
	updateConnectionStatus = (serial) => {
		this.connectionStatus.set(serial, false);
		this.messageSendingStatus.set(serial, false);
	};
	pushInDisconnectedDevice = (serial_number) => {
		if (!this.disconnectedDevice.includes(serial_number) && serial_number != undefined) {
			this.disconnectedDevice.push(serial_number);
		}
	};
	updateCommunicationAlldevice = (alldevice) => {
		this.ALLDEVICE = alldevice;
	};
	updateRouterStatus = () => {
		// addDevice_toConnectArray
		this.addDevice_toConnectArray();
	};
	updateAsyncStorageData = async (data, deviceId, type) => {
		let source = {};
		if (type == 1 && deviceId && data.mac) {
			source = {
				serial_no: deviceId,
				updateblemac: data.mac,
			};
		}
		if (type == 2 && deviceId) {
			source = {
				serial_no: deviceId,
				IP_add: data.IP_add,
			};
		}
		EventEmitter.emit("alldeviceUpdate", source);
	};
	// addConnection = async () =>{

	// }
	//before implementing addconnection message store must be dropped in remove connection
	removeConnection = async (serial_Number) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.COMMUNICATION,
			MODULE_NUMBER.communication + 109,
			"REMOVE CONNECTION TRIGGERED FOR SERIAL NO: " + serial_Number,
		);
		if (this.ALLDEVICE.length > 1) {
			let index = this.disconnectedDevice.indexOf(serial_Number);
			if (index > -1) {
				this.disconnectedDevice.splice(index, 1);
			} else {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 110,
					"THE GIVEN SERIAL NUMBER IS NOT FOUND IN DISCONNECTED DEVICE OF COMMUNICATION " +
						JSON.stringify(this.disconnectedDevice),
				);
			}
			index = this.deviceArray.indexOf(serial_Number);
			if (index > -1) {
				this.deviceArray.splice(index, 1);
				// updateServerConnection(true, this.deviceArray);
				socketio_allowToListenFunc(true);
			} else {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 111,
					"THE GIVEN SERIAL NUMBER IS NOT FOUND IN DISCONNECTED DEVICE OF COMMUNICATION, INDEX " +
						index +
						" CURRENT DEVICE ARRAY: " +
						JSON.stringify(this.deviceArray),
				);
			}
			index = this.BLEConnectAccess.indexOf(serial_Number);
			if (index > -1) {
				this.BLEConnectAccess.splice(index, 1);
			} else {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 112,
					"COULDN'T POP BLE CONNECT API ACCESS, SINCE SERIAL NO. ALREADY PRESENT IN BLE CONNECT ACCESS, SERIAL NO: " +
						serial_Number +
						" CURRENT BLE ACCESS " +
						JSON.stringify(this.BLEConnectAccess),
				);
			}
			index = this.ALLDEVICE?.findIndex((device) => device.serial_no == serial_Number);
			if (index > -1) {
				this.ALLDEVICE.splice(index, 1);
				//client disconnect
				await destroyParticularClient(serial_Number);
				//ble disconnect
				await this.destroyParticularBLEDevice(serial_Number);
				// socket.io disconnect with problems
				socketioEmit_Events(serial_Number, "9");
				// clearing the present variables
				this.connectionStatus.delete(serial_Number);
				this.messageSendingStatus.delete(serial_Number);
				// bleMacAddressToDeviceName
				await this.addDevice_toConnectArray();
			} else {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 113,
					"THE GIVEN SERIAL NO. IS NOT FOUND IN this.ALLDEVICE OF COOMUNICATION " +
						" ALL DEVICE " +
						this.ALLDEVICE,
				);
			}
		} else {
			this.demolishConnection();
		}
	};

	destroyParticularBLEDevice = async (serial_Number) => {
		//Security disconnection.....||
		let mac = "";
		setConnection_securityDetails(
			{
				serial_Number: serial_Number,
				randomNumber: false,
				securityStatus: false,
			},
			0,
		);
		await RetryMsg_Timer.destroySpecific_deviceTimer(serial_Number);
		const iterator1 = this.bleMacAddressToDeviceName.keys();
		for (const item of iterator1) {
			// saveConsole(item);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 114,
				"SERIAL NO. OF REMOVE DEVICE " + serial_Number,
			);
			if (this.bleMacAddressToDeviceName.get(item) == serial_Number) {
				try {
					mac = item;
					this.bleMacAddressToDeviceName.delete(item);
					delete this.deviceBLEMacAddresses[serial_Number];
					// can clear all the required data for particualr device
				} catch (error) {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.COMMUNICATION,
						MODULE_NUMBER.communication + 115,
						"ERROR OCCURED WHILE DESTROYING COMMUNICATION OF PARTICULAR DEVICE",
						error,
					);
				}
				var data = {};
				data.data = false;
				data.serial_no = serial_Number;
				// saveConsole(infoLog, JSFile, data, serial_Number);
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication + 116,
					"BLE CONNECTION CLOSED TRIGGERED " + JSON.stringify(data),
				);
				localsetConnectionFunc1(data);
				break;
			}
		}
		if (mac === "") {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE.COMMUNICATION,
				MODULE_NUMBER.communication + 117,
				"MAC ADDRESS NOT FOUND FOR SERIAL NO: " + serial_Number + " MAC: " + mac,
			);
		} else {
			await disconnect_Bluetooth(mac);
		}
	};
	/**
	 *
	 * @param {string} serial_number , any valid serial number
	 * @param {number} addOrremove , 0 for remove and 1 for adding
	 */
	BLEConnectAPIAccess = (serial_number, addOrremove) => {
		if (Platform.OS === "android") {
			if (this.deviceArray?.includes(serial_number)) {
				if (addOrremove) {
					if (!this.BLEConnectAccess?.includes(serial_number)) {
						this.BLEConnectAccess.push(serial_number);
					} else {
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication +
								118 +
								"COULDN'T PUSH IN BLE CONNECT API ACCESS, SINCE SERIAL NO. ALREADY PRESENT IN BLEConnectAPIAccess" +
								serial_number,
							JSON.stringify(this.BLEConnectAccess),
						);
					}
				} else {
					let index = this.BLEConnectAccess.indexOf(serial_number);
					if (index != -1) {
						this.BLEConnectAccess.splice(index, 1);
					} else {
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE.COMMUNICATION,
							MODULE_NUMBER.communication +
								119 +
								"COULDN'T POP IN BLE CONNECT API ACCESS, SINCE SERIAL NO. IS NOT IN BLEConnectAPIAccess" +
								serial_number,
							JSON.stringify(this.BLEConnectAccess),
						);
					}
				}
			} else {
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE.COMMUNICATION,
					MODULE_NUMBER.communication +
						120 +
						"COULDN't PUSH IN BLE CONNECT API ACCESS, SINCE SERIAL NUMBER NOT PRESENT IN DEVICE ARRAY" +
						serial_number,
					JSON.stringify(this.deviceArray),
				);
			}
		}
	};
}

const handler = new CreateConnection();
export default handler;
