// NEW PAIRING CODE INTIALIZATION..............................................!!!!!!

import React from "react";
import {
	Bluetooth_initate,
	scanTimeout,
	connectTimeout,
	bluetooth_Pairing_Abort,
	Blutooth_intiateListerner,
	disconnect_Bluetooth,
	Bluetooth_removeListener,
	enable_Bluetooth,
	clearBlutooth_manager,
	abortController,
	initalize_abortValue,
	wrapperBluetooth_connect0,
	wrapperscanBLEManager0,
	scanBLEManager,
	currentBLEState,
	goToBLESettings,
} from "../Worker_module/Bluetooth_manager";
import { openSettings } from "react-native-permissions";

import { SafeAreaView, View, Text, Platform, AppState, Image } from "react-native";
import {
	ios_localNetworkPermission,
	prePermissionCheck,
	airPlaneTurnOFF,
	locationPermission,
	TurnONLocation,
	BlePermission,
	AlertFunction,
	storeCurrentGeoLocation,
} from "../helper/permission";
import Entypo from "react-native-vector-icons/Entypo";
import WifiManager from "react-native-wifi-reborn";
import BlinkingPrompt from "../components/blinkingPromptAddDevice";
import EventEmitter from "react-native-eventemitter";
import { RetryPairingScreen } from "../components/RetryPairingScreen";
import { wifiEnabledCheck, goToWifiSettings, goToSettings } from "../helper/wifiHelper";
import {
	checkWifiTurnON,
	wrapperScanDeviceAP,
	wrapperConnectToAP,
	wrapperDeviceAccessPointIP,
	wrapperManualConnectedSSID,
	showAlert,
	wifi_Pairing_Abort,
	getCurrentIPAddress,
} from "../Worker_module/Wifi_manager";
import ActionSheet from "react-native-action-sheet";
import TimerComponent from "../components/TimerComponent";
import { startSmartConfig, stopSmartConfig } from "../Worker_module/SmartConfig_manager";
import ConnectionHandler from "../Communication_Module/establish_Communication";
//***************************Dependent Module change for multi product*********************//
import {
	SETUP,
	SETUPNEW,
	BLE,
	WIFI,
	BLE_PAIRING,
	WIFI_PAIRING,
	PAIRING_FAILURE,
	PAIRING_SUCCESS,
	TOTAL_PAIRING_SECONDS,
	TIMING_INTERVAL,
	SMART_CONFIG_TIMEOUT,
	PAIRING_WIFI_PASSWORD,
	MANUAL_ACTIONS,
	ROUTER_AUTO_CONNECT_TIME,
	DEVICE_AP_SSID,
	WIFI_CONNECT_CONFIG,
	CLEAN_UP,
	BLE_CONNECT_CONFIG,
	MODE,
	SMART_CONFIG_TIMEOUT_WR,
	SERVER_PORT,
	PAIRING_PERMISSION,
	ROUTER,
	PAIRING_MODE,
	BLE_DEVICE_NAME,
	ANDROID_VERSION_AUTOMATIC_TURN_ON_BLE,
} from "../config/pairingConfig";
import { toastShow } from "../../screenComponents/All_toast";
import { AuthContext } from "../../../Store/context";
import {
	getConnectionSuccess,
	getcrediantial,
	getDeviceLocation,
	getFactoryDefault,
	getRouterIp,
	setcrediantial,
	setDeviceLocation,
	setRouterIp,
	setSecurity_context,
	device_config_availbilty,
} from "@packages/shared";
import { saveConsole } from "@packages/shared";
import {
	APP_NAME,
	height,
	PRIMARY,
	PRIMARY_COLOR,
	SECONDARY,
	width,
} from "../../../config/theme";
import LocalStrings from "../../../config/localization";
import LottiComponent from "../components/lottiComponent";
import { ADDDEVICE_ANIMATION_FILTERS, ADDDEVICE_ANIMATION_PATH } from "../config/lottiConfig";
import {
	CreateTcp_WifiConnection,
	sendBLEPairingMessages,
	serverSocket,
	closeServerSocket,
	clientInstance,
	messageTimeout,
	serverSocketManager,
	updateAllowClient,
	updateAllowMessageToDevice,
	updateAssociateDeviceInPairing,
} from "./localSocket";
import { PRODUCT_TYPE } from "../../../constants";
import Globalstrings from "../../Localisation/Localisation";
import { SERVICE_UUID, setDeviceMTU } from "../config/bleConfiguration";
import {
	CONSOLE_MODE,
	DEFAULT_DEVICENAME,
	LOG_TYPE,
	MODULE_NUMBER,
	THREE_PHASE,
} from "../../commonConfiguration/commonConstants";
import { elementProps } from "../../../helper/elementid";
var foreground = 0;
var pairingEstablishConnection = false;
var nullPasswordyesNo = false;
export var Ssid;
export var Password;
const infoLog = "[info] ";
const errorLog = "[err ] ";
const warnLog = "[warn ] ";
const js = "addNewDevice";
import KeepAwake from "react-native-keep-awake";
import DialogService from "../../Component_Layer/DialogBox/popUpClass";
import { connect } from "react-redux";
import { FONT_FAMILY_REGULAR } from "../../common_constants";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { hasEmoji } from "../../Utility_Layer/helperFunction";

class AddNewDevice extends React.Component {
	// cosole.
	static contextType = AuthContext;
	constructor(props) {
		super(props);
		EventEmitter.on("pairingSuccessful", this.pairSuccessfull);
		EventEmitter.on("pairingFail", this.pairingFail);
		EventEmitter.on("infopanelstate", this.infopanelstate);
		EventEmitter.on("pairingProcess", this.pairingProcess);
		EventEmitter.on("exitAlertCrt", this.exitAlertCrt);
		this.state = {
			performanceT1: performance.now() / 1000,
			deviceid: "",
			status: "",
			blinkingPrompt: false,
			ssid: "",
			Password: "",
			bssid: "",
			pairingType: false,
			routerPopupVisible: false,
			wifiFrequency: null,
			checkbox: false,
			retry: false,
			mins: 2,
			secs: 59,
			nullPassword: false,
			infopanel: Globalstrings.PleaseDonLockOrPutYourMobileInTheBackgroundWhilePairing,
			Isshow: false,
			// Isalert: false,
			wifiAttempt: 0,
			deviceAPName: "",
			nullPassIsTrue: false,
			routerExist: false,
			delayData: null,
			assoDevice: [],
			allBleMac: [],
		};
		this.timerRef = React.createRef();
		this.animationRef = React.createRef();
	}
	BLE_state = false;
	Wifi_state = false;
	//INTIALLY CALLS FROM ENTERING THIS PAGE
	async componentDidMount() {
		const { loginState } = this.context;
		const { associative_devices } = loginState;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 0,
			"ENTERING PAIRING SCREEN " + associative_devices
		);
		pairingEstablishConnection = false;
		await ConnectionHandler.demolishConnection();
		this.listenAppStateKeepAwake();
		initalize_abortValue(0);
		setcrediantial("", "");
		this.prePairingSetupNEW(SETUPNEW.SHOW_BLINKING_PROMPT);
		updateAllowMessageToDevice(true);
		wifi_Pairing_Abort ? clearTimeout(wifi_Pairing_Abort) : null;
		this.setState({ assoDevice: associative_devices });
		updateAssociateDeviceInPairing(associative_devices);
		let filteredBleMac = associative_devices?.reduce((sum, assodev) => {
			sum.push(assodev.BLE_mac.toLowerCase());
			return sum;
		}, []);
		this.setState({ allBleMac: filteredBleMac });
	}

	componentDidUpdate(prevProps, prevState) {
		if (this.state.Isshow && prevState.Isshow !== this.state.Isshow) {
			DialogService.show({
				model: 3,
				title: !this.state.delayData ? Globalstrings.ExitPairing : Globalstrings.alert,
				desc: !this.state.delayData
					? Globalstrings.AreYouSureDoYouWantToExitPairingPopUp
					: Globalstrings.pairingProcess,
				but1Text: !this.state.delayData ? Globalstrings.cancel : undefined,
				but2Text: !this.state.delayData ? Globalstrings.ok : undefined,
				but1Func: this.closePopUp,
				but2Func: this.cancelPairing,
			});
		}
	}

	prePairingSetupNEW = (step) => {
		switch (step) {
			case SETUPNEW.SHOW_BLINKING_PROMPT:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 3,
					"PREPAIRING SETUP STEP-" + step + " SHOW BLINKING PROMPT"
				);
				this.showBlinkingPrompt();
				break;
			case SETUPNEW.PERMISSIONS:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 4,
					"PREPAIRING STEP- " + step + " VERIFIYING PERMISSIONS"
				);
				this.permissionCheck(PAIRING_PERMISSION.AIRPLANE_TURN_OFF);
				this.proceedToPairing();
				break;
			case SETUPNEW.TURN_ON_BLE:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 25,
					"PREPAIRING STEP- " + step + " BLE STATUS CHECK"
				);
				this.turnOnBLEWithUserPermission();
				break;
			case SETUPNEW.TURN_ON_WIFI:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 35,
					"PREPAIRING STEP- " + step + " WIFI STATUS CHECK"
				);
				this.turnOnWiFiInPrePermission();
				break;
			case SETUPNEW.ROURT_CHECK:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 40,
					"PREPAIRING STEP- " + step + " WIFI ROUTER STATUS"
				);
				this.routerExistCheckNew();
				break;
			case SETUPNEW.PAIRING_DECIDER:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 45,
					"PREPAIRING STEP- " + step + " PROCEED PAIRING DECIDER "
				);
				this.pairingDecider();
				break;
			default:
				saveConsole(
					LOG_TYPE[3],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 46,
					"Error in PREPAIRING STEP- " + step + " NO MODE"
				);
		}
	};

	turnOnBLEWithUserPermission = async () => {
		// this.setState({ status: "TURN ON BLE" });
		if (Platform.OS === "android" && PAIRING_MODE.BLE) {
			currentBLEState().then((BLEState) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 27,
					"CURRENT BLE STATUS",
					BLEState
				);
				if (BLEState) {
					this.BLE_state = BLEState;
					this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 28,
						"PLATFORM VERSION CHECK TO TURN ON MANUALLY OR AUTO TURN ON",
						Platform.Version
					);
					if (Platform.Version < ANDROID_VERSION_AUTOMATIC_TURN_ON_BLE) {
						showAlert(
							Globalstrings.TurnOnBluetooth,
							LocalStrings.ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth
						).then(
							async () => {
								await enable_Bluetooth()
									.then((boolean) => {
										this.BLE_state = boolean;
										saveConsole(
											LOG_TYPE[0],
											CONSOLE_MODE.PAIRING,
											MODULE_NUMBER.pairing + 30,
											"BLE TURNED ON AUTOMATICALLY " + this.BLE_state
										);
										this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
									})
									.catch((error) => {
										saveConsole(
											LOG_TYPE[0],
											CONSOLE_MODE.PAIRING,
											MODULE_NUMBER.pairing + 30,
											"BLE AUTO TURN ON ERROR PROCEED MANUAL" + this.BLE_state + error
										);
										this.alertToTurnONBLE(Globalstrings.pairingAndroidBleCouldnTEnable);
									})
									.finally(() => {
										saveConsole(
											LOG_TYPE[0],
											CONSOLE_MODE.PAIRING,
											MODULE_NUMBER.pairing + 31,
											"BLE TURN ON PROCESS COMPLETED " + this.BLE_state
										);
									});
							},
							(err) => {
								saveConsole(
									LOG_TYPE[2],
									CONSOLE_MODE.PAIRING,
									MODULE_NUMBER.pairing + 32,
									"ERROR EXCEPTION IN NOT TURNING ON " + this.BLE_state
								);
								this.BLE_state = false;
								this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
							}
						);
					} else {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 33,
							"BLE AUTO TURN ON ERROR PROCEED MANUAL " + this.BLE_state
						);
						this.alertToTurnONBLE(Globalstrings.pairingAndroidBleEnable);
					}
				}
			});
		} else if (Platform.OS === "ios" && PAIRING_MODE.BLE) {
			// for IOS
			await enable_Bluetooth()
				.then((boolean) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 14,
						"CURRENT BLE STATUS ",
						boolean
					);
					this.BLE_state = boolean;
					if (this.BLE_state) {
						this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
					} else {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 33,
							"BLE AUTO TURN ON ERROR PROCEED MANUAL " + this.BLE_state
						);
						this.alertToTurnONBLE(Globalstrings.pairingIOSBleEnable);
					}
				})
				.catch(() => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 33,
						"BLE AUTO TURN ON ERROR PROCEED MANUAL " + this.BLE_state
					);
					this.alertToTurnONBLE(Globalstrings.pairingIOSBleEnable);
				});
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 34,
				" BLE MODE IS DISBLED IN PAIRING, SO NOT CHECKING BLE PERMISSION"
			);
			this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
		}
	};
	turnOnWiFiInPrePermission = async () => {
		if (PAIRING_MODE.WIFI) {
			checkWifiTurnON()
				.then((wifiState) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 36,
						"CHECK CURRENT WIFI STATUS "
					);
					if (wifiState) {
						this.Wifi_state = wifiState;
						this.prePairingSetupNEW(SETUPNEW.ROURT_CHECK);
					} else {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 37,
							"TURN ON WIFI MANUALLY"
						);
						this.alertToTurnONWifi();
					}
				})
				.catch((err) => {
					saveConsole(infoLog, js, "Error : error in turnOnWiFiInPrePermission", err);
				});
		} else {
			this.prePairingSetupNEW(SETUPNEW.ROURT_CHECK);
		}
	};
	wifiTurnONUsingSetting = false;
	alertToTurnONWifi = () => {
		showAlert(
			Globalstrings.turnOnWifi,
			Globalstrings.ByClickingOkButtonYouWillBeNavigatedToWifiSettingsWhereYouHaveToTurnONYourWifiAndReturnToTheApp
		)
			.then(
				(value) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 38,
						"AGREED TO TURN ON WIFI " + value
					);
					if (value) {
						this.wifiTurnONUsingSetting = true;
						goToWifiSettings();
					}
				},
				(err) => {
					this.Wifi_state = false;
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 39,
						"USER DENIED TO TURN ON WIFI  " + err
					);
					this.prePairingSetupNEW(SETUPNEW.ROURT_CHECK);
				}
			)
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 40,
					"ERROR IN WIFI TURN ON  " + err
				);
				this.prePairingSetupNEW(SETUPNEW.ROURT_CHECK);
			});
	};
	BLETurnONUsingSetting = false;
	alertToTurnONBLE = (contentAlert) => {
		showAlert(Globalstrings.TurnOnBluetooth, contentAlert)
			.then(
				(value) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 116,
						"user action on accepting BLE  " + value
					);
					if (value) {
						this.BLETurnONUsingSetting = true;
						if (Platform.OS === "ios") goToWifiSettings();
						else goToBLESettings();
					}
				},
				(err) => {
					this.BLE_state = false;
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 117,
						"Not having BLE Permission to turn on from user  " + err
					);
					this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
				}
			)
			.catch((err) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 118,
					"error in BLE Permission to turn on from user  " + err
				);
			});
	};
	permissionCheck = async (step) => {
		switch (step) {
			case PAIRING_PERMISSION.AIRPLANE_TURN_OFF:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 5,
					"PERMISSION CHECK STEP-" + step + " VERIFIYING AIRPLANE MODE"
				);
				this.checkAirPlaneMode();
				break;
			case PAIRING_PERMISSION.LOCATION:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 8,
					"PERMISSION CHECK STEP-" + step + " VERIFYING THE LOCATION"
				);
				this.checkLocationPermission();
				break;
			case PAIRING_PERMISSION.LOCATION_TURN_ON:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 11,
					"PERMISSION CHECK STEP-" + step + " TRYING TO TURN ON THE LOCATION"
				);
				this.TurnONLocationWithAlert();
				break;
			case PAIRING_PERMISSION.BLE:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 14,
					"PERMISSION CHECK STEP-" + step + " VERIFYING THE BLE PERMISSION"
				);
				this.checkBlePermission();
				storeCurrentGeoLocation();
				break;
			case PAIRING_PERMISSION.LOCAL_NETWORK:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 21,
					"PERMISSION CHECK STEP-" + step + " Verifying Network Permission "
				);
				this.checkLocalNetworkPermission();
				break;
			case PAIRING_PERMISSION.COMPLETE:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 24,
					"PERMISSION CHECK STEP-" + step + " PAIRING PERMISSION COMPLETED"
				);
				this.prePairingSetupNEW(SETUPNEW.TURN_ON_BLE);
				break;
			default:
				saveConsole(
					LOG_TYPE[3],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing,
					"ERROR DEFAULT IN PERMISSION",
					step
				);
		}
	};
	checkAirPlaneMode = async () => {
		airPlaneTurnOFF()
			.then((state) => {
				this.permissionCheck(PAIRING_PERMISSION.LOCATION);
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 7,
					"ERROR: AIRPLANE MODE IS DISABLED" + error
				);
				toastShow(Globalstrings.turnOFFAirplaneMode);
				this.forceExit();
			});
	};
	checkLocationPermission = async () => {
		locationPermission()
			.then((locationcheck) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 9,
					"LOCATION PERMISSION STATUS " + locationcheck
				);
				if (locationcheck == "granted") {
					this.permissionCheck(PAIRING_PERMISSION.LOCATION_TURN_ON);
				}
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 10,
					"Error : Location status is disabled" + error
				);
				if (Platform.OS === "android") {
					if (Platform.Version > 30) {
						AlertFunction(
							"Location Services",
							`Allow location permission for the ${APP_NAME} to proceed further. It can be enabled by App info > Permissions > Location > Allow Location > Precise Location`
						);
					} else {
						AlertFunction(
							"Location Services",
							`Allow location permission for the ${APP_NAME} to proceed further. It can be enabled by App info > Permissions > Location > Allow Location`
						);
					}
				} else {
					AlertFunction(
						"Location Services",
						`Allow location permission for the ${APP_NAME} to proceed further. It can be enabled by APP SETTINGS > PRIVACY & SECURITY > LOCATION SERVICE > ${APP_NAME} > WHILE USING THE APP & PRECISE LOCATION`
					);
				}
				this.forceExit();
			});
	};
	TurnONLocationWithAlert = async () => {
		TurnONLocation()
			.then((locationState) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 12,
					"TURNED ON LOCATION" + locationState
				);
				if (locationState) {
					this.permissionCheck(PAIRING_PERMISSION.BLE);
				}
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 13,
					"ERROR: TURN ON THE LOCATION " + JSON.stringify(error)
				);
				if (error.message == "denied") {
					toastShow(Globalstrings.turnOnLocation);
					this.forceExit();
				} else if (error.message == "Turn ON Manually") {
					toastShow(Globalstrings.turnOnLocation);
					this.forceExit();
					// show him to give permission manually
				} else {
				}
			});
	};
	checkBlePermission = async () => {
		if (PAIRING_MODE.BLE) {
			BlePermission()
				.then((BlePermState) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 15,
						"BLE PERMISSION STATUS " + BlePermState
					);
					if (BlePermState == "granted") {
						this.permissionCheck(PAIRING_PERMISSION.LOCAL_NETWORK);
					}
				})
				.catch((error) => {
					// saveConsole( errorLog, js, "checkBlePermission", error );
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 16,
						"BLE PERMISSION NOT ENABLED REASON: " + error
					);
					if (error == "denied") {
						toastShow(Globalstrings.turnOnBLE);
						this.forceExit();
					} else if (error == "blocked") {
						if (Platform.OS == "android") {
							AlertFunction(
								"Allow Bluetooth Permission",
								"App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under APP INFO > PERMISSIONS > NEARBY DEVICES > ALLOW"
							);
						} else {
							AlertFunction(
								"Allow Bluetooth Permission",
								`App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under SETTINGS > PRIVACY & SECURITY > BUETOOTH > ${APP_NAME} `
							);
						}
						this.forceExit();
					} else if (error == "unavailable" && Platform.OS == "ios") {
						// toastShow("Please Provide Bluetooth Permission And Proceed Pairing")
						this.permissionCheck(PAIRING_PERMISSION.LOCAL_NETWORK);
					} else {
						// show him to give permission manually
						if (Platform.OS == "android") {
							AlertFunction(
								"Allow Bluetooth Permission",
								"App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under APP INFO > PERMISSIONS > NEARBY DEVICES > ALLOW"
							);
						} else {
							AlertFunction(
								"Allow Bluetooth Permission",
								`App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under SETTINGS > PRIVACY & SECURITY > BUETOOTH > ${APP_NAME} `
							);
						}
						this.forceExit();
					}
					// this.forceExit()
				});
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 20,
				"BLE MODE IS DISBLED IN PAIRING, SO NOT CHECKING BLE PERMISSION"
			);
			this.permissionCheck(PAIRING_PERMISSION.LOCAL_NETWORK);
		}
	};
	checkLocalNetworkPermission = async () => {
		if (PAIRING_MODE.WIFI) {
			ios_localNetworkPermission().then((locNetPerm) => {
				if (locNetPerm) {
					this.permissionCheck(PAIRING_PERMISSION.COMPLETE);
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 22,
						"ERROR IN LOCAL NETWORK PERMISSION FOR IOS " + error
					);
					AlertFunction(
						"Local Network Access Permission",
						"Please allow local Network access permission from settings for connecting with devices"
					);
					this.forceExit();
				}
			});
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 23,
				"LOCAL NETWORK PERMISSINO IS NOT REQUIRED AS WIFI PAIRING MODE IS TURNED OFF"
			);
			this.permissionCheck(PAIRING_PERMISSION.COMPLETE);
		}
	};

	renderIcon = () => {
		return <Entypo name="info-with-circle" size={20} color={SECONDARY} />;
	};

	renderImage = () => {
		return (
			<Image
				source={require("../../../Application_Configuration_Modules/commonAssets/images/ios_wifiRouter_image.png")}
				style={{ width: width * 0.8, height: height * 0.2, objectFit: "contain" }}
			/>
		);
	};

	pairingAbstract = () => {
		switch (PRODUCT_TYPE) {
			case "5":
				toastShow(Globalstrings.cantproceedwithoutrouter);
				this.forceExitCallback();
				return;
			default:
				break;
		}
	};

	routerExistCheckNew = async () => {
		if (PAIRING_MODE.ROUTER) {
			wifiEnabledCheck()
				.then(
					(wifiInfo) => {
						if (wifiInfo && !wifiInfo.ssid.startsWith(DEVICE_AP_SSID)) {
							this.setState({
								routerPopupVisible: true,
								ssid: wifiInfo.ssid,
								bssid: wifiInfo.bssid,
								// status:"Router " + wifiInfo.ssid + " found successfull",
								wifiFrequency: parseInt(wifiInfo.wifiFrequency),
							});
							const hasEmojiInSSID = hasEmoji(wifiInfo.ssid) || hasEmoji(wifiInfo.bssid);

							// if (
							// 	this.state.wifiFrequency === 5 ||
							// 	this.state.ssid.includes("5G") ||
							// 	this.state.ssid.includes("5g")
							// ) {
							// 	if (Platform.OS == "ios") {
							// 		DialogService.show({
							// 			model: 3,
							// 			title: Globalstrings.WifiNotSupportedSwitchWifi,
							// 			desc:
							// 				Globalstrings.YourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinue,
							// 			but1Text: Globalstrings.cancel,
							// 			but2Text: Globalstrings.settings,
							// 			but1Func: this.routerCancelButton,
							// 			but2Func: this.goToSettings,
							// 		});
							// 	} else {
							// 		DialogService.show({
							// 			model: 5,
							// 			title: Globalstrings.WifiNotSupportedSwitchWifi,

							// 			desc:
							// 				Globalstrings.YourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinue,
							// 			icon: this.renderIcon(),
							// 			iconText:
							// 				PRODUCT_TYPE == 5 ? Globalstrings.wifiCOnnectDescP5 : Globalstrings.wifiCOnnectDesc,
							// 			but2Text: Globalstrings.cancel,
							// 			but2Func: this.routerCancelButton,
							// 		});
							// 	}
							// } else {
							if (!hasEmojiInSSID) {
								DialogService.show({
									model: Platform.OS === "android" ? 1 : 2,
									title: Globalstrings.toProvideInternet,
									desc: this.state.ssid,
									input2Plac: Globalstrings.enterPassword,
									input2Value: this.state.Password,
									image: this.renderImage(),
									but1Text: "Cancel",
									but2Text: "Enter",
									checkBoxText: "Show Password",
									input2Func: null,
									icon: this.renderIcon(),
									iconText:
										PRODUCT_TYPE == 5 ? Globalstrings.wifiCOnnectDescP5 : Globalstrings.wifiCOnnectDesc,
									but1Func: this.routerCancelButton,
									but2Func: this.routerPassword,
								});
							} else {
								DialogService.show({
									model: 3,
									title: "Unable to connect",
									desc:
										"Wi-Fi networks with emoji names are not supported. Please rename the Wi-Fi network and try again.",
									but2Text: Globalstrings.ok,
									but2Func: this.routerCancelButton,
								});
							}

							// }
						} else {
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.PAIRING,
								MODULE_NUMBER.pairing + 42,
								"WIFI SSID IS NOT OUR ROUTER SSID"
							);
							// if (PRODUCT_TYPE == "5") {
							// 	this.pairingAbstract();
							// } else {
							// 	this.pairingAbstract();

							this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
							// }
						}
					},
					(err) => {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 43,
							"ERROR IN WIFI ROUTER CHECK " + err
						);
						if (err == "turnOnPrecise") {
							AlertFunction(
								"Turn on precise location",
								`Allow precise location for the ${APP_NAME}, It can enable by LOCATION > PRECISE LOCATION`
							);
							this.forceExit();
						} else {
							// this.pairingAbstract();
							this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
						}
					}
				)
				.catch((error) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 45,
						"ERROR EXCEPTION IN WIFI ROUTER " + error
					);
					this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
				});
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 46,
				"WIFI ROUTER CHECK IS DISABLED IN PAIRING"
			);
			// this.pairingAbstract();
			this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
		}
	};
	isPairingStarted = false;
	pairingDecider = async () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 47,
			"PAIRING STATUS" +
				"BLE STATE " +
				this.BLE_state +
				" WIFI STATE " +
				this.Wifi_state +
				"PAIRING STATE " +
				this.isPairingStarted
		);
		if (this.BLE_state) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 48,
				"PROCEED BLE PAIRING"
			);
			this.proceedBLEPairing(BLE_PAIRING.TURN_ON_BLE);
			this.isPairingStarted = true;
		} else {
			currentBLEState().then((BLEState) => {
				if (BLEState) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 48,
						"ATTEMPTING BLE PAIRING"
					);
					this.proceedBLEPairing(BLE_PAIRING.TURN_ON_BLE);
					this.isPairingStarted = true;
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 49,
						"CANT PROCEED BLE AS ITS DISABLED BY USER " + BLEState
					);
				}
				this.BLE_state = BLEState;
			});
		}
		if (this.Wifi_state) {
			if (PAIRING_MODE.ROUTER) {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 50,
					"ATTEMPTING SMART CONFIG MODE PAIRING"
				);
				this.proceedWIFIPairing(WIFI_PAIRING.TRY_SMARTCONFIG);
			} else {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 51,
					"ATTEMPTING WIFI MODE PAIRING"
				);
				this.proceedWIFIPairing(WIFI_PAIRING.SEARCH_AP);
			}
			this.isPairingStarted = true;
		} else {
			try {
				let wifiState = await checkWifiTurnON();
				if (wifiState) {
					this.isPairingStarted = true;
					if (PAIRING_MODE.ROUTER) {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 50,
							"ATTEMPTING SMART CONFIG MODE PAIRING"
						);
						this.proceedWIFIPairing(WIFI_PAIRING.TRY_SMARTCONFIG);
					} else {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 51,
							"ATTEMPTING WIFI MODE PAIRING"
						);
						this.proceedWIFIPairing(WIFI_PAIRING.SEARCH_AP);
					}
					this.Wifi_state = true;
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 54,
						"CANT PROCEED WIFI AS ITS DISABLED "
					);
				}
			} catch (error) {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 55,
					"ERROR IN WIFI CHECK STATUS ",
					err
				);
			}
		}
		if (this.isPairingStarted) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 56,
				"PAIRING TIMER STARTED"
			);
			this.startTheTimer();
			if (PRODUCT_TYPE != "5") {
				if (this.BLE_state && !this.Wifi_state) {
					toastShow(Globalstrings.PairingInBle);
				}
			}
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 57,
				"EXITING AS NEITHER WIFI NOR BLE IS AVAILABLE"
			);
			toastShow(Globalstrings.turnOnBLEorWifi);
			this.forceExit();
		}
	};
	proceedBLEPairing = (step) => {
		switch (step) {
			case BLE_PAIRING.CHECK_PERMISSIONS:
				this.checkPermissions();
				break;
			case BLE_PAIRING.TURN_ON_BLE:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 58,
					"PAIRING VIA BLE STEP- " + step + " BLE STATUS CHECK"
				);
				this.turnOnBLE();
				break;
			case BLE_PAIRING.SCAN_BLE:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 59,
					"PAIRING VIA BLE STEP- " + step + " SCAN NEARBY BLE DEVICES"
				);
				this.scanBLEDevice();
				break;
			case BLE_PAIRING.CONNECT_BLE:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 63,
					"PAIRING VIA BLE STEP- " + step + " TRYING TO CONNECT WITH DEVICE"
				);
				this.connectBLEDevice();
				break;
			case BLE_PAIRING.SEND_BLE_MESSAGES:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 75,
					"PAIRING VIA BLE STEP- " + step + " INITIATE BLE MESSAGES"
				);
				this.sendBLEMessages();
				break;
			case PAIRING_SUCCESS: // Un wanted case
				this.pairSuccessfull();
				break;
			case PAIRING_FAILURE:
				this.pairingFail(false);
				break;
			case CLEAN_UP:
				this.cleanUp();
				break;
			default: //Clean UP
			//this.cleanUp()
		}
	};
	proceedWIFIPairing = (step) => {
		switch (step) {
			case WIFI_PAIRING.CHECK_PERMISSIONS:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 83,
					"PAIRING VIA WIFI STEP- " + step + " CHECK PERMISSIONS"
				);
				this.checkPermissions();
				break;
			case WIFI_PAIRING.TURN_ON_WIFI:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 84,
					"PAIRING VIA WIFI STEP- " + step + " TURN ON WIFI"
				);
				this.turnONWifi();
				break;
			case WIFI_PAIRING.TRY_SMARTCONFIG:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 85,
					"PAIRING VIA WIFI STEP- " + step + " TRYING SMART CONFIG MODE"
				);
				this.trySmartConfig();
				break;
			case WIFI_PAIRING.SEARCH_AP:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 94,
					"PAIRING VIA WIFI STEP- " + step + " TRYING TO SEARCH DEVICE AP"
				);
				this.searchAP();
				break;
			case WIFI_PAIRING.CONNECT_AP:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 100,
					"PAIRING VIA WIFI STEP- " + step + " TRYING TO CONNECT WITH DEVICE AP"
				);
				this.connectAP();
				break;
			case WIFI_PAIRING.CONNECT_MANUAL_AP:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 101,
					"PAIRING VIA WIFI STEP- " + step + " TRYING TO CONNECT WITH MANUAL DEVICE AP"
				);
				this.connectManualAP();
				break;
			case WIFI_PAIRING.CHECK_MANUAL_CONNECTION:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 108,
					"PAIRING VIA WIFI STEP- " + step + " CHECKING WIFI CONNECTED TO DEVICE AP"
				);
				this.checkManualConnection();
				break;
			case WIFI_PAIRING.SEND_WIFI_MESSAGES:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 111,
					"PAIRING VIA WIFI STEP- " + step + " TRY TO START WIFI MESSAGES"
				);
				this.sendWifiMessages();
				break;
			case PAIRING_SUCCESS:
				this.pairSuccessfull();
				break;
			case PAIRING_FAILURE:
				this.pairingFail();
				break;
			case CLEAN_UP:
				this.cleanUp();
				break;
			default: //Clean UP
			//this.cleanUp()
		}
	};
	currentPairingType = false;
	pairingProcess = (step) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 69,
			"START TRASNFERRING PAIRING MESSAGES" + step + " PAIRING LOCK " + this.currentPairingType
		);
		if (!this.currentPairingType) {
			this.currentPairingType = step;
			this.setState({ pairingType: step });
			switch (step) {
				case BLE:
					this.proceedBLEPairing(BLE_PAIRING.SEND_BLE_MESSAGES);
					if (this.Wifi_state && PAIRING_MODE.ROUTER && this.state.routerExist) {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 70,
							"CLOSE SMART CONFIG AS BLE IS PRIORITIZED"
						);
						stopSmartConfig();
						closeServerSocket();
					}
					break;
				case ROUTER:
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 71,
						"MESSAGE TRANSFER IN SMART CONFIG MODE"
					);
					serverSocketManager();
					//stop BLE
					if (this.BLE_state && PAIRING_MODE.BLE) {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 72,
							"CLOSE BLE AS SMART CONFIG IS PRIORITIZED"
						);
						clearBlutooth_manager();
					}
					break;
				case WIFI:
					// currently not in use
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 73,
						"WIFI NOT IN USE"
					);
					break;
				default:
			}
		} else {
		}
	};

	showBlinkingPrompt = async () => {
		this.setState({
			blinkingPrompt: true,
			// status: "Showing Prompt Instructions",
		});
	};

	/**
	 * Handles Wifi Password and Null Password
	 */
	routerPassword = async (password) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 119,
			"ROUTER PASSWORD " + password + " " + nullPasswordyesNo
		);
		const hasEmojiInPassword = hasEmoji(password);
		if (hasEmojiInPassword) {
			return DialogService.show({
				model: 3,
				title: "Unable to connect",
				desc:
					"Wi-Fi networks with emoji passwords are not supported. Please change the Wi-Fi password and try again.",
				but2Text: Globalstrings.ok,
				but2Func: () => {
					this.setState({
						routerPopupVisible: true,
					});
				},
			});
		}
		this.state.Password = password;

		if (password || nullPasswordyesNo) {
			nullPasswordyesNo = false;
			this.setState(
				{
					routerPopupVisible: false,
					routerExist: true,
				},
				() => {
					this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
				}
			);
		} else {
			this.setState({
				routerPopupVisible: false,
				// nullPassword: true,
			});
			setTimeout(() => {
				this.setState({
					// routerPopupVisible: false,
					nullPassword: true,
					routerExist: true,
				});
				DialogService.show({
					model: 3,
					title: "No Password Alert!",
					desc: Globalstrings.formatString(
						Globalstrings.AreYouSureThatHasNoPassword,
						this.state.ssid
					),
					but1Text: Globalstrings.no,
					but1Func: this.nullPasswordNo,
					but2Text: Globalstrings.yes,
					but2Func: this.nullPasswordYes,
				});
			}, 1000);
		}
	};

	routerCancelButton = async (data) => {
		this.setState(
			{
				routerPopupVisible: false,
				ssid: "",
				Password: "",
				routerExist: false,
			},
			() => {
				// if (PRODUCT_TYPE == "5") {
				// 	this.pairingAbstract();
				// } else {
				// 	this.pairingAbstract();
				this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
				// }
			}
		);
		// this.prePairingSetup(SETUP.PROCEEDTOPAIRING);
	};

	/**
	 * Final Step in Pre Pairing Setup. Transition to Proceed Pairing Switch
	 */
	proceedToPairing = async () => {
		if (this.backAction) {
			this.backAction();
		}
		this.backAction = this.props.navigation.addListener("beforeRemove", (e) => {
			if (!this.state.Isshow) {
				this.setState({ Isshow: true });
			}

			if (this.state.Isshow && this.props.route.name == "AddNewDevice") {
				e.preventDefault();
			}
		});
	};

	/**
	 * Step 1 in proceed pairing switch
	 */
	checkPermissions = async () => {
		this.setState({
			// status: "Checking Permissions",
		});
		await prePermissionCheck(MODE.PAIRING)
			.then(
				() => {
					// this.setState({ status: "Permissions check successfull" });
				},
				async (error) => {
					// this.setState({ status: "Permissions access unsuccessfull" });
					saveConsole("CHECK PERMISSION ERROR", error.message);
					if (error?.status == "permissionDenied" && error.param) {
						showAlert(error.param.title, error.param.message).then(
							(value) => {
								saveConsole(value);
								if (value) {
									foreground = MANUAL_ACTIONS.ENABLE_LOCATION_ON;
									goToSettings();
								}
							},
							(err) => this.forceExit()
						);
					} else this.forceExit();
				}
			)
			.catch((err) => {
				// this.setState({ status: "Permissions check failed" });
				saveConsole("ERROR IN CHECK PERMISSION", JSON.stringify(err));
				this.forceExit();
			});
	};
	/**
	 * Turns On BLE. Step 2 in proceed Pairing Switch
	 */
	turnOnBLE = async () => {
		await Bluetooth_initate();
		await enable_Bluetooth()
			.then((boolean) => {
				if (boolean) {
					this.proceedBLEPairing(BLE_PAIRING.SCAN_BLE);
				}
			})
			.catch((error) => {
				toastShow(Globalstrings.CanTurnOnBluetooth);
				saveConsole(error);
			});
	};

	/**
	 * Step 3 in proceed pairing switch
	 */
	scanBLEDevice = async () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 59,
			"PAIRING ANIMATION CHANGED TO SCANNING"
		);
		this.changeAnimation(1);
		// wrapperscanBLEManager0(BLE_DEVICE_NAME, BLE_SCAN_CONFIG.TIMEOUT)
		scanBLEManager(BLE_DEVICE_NAME, 0, this.state.allBleMac)
			.then(
				(response) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 60,
						"DEVICE FOUND IN BLE SCAN " + JSON.stringify(response)
					);
					this.setState({
						deviceid: response.deviceid,
					});
					this.proceedBLEPairing(BLE_PAIRING.CONNECT_BLE);
				},
				(error) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 61,
						"ERROR WHILE SCANNING IN BLE " + JSON.stringify(error)
					);
				}
			)
			.catch((err) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 62,
					"ERROR WHILE SCANNING IN BLE " + JSON.stringify(err)
				);
			});
	};

	/**
	 *
	 * @param {*} BLE_CONNECT_RETRY - Handles retry from config , Need to implement
	 * @param {*} BLE_CONNECT_TIMEOUT - Handles timout from config , Need to implement
	 *
	 * Step 4 in proceed pairing switch
	 */
	connectBLEDevice = async () => {
		wrapperBluetooth_connect0(this.state.deviceid, SERVICE_UUID, BLE_CONNECT_CONFIG.TIMEOUT)
			.then(
				async (resolve) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 64,
						"BLE CONNECTED SUCCESSFULL START LISTENER/MESSAGES  " + JSON.stringify(resolve)
					);
					if (resolve.listner == "Listener") {
						setDeviceMTU("PAIRING", resolve.mtu);
						await Blutooth_intiateListerner();
						await this.setSecurityAndRouterCredentials();
						EventEmitter.emit("pairingProcess", BLE);
					} else {
					}
				},
				(reject) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 66,
						"ERROR BLE CONNECT " + JSON.stringify(reject)
					);
				},
				(err) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 67,
						"ERROR BLE CONNECT " + JSON.stringify(reject)
					);
				}
			)
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 68,
					"ERROR BLE CONNECT " + JSON.stringify(err)
				);
			});
	};

	/**
	 * Step 5 in proceed pairing switch
	 */
	sendBLEMessages = () => {
		this.changeAnimation(4);
		sendBLEPairingMessages(
			this.state.deviceid,
			this.state.ssid,
			this.state.Password,
			this.state.routerExist
		);
	};

	/**
	 * start the timer
	 */
	startTheTimer = () => {
		if (this.timerRef?.current) this.timerRef.current.startTimer();
	};

	stopTheTimer = () => {
		if (this.timerRef?.current) this.timerRef.current.stopTimer();
	};
	changeAnimation = (ind) => {
		this.animationRef.current.changeIndex(ind);
	};
	setSecurityAndRouterCredentials = async () => {
		var security_contextual = {
			default: {
				random_number: "",
				security_status: false,
			},
		};
		setSecurity_context(security_contextual);
		setcrediantial(this.state.ssid, this.state.Password, this.state.bssid);
	};

	////---------------------------------------------------BLE SWITCH END------------------------------------------------////////////////

	//CLEARING ALL DATA WHEN EXIT THE SCREEN
	async componentWillUnmount() {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 177,
			"UNMOUNTING ADD NEW DEVICE PAGE " +
				"ISPAIRING " +
				pairingEstablishConnection +
				" DEVICE ID " +
				this.state.deviceid +
				" PAIRING TYPE " +
				this.currentPairingType +
				" WIFI ABORT " +
				wifi_Pairing_Abort
		);
		updateAllowClient(false);
		Bluetooth_removeListener();
		if (messageTimeout) {
			clearInterval(messageTimeout);
		}
		bluetooth_Pairing_Abort ? clearTimeout(bluetooth_Pairing_Abort) : null;
		scanTimeout ? clearTimeout(scanTimeout) : null;
		connectTimeout ? clearTimeout(connectTimeout) : null;
		wifi_Pairing_Abort ? clearTimeout(wifi_Pairing_Abort) : null;
		KeepAwake.deactivate();
		const { loginState } = this.context;
		const { associative_devices } = loginState;
		abortController();
		if (!pairingEstablishConnection) {
			clearBlutooth_manager();
			// if (this.state.deviceid && this.state.pairingType == BLE) {
			if (this.state.deviceid && this.currentPairingType == BLE) {
				await disconnect_Bluetooth(this.state.deviceid);
			}
			pairingEstablishConnection = false;
			var security_contextual = {
				default: {
					random_number: "",
					security_status: false,
				},
			};
			setSecurity_context(security_contextual);
			await ConnectionHandler.establishCommunication(associative_devices);
		}
		// if (AppState._eventHandlers.change.size === 0) {
		this.appStates?.remove();
		this.appStatesMonitor?.remove();
		// }
		if (clientInstance.localPort) {
			clientInstance.destroy();
		}
		closeServerSocket();
		EventEmitter.off("pairingSuccessful", this.pairSuccessfull);
		EventEmitter.off("pairingFail", this.pairingFail);
		EventEmitter.off("infopanelstate", this.infopanelstate);
		EventEmitter.off("pairingProcess", this.pairingProcess);
		EventEmitter.off("exitAlertCrt", this.exitAlertCrt);

		// this.pairingProcessSubscription?.unsubscribe()
		if (Platform.OS === "android") {
			WifiManager.forceWifiUsageWithOptions(false, { noInternet: false });
		} else {
			// IOS BLOCK
		}
		stopSmartConfig();
		clearTimeout(this.state.delayData);
	}

	exitAlertCrt = async (action) => {
		if (action.state == "lock") {
			this.setState({
				delayData: 1,
			});
		}
		if (action.state == "unlock") {
		}
	};
	//IF PAIRING SUCCESS THIS LISTENER FUNCTION WILL BE TRIGGERED
	pairSuccessfull = async (pairingSuccessType, device_ip) => {
		try {
			productTypeinString = factoryDefaultData.hardware_type;
			// productTypeinString = productTypeinString.toString();
		} catch (e) {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 166,
				"ERROR IN PRODUCT TYPE " + productTypeinString
			);
			productTypeinString = PRODUCT_TYPE;
		}
		var device_name_Create;
		var All_Device = [...associative_devices];
		if (!All_Device.length) {
			device_name_Create = DEFAULT_DEVICENAME + (associative_devices.length + 1);
		} else {
			var deviceName_exists_Check = All_Device?.findIndex(
				(ele) =>
					ele.serial_no != factoryDefaultData.serial_no &&
					ele.name == DEFAULT_DEVICENAME + (associative_devices.length + 1)
			);
			if (deviceName_exists_Check == -1) {
				device_name_Create = DEFAULT_DEVICENAME + (associative_devices.length + 1);
			} else {
				device_name_Create = DEFAULT_DEVICENAME + (associative_devices.length + 1);
			}
		}
		try {
			var data = {
				serial_no: factoryDefaultData.serial_no,
				name: device_name_Create,
				is_admin: true,
				cur_firm_vrs: factoryDefaultData.cur_firm_vrs,
				hw_vrs: factoryDefaultData.hw_vrs,
				product_type: productTypeinString,
				svr_ota: productTypeinString == "5" || productTypeinString == THREE_PHASE ? true : false,
				max_alaram_supported: device_config?.max_alaram_supported
					? device_config?.max_alaram_supported
					: 24,
				device_OTA_State: 0,
				update_Status: "NotUpdated",
				router_ssid: router.ssid,
				router_mac: router.mac_addr,
				heating_dur_usg_limit: 20,
				flow_sess_duration: 20,
				water_usg_dur: 20,
				brand_name: "",
				model_name: "",
				capacity: "",
				hot_water_beyond_limitation: true,
				// malfun_notify_recovery: true,
				hot_water_ready_notify: false,
				latitude: devicelocation?.latitude,
				longitude: devicelocation?.longitude,
				// Wifi_mac : factoryDefaultData.wifi_addr,
				BLE_mac: Bluetooth_ip,
				id: _id,
				build_number: factoryDefaultData?.build_number,
				IP_add: device_ip,
			};
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 165,
				"PAIRED SUCCESSFULLY " + pairingSuccessType + " DEVICE IP " + device_ip
			);
			// auth_check(1);
			initalize_abortValue(1);
			updateAllowClient(false);
			pairingEstablishConnection = true;
			if (messageTimeout) {
				clearInterval(messageTimeout);
			}
			this.appStates?.remove();
			this.appStatesMonitor?.remove();
			// NativeModules.KCKeepAwake.deactivate();
			KeepAwake.deactivate();
			EventEmitter.off("pairingSuccessful", this.pairSuccessfull);
			EventEmitter.off("pairingFail", this.pairingFail);
			EventEmitter.off("infopanelstate", this.infopanelstate);
			EventEmitter.off("pairingProcess", this.pairingProcess);
			EventEmitter.off("exitAlertCrt", this.exitAlertCrt);
			if (Platform.OS === "android") {
				WifiManager.forceWifiUsageWithOptions(false, { noInternet: false });
			} else {
				//IOS BLOCK
			}

			const { setDevice, loginState } = this.context;
			var factoryDefaultData = await getFactoryDefault();
			var device_config = await device_config_availbilty();
			let Bluetooth_ip = "";
			this.currentPairingType == BLE
				? (Bluetooth_ip = this.state.deviceid)
				: Platform.OS === "android"
				? (Bluetooth_ip = factoryDefaultData.blu_addr)
				: (Bluetooth_ip = "");
			var devicelocation = await getDeviceLocation();
			const { _id, UserName } =
				loginState.userToken == ""
					? loginState.guestDetails
						? loginState.guestDetails
						: {}
					: loginState.userDetails
					? loginState.userDetails
					: {};
			const { associative_devices = [] } = loginState || {};
			let allDevices = associative_devices ?? [];
			var router = await getcrediantial();
			let productTypeinString = PRODUCT_TYPE;
			try {
				productTypeinString = factoryDefaultData.hardware_type;
				// productTypeinString = productTypeinString.toString();
			} catch (e) {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 166,
					"ERROR IN PRODUCT TYPE " + productTypeinString
				);
				productTypeinString = PRODUCT_TYPE;
			}
			var device_name_Create;
			var All_Device = [...allDevices];
			if (!All_Device.length) {
				device_name_Create = DEFAULT_DEVICENAME + (allDevices.length + 1);
			} else {
				var deviceName_exists_Check = All_Device?.findIndex(
					(ele) =>
						ele.serial_no != factoryDefaultData.serial_no &&
						ele.name == DEFAULT_DEVICENAME + (allDevices.length + 1)
				);
				if (deviceName_exists_Check == -1) {
					device_name_Create = DEFAULT_DEVICENAME + (allDevices.length + 1);
				} else {
					device_name_Create = DEFAULT_DEVICENAME + (allDevices.length + 1);
				}
			}

			try {
				var data = {
					serial_no: factoryDefaultData.serial_no,
					name: device_name_Create,
					is_admin: true,
					cur_firm_vrs: factoryDefaultData.cur_firm_vrs,
					hw_vrs: factoryDefaultData.hw_vrs,
					product_type: productTypeinString,
					svr_ota: productTypeinString == "5" ? true : false,
					max_alaram_supported: device_config?.max_alaram_supported
						? device_config?.max_alaram_supported
						: 24,
					device_OTA_State: 0,
					update_Status: "NotUpdated",
					router_ssid: router.ssid,
					router_mac: router.mac_addr,
					heating_dur_usg_limit: 20,
					flow_sess_duration: 20,
					water_usg_dur: 20,
					brand_name: "",
					model_name: "",
					capacity: "",
					hot_water_beyond_limitation: true,
					// malfun_notify_recovery: true,
					hot_water_ready_notify: false,
					latitude: devicelocation?.latitude,
					longitude: devicelocation?.longitude,
					// Wifi_mac : factoryDefaultData.wifi_addr,
					BLE_mac: Bluetooth_ip,
					id: _id,
					build_number: factoryDefaultData?.build_number,
					IP_add: device_ip,
				};
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 170,
					"PAIRING SUCCESS MODE " + this.currentPairingType + " DATA " + JSON.stringify(data)
				);
				if (this.state.pairingType == BLE) {
					if (this.state.deviceid) {
						Bluetooth_removeListener();
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 170.1,
							"initiate BLE disconnect for MAC: " + this.state.deviceid
						);
						await disconnect_Bluetooth(this.state.deviceid);
						this.setState({ deviceid: "" });
					}
				}
				if (this.state.pairingType == BLE) {
					if (this.state.deviceid) {
						Bluetooth_removeListener();
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 170,
							"initiate BLE disconnect for MAC: " + this.state.deviceid
						);
						await disconnect_Bluetooth(this.state.deviceid);
						this.setState({ deviceid: "" });
					}
				}

				if (pairingSuccessType) {
					await this.delay(7000);
				} else {
					// saveConsole("INFOLOG", "no action required", this.state.delayData);
					await this.delay(3000);
				}
				await setDevice(data);
				this.proceedWIFIPairing(CLEAN_UP);
				// this.setState({ Isalert: true });

				if (pairingSuccessType) {
					await this.delay(7000);
				} else {
					// saveConsole("INFOLOG", "no action required", this.state.delayData);
					await this.delay(3000);
				}
				await setDevice(data);
				this.proceedWIFIPairing(CLEAN_UP);
				// this.setState({ Isalert: true });

				this.setState({ Isshow: false });
				if (this.backAction) {
					this.backAction();
					this.backAction = null;
				}
				DialogService.hide();
				this.props.navigation.push("AddDevice", { params: data });
			} catch (error) {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 172,
					"ERROR IN SETDEVICE " +
						error +
						" " +
						devicelocation +
						" " +
						Bluetooth_ip +
						" " +
						router +
						" " +
						device_config
				);
			}
		} catch (e) {
			console.error("Error in pairing success", JSON.stringify(e));
		}
	};

	delay = (delayTime) => {
		return new Promise((resolve, reject) => {
			let delayIns;
			delayIns = setTimeout(() => {
				resolve(true);
			}, delayTime);
			this.setState({ delayData: delayIns });
		});
	};
	//IF PAIRING FAILED EVENT TRIGGERED
	pairingFail = async () => {
		var security_contextual = {
			default: {
				random_number: "",
				security_status: false,
			},
		};
		updateAllowClient(false);
		DialogService.hide();
		this.isPairingStarted = false;
		setSecurity_context(security_contextual);
		Bluetooth_removeListener();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 172,
			"PAIRING FAILED " +
				wifi_Pairing_Abort +
				" this.state.retry " +
				this.state.retry +
				" DEVICE MAC" +
				this.state.deviceid
		);
		wifi_Pairing_Abort ? clearTimeout(wifi_Pairing_Abort) : null;
		setRouterIp("0");
		closeServerSocket();
		if (messageTimeout) {
			clearInterval(messageTimeout);
		}
		if (this.currentPairingType == BLE) {
			if (this.state.deviceid) {
				await disconnect_Bluetooth(this.state.deviceid);
				this.setState({ deviceid: "" });
			}
		}
		this.currentPairingType = false;
		this.Wifi_state = false;
		this.BLE_state = false;
		this.setState({ retry: true, mins: 0, secs: 0 });
		this.setState({ routerExist: false });
		setDeviceLocation({});
		this.proceedWIFIPairing(CLEAN_UP);
		this.setState({ Isshow: false });
		this.setState({ delayData: null });
		if (this.backAction) {
			this.backAction();
			this.backAction = null;
		}
	};

	//STATE OF PAIRING ROUTER SIGNAL STRENGTH
	infopanelstate = (data) => {
		// saveConsole(data);
		// var value = parseInt(data);
		// saveConsole("value", value);
		// value = value - 256;
		// saveConsole("value", value);
		// if (value < -30 && value > -70) {
		//   this.setState({ infopanel: "" });
		// } else if (value < -70 && value > -80) {
		//   this.setState({
		//     infopanel:
		//       "router signal is low, please move the device towards router",
		//   });
		// } else if (value < -80 && value > -90) {
		//   this.setState({
		//     infopanel:
		//       "router signal is very low, please move the device towards router",
		//   });
		// } else {
		// }
	};

	//IF APP RUNS IN BACKGROUND OR FOREGROUND
	appStateListner = async (appState) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 175,
			"FOREGROUND OR BACKGROUND CHECK",
			foreground
		);
		if (appState == "active") {
			if (foreground == MANUAL_ACTIONS.ENABLE_LOCATION_ON) {
				foreground = 0;
				if (this.currentPairingType == BLE) this.proceedBLEPairing(BLE_PAIRING.CHECK_PERMISSIONS);
				else this.proceedWIFIPairing(WIFI_PAIRING.CHECK_PERMISSIONS);
			} else if (foreground == MANUAL_ACTIONS.ENABLE_WIFI_ON) {
				foreground = 0;
			} else if (foreground == MANUAL_ACTIONS.CONNECT_WIFI) {
				foreground = 0;
				this.proceedWIFIPairing(WIFI_PAIRING.CHECK_MANUAL_CONNECTION);
			}
		}
	};

	//CHECK BLUETOOTH STATE OR ENABLE BLUETOOTH
	//BLE/WIFI STEP= 3

	//FORCE EXIT WITHOUT BACK NAVIGATION
	forceExit = () => {
		if (this.backAction) {
			this.backAction();
			this.backAction = null;
		}
		// this.setState({ Isalert: true });

		this.props.navigation.pop();
	};

	//FORCE EXIT WITHOUT BACK NAVIGATION AND WITH CALLBACK
	forceExitCallback = () => {
		if (this.backAction) {
			this.backAction();
			this.backAction = null;
		}

		this.props.navigation.pop();
	};

	showActionSheet = (BUTTONSandroid) => {
		// should come under config file
		const DESTRUCTIVE_INDEX = 10;
		const CANCEL_INDEX = 9;
		ActionSheet.showActionSheetWithOptions(
			{
				options: BUTTONSandroid,
				cancelButtonIndex: CANCEL_INDEX,
				destructiveButtonIndex: DESTRUCTIVE_INDEX,
				tintColor: "blue",
			},
			(buttonIndex) => {
				if (buttonIndex != CANCEL_INDEX && buttonIndex != DESTRUCTIVE_INDEX) {
					this.setState({
						deviceAPName: BUTTONSandroid[buttonIndex],
						// status: "Wifi SSID found",
					});
					this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_AP);
				}
			}
		);
	};

	//PASSWORD TEXT
	handleChangeInput = (text) => {
		this.setState({ Password: text, nullPassIsTrue: true });
	};

	//USER BACK TO CLOSE THE POPUO
	closePopUp = () => {
		this.setState({
			Isshow: false,
		});
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 120,
			"CANCEL PAIRING FROM EXIT POPUP"
		);
	};

	//USER ENTERS NULL PASSWORD
	nullPasswordYes = () => {
		this.setState({ nullPassIsTrue: true });
		nullPasswordyesNo = true;
		this.setState({ nullPassword: false });
		this.routerPassword();
	};

	goToSettings = () => {
		this.props.navigation.pop();
		this.props.navigation.pop();
		openSettings();
	};

	//USER ENTERS NULL PASSWORD
	nullPasswordNo = () => {
		this.setState({ nullPassword: false, nullPassIsTrue: false });
		nullPasswordyesNo = false;
		setTimeout(() => {
			this.setState({
				routerPopupVisible: true,
			});

			if (this.state.wifiFrequency === 5) {
				if (Platform.OS == "ios") {
					DialogService.show({
						model: 3,
						title: Globalstrings.WifiNotSupportedSwitchWifi,
						desc:
							Globalstrings.YourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinue,
						but1Text: Globalstrings.cancel,
						but2Text: Globalstrings.settings,
						but2Func: this.goToSettings,
					});
				} else {
					DialogService.show({
						model: 5,
						title: Globalstrings.WifiNotSupportedSwitchWifi,

						desc:
							Globalstrings.YourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinue,
						icon: this.renderIcon(),
						iconText: Globalstrings.wifiCantConnectDesc,

						but2Text: Globalstrings.cancel,
						// but2Func: this.goToSettings,
					});
				}
			} else {
				DialogService.show({
					model: Platform.OS === "android" ? 1 : 2,
					title: Globalstrings.toProvideInternet,
					desc: this.state.ssid,
					input2Plac: Globalstrings.enterPassword,
					input2Value: this.state.Password,
					image: this.renderImage(),
					but1Text: "Cancel",
					but2Text: "Enter",
					checkBoxText: "Show Password",
					input2Func: null,
					icon: this.renderIcon(),
					iconText: Globalstrings.wifiCantConnectDesc,
					but1Func: this.routerCancelButton,
					but2Func: this.routerPassword,
				});
			}
		}, 1000);
	};

	changeCheckBoxValue = (e) => {
		this.setState({
			checkbox: e,
		});
	};

	cancelRetry = () => {
		this.setState({ retry: false, pairingType: false });
		this.prePairingSetupNEW(SETUPNEW.SHOW_BLINKING_PROMPT);
	};

	cancelPairing = async () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 120,
			"USER CANCELED PAIRING"
		);

		updateAllowMessageToDevice(false);
		this.setState({ Isshow: false });
		if (this.backAction) {
			this.backAction(); // unsubscribe listener
			this.backAction = null;
		}

		await this.props.navigation.pop();

		DialogService.hide();
	};

	/**[]
	 * Initialting App State Listener with callback function this.appStateListener
	 * KCKeepAwake disable screen lock and sleepmode
	 */
	listenAppStateKeepAwake = () => {
		//  NativeModules.KCKeepAwake.activate();
		KeepAwake.activate();
		this.appStates = AppState.addEventListener("change", this.appStateListner);
		this.appStatesMonitor = AppState.addEventListener("change", this.appStateMonitorListner);
	};
	appStateMonitorListner = async (appState) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 121,
			"FOREGROUND OR BACKGROUND IN PAIRING " +
				appState +
				"WIFI CHECK " +
				this.wifiTurnONUsingSetting +
				" BLE CHECK " +
				this.BLETurnONUsingSetting
		);
		if (appState == "active" && this.wifiTurnONUsingSetting) {
			this.wifiTurnONUsingSetting = false;
			this.prePairingSetupNEW(SETUPNEW.ROURT_CHECK);
		}
		if (appState == "active" && this.BLETurnONUsingSetting) {
			this.BLETurnONUsingSetting = false;
			this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
		}
	};
	/**
	 *
	 */
	turnONWifi = async () => {
		var wifiState = await checkWifiTurnON();
		if (wifiState) {
			// this.setState({ status: "Wifi Turned ON" });
			this.proceedWIFIPairing(WIFI_PAIRING.TRY_SMARTCONFIG);
		} else {
			showAlert(
				Globalstrings.turnOnWifi,
				Globalstrings.ByClickingOkButtonYouWillBeNavigatedToWifiSettingsWhereYouHaveToTurnONYourWifiAndReturnToTheApp
			)
				.then(
					(value) => {
						saveConsole(value);
						if (value) {
							foreground = MANUAL_ACTIONS.ENABLE_WIFI_ON;
							goToWifiSettings();
						}
					},
					(err) => {
						saveConsole("ERROR NOT HAVING WIFI PERMISSION", err);
						toastShow(Globalstrings.PairingCancelledNotHavingWIFIPermission);
						this.forceExit();
					}
				)
				.catch((err) => {
					saveConsole("ERROR NOT HAVING WIFI PERMISSION", err);
					this.proceedWIFIPairing(PAIRING_FAILURE);
				});
		}
	};

	/**
	 *
	 */
	trySmartConfig = async () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 86,
			"SMART CONFIG PAIRING DETAILS " +
				"ssid " +
				this.state.ssid +
				" password" +
				this.state.Password +
				" router exist " +
				this.state.routerExist
		);
		if (this.state.ssid && this.state.routerExist) {
			getCurrentIPAddress()
				.then(
					(ip) => {
						serverSocket(ip, SERVER_PORT);
						setcrediantial(this.state.ssid, this.state.Password, this.state.bssid);
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 87,
							"PAIRING ANIMATION CHANGED TO SMART CONFIG"
						);
						this.changeAnimation(0);
						startSmartConfig(this.state.ssid, this.state.Password)
							.then(
								(res) => {
									saveConsole(
										LOG_TYPE[0],
										CONSOLE_MODE.PAIRING,
										MODULE_NUMBER.pairing + 88,
										"SMARTCONFIG RESPONSE" + res
									);
								},
								(err) => {
									saveConsole(
										LOG_TYPE[2],
										CONSOLE_MODE.PAIRING,
										MODULE_NUMBER.pairing + 89,
										"ERROR SMARTCONFIG SCANNING" + err
									);
								}
							)
							.catch((err) => {
								saveConsole(
									LOG_TYPE[2],
									CONSOLE_MODE.PAIRING,
									MODULE_NUMBER.pairing + 90,
									"ERROR SMART CONFIG SCANNING" + err
								);
							});
					},
					(err) => {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 91,
							"ERROR CAN'T FETCH IP ADDRESS WHILE SMART CONFIG" + err
						);
						this.proceedWIFIPairing(PAIRING_FAILURE);
					}
				)
				.catch((error) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 92,
						"ERROR CAN'T FETCH IP ADDRESS WHILE SMART CONFIG " + error
					);
					this.proceedWIFIPairing(PAIRING_FAILURE);
				});
		} else {
			this.changeAnimation(3);
		}
	};

	timerCallBack = (value) => {
		saveConsole(LOG_TYPE[0], CONSOLE_MODE.PAIRING, MODULE_NUMBER.pairing + 79, "Timer " + value);
		if (value == SMART_CONFIG_TIMEOUT) {
			if (this.currentPairingType == BLE) {
				// nothing should be done since it will be transfering mobile
			} else if (this.currentPairingType == ROUTER) {
				if (this.state.ssid != "" && PAIRING_MODE.ROUTER && this.state.routerExist) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 80,
						"SMART CONFIG TIMER EXPIRED TRYING TO STOP SMART CONFIG BROADCAST"
					);
					stopSmartConfig(); //only sm broadcast must be stopped since
				}
			} else if (this.currentPairingType === false) {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 81,
					"BLE TIMER EXPIRED CLEARING BLE MANAGER"
				);
				clearBlutooth_manager();
				if (this.state.ssid != "" && PAIRING_MODE.ROUTER && this.state.routerExist) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 82,
						"SMART CONFIG TIMER EXPIRED TRYING TO STOP SMART CONFIG BROADCAST"
					);
					stopSmartConfig();
				}
			}
		}
		if (value == SMART_CONFIG_TIMEOUT_WR) {
			if (this.currentPairingType == BLE) {
				// nothing should be done since it will be transfering mobile
			} else if (this.currentPairingType == ROUTER) {
				if (this.state.ssid != "" && PAIRING_MODE.ROUTER && this.state.routerExist) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 82,
						"CLOSE SMART CONFIG SERVER SOCKET"
					);
					closeServerSocket(); //server socket should be closed
				}
				this.proceedWIFIPairing(WIFI_PAIRING.SEARCH_AP);
			} else if (this.currentPairingType === false && (PRODUCT_TYPE == "5" ? 0 : 1)) {
				this.proceedWIFIPairing(WIFI_PAIRING.SEARCH_AP);
			}
		}

		if (value == TOTAL_PAIRING_SECONDS && this.currentPairingType != BLE) {
			this.proceedWIFIPairing(PAIRING_FAILURE);
		} else if (value == TOTAL_PAIRING_SECONDS && this.currentPairingType == BLE) {
			this.proceedBLEPairing(PAIRING_FAILURE);
		}
		if (value == TOTAL_PAIRING_SECONDS) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 80,
				"PAIRING TIMER EXPIRED"
			);
			toastShow(Globalstrings.pairingSecondsCompleted);
		}
	};

	/**
	 *
	 */
	searchAP = async () => {
		wrapperScanDeviceAP(DEVICE_AP_SSID)
			.then((scanlist) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 95,
					"SEARCH AP LIST " + JSON.stringify(scanlist)
				);
				if (scanlist && scanlist.length > 1) {
					this.showActionSheet(scanlist, 1);
				} else if (scanlist && scanlist.length == 1) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 96,
						"DEVICE SSID FOUND IN AP SCAN"
					);
					this.setState({
						deviceAPName: scanlist[0],
						// status: "Device SSID found",
					});
					this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_AP);
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 97,
						"NO DEVICE SSID FOUND IN AP SCAN"
					);
					this.proceedWIFIPairing(PAIRING_FAILURE);
				}
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 98,
					"ERROR OCCURED WHILE AP SCAN " + err
				);
				this.proceedWIFIPairing(PAIRING_FAILURE);
			});
	};

	/**
	 *
	 */
	connectAP = async () => {
		wrapperConnectToAP(
			this.state.deviceAPName,
			PAIRING_WIFI_PASSWORD,
			WIFI_CONNECT_CONFIG.TIMEOUT
		)
			.then((connectionStatus) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 102,
					"AP CONNECT STATUS " + connectionStatus
				);
				if (connectionStatus) {
					this.proceedWIFIPairing(WIFI_PAIRING.CHECK_MANUAL_CONNECTION);
				} else {
					this.isPairingStarted && this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_MANUAL_AP);
				}
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 103,
					"ERROR OCCURED IN AP CONNECT " + err
				);
				this.isPairingStarted && this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_MANUAL_AP);
			});
	};

	connectManualAP = async () => {
		showAlert(
			Globalstrings.PleaseConnectManually,
			Globalstrings.formatString(
				Globalstrings.ConnectToManuallyUsingThePasswordTheAppSettings,
				this.state.deviceAPName,
				PAIRING_WIFI_PASSWORD
			)
		)
			.then(
				(value) => {
					if (value) {
						foreground = MANUAL_ACTIONS.CONNECT_WIFI;
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 105,
							"GO TO SETTING TO CONNECT MANUALLY " + foreground
						);
						goToWifiSettings();
					}
				},
				(err) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 106,
						"ERROR USER DIDN'T ACCEPT THE CONNECT MANUALLY " + err
					);
					toastShow(Globalstrings.PairingCancelledCanConnectWithWIFI);
					this.forceExit();
				}
			)
			.catch((err) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 107,
					"ERROR USER DIDN'T ACCEPT THE CONNECT MANUALLY " + err
				);
				this.proceedWIFIPairing(PAIRING_FAILURE);
			});
	};

	checkManualConnection = async () => {
		wrapperManualConnectedSSID(DEVICE_AP_SSID)
			.then((ssidMatch) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 109,
					"CHECKING DEVICE CONNECTED TO DEVICE AP " + ssidMatch
				);
				if (ssidMatch) {
					this.proceedWIFIPairing(WIFI_PAIRING.SEND_WIFI_MESSAGES);
				} else {
					this.isPairingStarted && this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_MANUAL_AP);
				}
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 110,
					"ERROR CHECKING DEVICE CONNECTED TO DEVICE AP " + err
				);
				this.isPairingStarted && this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_MANUAL_AP);
			});
	};

	sendWifiMessages = async () => {
		wrapperDeviceAccessPointIP(
			this.state.deviceAPName,
			PAIRING_WIFI_PASSWORD,
			WIFI_CONNECT_CONFIG
		)
			.then((ipAddress) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 112,
					"FETCHING WIFI IP TO AP CREATE SOCKET " + ipAddress
				);
				if (ipAddress) {
					try {
						updateAllowClient(true);
						CreateTcp_WifiConnection(
							ipAddress,
							this.state.ssid,
							this.state.Password,
							this.state.ssid != ""
						);
						this.changeAnimation(4);
					} catch (e) {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 113,
							"ERROR FETCHING GATEWAY OF IP ADDRESS " + e
						);
						this.proceedWIFIPairing(PAIRING_FAILURE);
					}
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 114,
						"ERROR FETCHING GATEWAY OF IP ADDRESS "
					);
					this.proceedWIFIPairing(PAIRING_FAILURE);
				}
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 115,
					"ERROR FETCHING GATEWAY OF IP ADDRESS " + err
				);
				this.proceedWIFIPairing(PAIRING_FAILURE);
			});
	};

	cleanUp = () => {
		this.stopTheTimer();
	};

	render() {
		const { app_theme, isTablet } = this.props;
		const { rfFromPx } = useResponsive("class");
		return (
			<>
				{this.state.blinkingPrompt && (
					<BlinkingPrompt
						show={this.state.blinkingPrompt}
						startPairing={() => {
							this.prePairingSetupNEW(SETUPNEW.PERMISSIONS);
							this.setState({
								blinkingPrompt: false,
							});
						}}
						navigation={this.props.navigation}
					/>
				)}

				<SafeAreaView
					style={{
						flex: 1,
						backgroundColor: app_theme.background,
						flexDirection: "column",
						alignItems: "center",
					}}
				>
					<View
						style={{
							flex: 1,
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						{this.state.retry ? (
							<RetryPairingScreen
								cancelRetry={this.cancelRetry}
								navigation={this.props.navigation}
							></RetryPairingScreen>
						) : (
							<View
								style={{
									flex: 1,
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								<TimerComponent
									ref={this.timerRef}
									totalTimerSeconds={TOTAL_PAIRING_SECONDS}
									interval={TIMING_INTERVAL}
									timingNotification={[
										SMART_CONFIG_TIMEOUT,
										SMART_CONFIG_TIMEOUT_WR,
										TOTAL_PAIRING_SECONDS,
									]}
									timerCallBack={this.timerCallBack}
									showUI={true}
									app_theme={this.props.app_theme}
									isTablet={this.props.isTablet}
								/>
								<LottiComponent
									ref={this.animationRef}
									source={ADDDEVICE_ANIMATION_PATH}
									colorFilters={ADDDEVICE_ANIMATION_FILTERS}
									keys={Object.keys(ADDDEVICE_ANIMATION_PATH)}
									animation={true}
								/>
								{this.state.infopanel.length ? (
									<Text
										{...elementProps("TimeLeft_Bottom_Line")}
										style={{
											color: app_theme?.text || "white",
											fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Regular",
											textAlign: "center",
											marginHorizontal: "5%",
											fontSize: rfFromPx(isTablet ? 18 : 14),
										}}
									>
										{this.state.infopanel}
									</Text>
								) : (
									<Text></Text>
								)}
							</View>
						)}
					</View>
				</SafeAreaView>
			</>
		);
	}
}
const mapStateToProps = (state) => ({
	app_theme: state.ui_state.app_theme,
	isTablet: state.ui_state.isTablet,
});

export default connect(mapStateToProps)(AddNewDevice);
