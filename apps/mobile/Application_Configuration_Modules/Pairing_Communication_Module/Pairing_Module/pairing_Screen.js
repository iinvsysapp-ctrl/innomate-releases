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
import ProvideInternetPopUp from "../../../components/ProvideInternetPopUp";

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
	getcrediantial,
	getDeviceLocation,
	getFactoryDefault,
	setcrediantial,
	setDeviceLocation,
	setRouterIp,
	setSecurity_context,
	device_config_availbilty,
	log,
	elementProps,
	DialogService,
	useTheme,
	store,
} from "@packages/shared";
import { APP_NAME, height, width } from "../../../config/theme";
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
import { DEFAULT_DEVICENAME, THREE_PHASE } from "../../commonConfiguration/commonConstants";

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
import { connect } from "react-redux";
import { FONT_FAMILY_REGULAR } from "../../common_constants";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { hasEmoji } from "../../Utility_Layer/helperFunction";
import { setNewDeviceData } from "../../Utility_Layer/home_helper";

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
		log.sys("ENTERING PAIRING SCREEN", associative_devices);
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
				log.sys(`PREPAIRING SETUP STEP-${step} SHOW BLINKING PROMPT`);
				this.showBlinkingPrompt();
				break;
			case SETUPNEW.PERMISSIONS:
				log.sys(`PREPAIRING STEP-${step} VERIFIYING PERMISSIONS`);
				this.permissionCheck(PAIRING_PERMISSION.AIRPLANE_TURN_OFF);
				this.proceedToPairing();
				break;
			case SETUPNEW.TURN_ON_BLE:
				log.sys(`PREPAIRING STEP-${step} BLE STATUS CHECK`);
				this.turnOnBLEWithUserPermission();
				break;
			case SETUPNEW.TURN_ON_WIFI:
				log.sys(`PREPAIRING STEP-${step} WIFI STATUS CHECK`);
				this.turnOnWiFiInPrePermission();
				break;
			case SETUPNEW.ROURT_CHECK:
				log.sys(`PREPAIRING STEP-${step} WIFI ROUTER STATUS`);
				this.routerExistCheckNew();
				break;
			case SETUPNEW.PAIRING_DECIDER:
				log.sys(`PREPAIRING STEP-${step} PROCEED PAIRING DECIDER`);
				this.pairingDecider();
				break;
			default:
				log.sys(` in PREPAIRING STEP-${step} NO MODE`);
		}
	};

	turnOnBLEWithUserPermission = async () => {
		// this.setState({ status: "TURN ON BLE" });
		if (Platform.OS === "android" && PAIRING_MODE.BLE) {
			currentBLEState().then((BLEState) => {
				log.sys("CURRENT BLE STATUS", BLEState);
				if (BLEState) {
					this.BLE_state = BLEState;
					this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
				} else {
					log.sys("PLATFORM VERSION CHECK TO TURN ON MANUALLY OR AUTO TURN ON", Platform.Version);
					if (Platform.Version < ANDROID_VERSION_AUTOMATIC_TURN_ON_BLE) {
						showAlert(
							Globalstrings.TurnOnBluetooth,
							LocalStrings.ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth,
						).then(
							async () => {
								await enable_Bluetooth()
									.then((boolean) => {
										this.BLE_state = boolean;
										log.sys("BLE TURNED ON AUTOMATICALLY", this.BLE_state);
										this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
									})
									.catch((error) => {
										log.err("BLE AUTO TURN ON PROCEED MANUAL", {
											BLE_state: this.BLE_state,
											error,
										});
										this.alertToTurnONBLE(Globalstrings.pairingAndroidBleCouldnTEnable);
									})
									.finally(() => {
										log.sys("BLE TURN ON PROCESS COMPLETED", this.BLE_state);
									});
							},
							(err) => {
								log.sys("EXCEPTION IN NOT TURNING ON", this.BLE_state);
								this.BLE_state = false;
								this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
							},
						);
					} else {
						log.sys("BLE AUTO TURN ON PROCEED MANUAL", this.BLE_state);
						this.alertToTurnONBLE(Globalstrings.pairingAndroidBleEnable);
					}
				}
			});
		} else if (Platform.OS === "ios" && PAIRING_MODE.BLE) {
			// for IOS
			await enable_Bluetooth()
				.then((boolean) => {
					log.sys("CURRENT BLE STATUS", boolean);
					this.BLE_state = boolean;
					if (this.BLE_state) {
						this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
					} else {
						log.sys("BLE AUTO TURN ON PROCEED MANUAL", this.BLE_state);
						this.alertToTurnONBLE(Globalstrings.pairingIOSBleEnable);
					}
				})
				.catch(() => {
					log.err("BLE AUTO TURN ON PROCEED MANUAL", this.BLE_state);
					this.alertToTurnONBLE(Globalstrings.pairingIOSBleEnable);
				});
		} else {
			log.sys("BLE MODE IS DISBLED IN PAIRING, SO NOT CHECKING BLE PERMISSION");
			this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
		}
	};
	turnOnWiFiInPrePermission = async () => {
		if (PAIRING_MODE.WIFI) {
			checkWifiTurnON()
				.then((wifiState) => {
					log.sys("CHECK CURRENT WIFI STATUS");
					if (wifiState) {
						this.Wifi_state = wifiState;
						this.prePairingSetupNEW(SETUPNEW.ROURT_CHECK);
					} else {
						log.sys("TURN ON WIFI MANUALLY");
						this.alertToTurnONWifi();
					}
				})
				.catch((err) => {
					log.err("turnOnWiFiInPrePermission", err);
				});
		} else {
			this.prePairingSetupNEW(SETUPNEW.ROURT_CHECK);
		}
	};
	wifiTurnONUsingSetting = false;
	alertToTurnONWifi = () => {
		showAlert(
			Globalstrings.turnOnWifi,
			Globalstrings.ByClickingOkButtonYouWillBeNavigatedToWifiSettingsWhereYouHaveToTurnONYourWifiAndReturnToTheApp,
		)
			.then(
				(value) => {
					log.sys("AGREED TO TURN ON WIFI", value);
					if (value) {
						this.wifiTurnONUsingSetting = true;
						goToWifiSettings();
					}
				},
				(err) => {
					this.Wifi_state = false;
					log.sys("USER DENIED TO TURN ON WIFI", err);
					this.prePairingSetupNEW(SETUPNEW.ROURT_CHECK);
				},
			)
			.catch((err) => {
				log.err("turnOnWiFiInPrePermission", err);
				this.prePairingSetupNEW(SETUPNEW.ROURT_CHECK);
			});
	};
	BLETurnONUsingSetting = false;
	alertToTurnONBLE = (contentAlert) => {
		showAlert(Globalstrings.TurnOnBluetooth, contentAlert)
			.then(
				(value) => {
					log.sys("user action on accepting BLE", value);
					if (value) {
						this.BLETurnONUsingSetting = true;
						if (Platform.OS === "ios") goToWifiSettings();
						else goToBLESettings();
					}
				},
				(err) => {
					this.BLE_state = false;
					log.sys("Not having BLE Permission to turn on from user", err);
					this.prePairingSetupNEW(SETUPNEW.TURN_ON_WIFI);
				},
			)
			.catch((err) => {
				log.err("alertToTurnONBLE", err);
			});
	};
	permissionCheck = async (step) => {
		switch (step) {
			case PAIRING_PERMISSION.AIRPLANE_TURN_OFF:
				log.sys(`PERMISSION CHECK STEP-${step} VERIFIYING AIRPLANE MODE`);
				this.checkAirPlaneMode();
				break;
			case PAIRING_PERMISSION.LOCATION:
				log.sys(`PERMISSION CHECK STEP-${step} VERIFYING THE LOCATION`);
				this.checkLocationPermission();
				break;
			case PAIRING_PERMISSION.LOCATION_TURN_ON:
				log.sys(`PERMISSION CHECK STEP-${step} TRYING TO TURN ON THE LOCATION`);
				this.TurnONLocationWithAlert();
				break;
			case PAIRING_PERMISSION.BLE:
				log.sys(`PERMISSION CHECK STEP-${step} VERIFYING THE BLE PERMISSION`);
				this.checkBlePermission();
				storeCurrentGeoLocation();
				break;
			case PAIRING_PERMISSION.LOCAL_NETWORK:
				log.sys(`PERMISSION CHECK STEP-${step} Verifying Network Permission`);
				this.checkLocalNetworkPermission();
				break;
			case PAIRING_PERMISSION.COMPLETE:
				log.sys(`PERMISSION CHECK STEP-${step} PAIRING PERMISSION COMPLETED`);
				this.prePairingSetupNEW(SETUPNEW.TURN_ON_BLE);
				break;
			default:
				log.sys("DEFAULT IN PERMISSION", step);
		}
	};
	checkAirPlaneMode = async () => {
		airPlaneTurnOFF()
			.then((state) => {
				this.permissionCheck(PAIRING_PERMISSION.LOCATION);
			})
			.catch((error) => {
				log.err("AIRPLANE MODE IS DISABLED", error);
				toastShow(Globalstrings.turnOFFAirplaneMode);
				this.forceExit();
			});
	};
	checkLocationPermission = async () => {
		locationPermission()
			.then((locationcheck) => {
				log.sys("LOCATION PERMISSION STATUS", locationcheck);
				if (locationcheck == "granted") {
					this.permissionCheck(PAIRING_PERMISSION.LOCATION_TURN_ON);
				}
			})
			.catch((error) => {
				log.err("Location status is disabled", error);
				if (Platform.OS === "android") {
					if (Platform.Version > 30) {
						AlertFunction(
							"Location Services",
							`Allow location permission for the ${APP_NAME} to proceed further. It can be enabled by App info > Permissions > Location > Allow Location > Precise Location`,
						);
					} else {
						AlertFunction(
							"Location Services",
							`Allow location permission for the ${APP_NAME} to proceed further. It can be enabled by App info > Permissions > Location > Allow Location`,
						);
					}
				} else {
					AlertFunction(
						"Location Services",
						`Allow location permission for the ${APP_NAME} to proceed further. It can be enabled by APP SETTINGS > PRIVACY & SECURITY > LOCATION SERVICE > ${APP_NAME} > WHILE USING THE APP & PRECISE LOCATION`,
					);
				}
				this.forceExit();
			});
	};
	TurnONLocationWithAlert = async () => {
		TurnONLocation()
			.then((locationState) => {
				log.sys("TURNED ON LOCATION", locationState);
				if (locationState) {
					this.permissionCheck(PAIRING_PERMISSION.BLE);
				}
			})
			.catch((error) => {
				log.err("TurnONLocationWithAlert: TURN ON THE LOCATION", error);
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
					log.sys("BLE PERMISSION STATUS", BlePermState);
					if (BlePermState == "granted") {
						this.permissionCheck(PAIRING_PERMISSION.LOCAL_NETWORK);
					}
				})
				.catch((error) => {
					// saveConsole( errorLog, js, "checkBlePermission", error );
					log.err("checkBlePermission: BLE PERMISSION NOT ENABLED REASON", error);
					if (error == "denied") {
						toastShow(Globalstrings.turnOnBLE);
						this.forceExit();
					} else if (error == "blocked") {
						if (Platform.OS == "android") {
							AlertFunction(
								"Allow Bluetooth Permission",
								"App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under APP INFO > PERMISSIONS > NEARBY DEVICES > ALLOW",
							);
						} else {
							AlertFunction(
								"Allow Bluetooth Permission",
								`App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under SETTINGS > PRIVACY & SECURITY > BUETOOTH > ${APP_NAME} `,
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
								"App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under APP INFO > PERMISSIONS > NEARBY DEVICES > ALLOW",
							);
						} else {
							AlertFunction(
								"Allow Bluetooth Permission",
								`App uses Bluetooth to find, connect and communicate with nearby devices. It can enable under SETTINGS > PRIVACY & SECURITY > BUETOOTH > ${APP_NAME} `,
							);
						}
						this.forceExit();
					}
					// this.forceExit()
				});
		} else {
			log.sys("BLE MODE IS DISBLED IN PAIRING, SO NOT CHECKING BLE PERMISSION");
			this.permissionCheck(PAIRING_PERMISSION.LOCAL_NETWORK);
		}
	};
	checkLocalNetworkPermission = async () => {
		if (PAIRING_MODE.WIFI) {
			ios_localNetworkPermission().then((locNetPerm) => {
				if (locNetPerm) {
					this.permissionCheck(PAIRING_PERMISSION.COMPLETE);
				} else {
					log.sys("LOCAL NETWORK PERMISSION FOR IOS", error);
					AlertFunction(
						"Local Network Access Permission",
						"Please allow local Network access permission from settings for connecting with devices",
					);
					this.forceExit();
				}
			});
		} else {
			log.sys("LOCAL NETWORK PERMISSINO IS NOT REQUIRED AS WIFI PAIRING MODE IS TURNED OFF");
			this.permissionCheck(PAIRING_PERMISSION.COMPLETE);
		}
	};

	renderIcon = () => {
		return (
			<Entypo name="info-with-circle" size={20} color={this.props.theme.colors.primaryBrand} />
		);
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
									model: 7,
									ispopup: false,
									notClosePopup: true,
									title: Globalstrings.toProvideInternet,
									data: {
										desc: this.state.ssid,
										input2Plac: Globalstrings.enterPassword,
										input2Value: this.state.Password,
										Image: Platform.OS === "ios" ? this.renderImage() : null,
										but1Text: "Cancel",
										but2Text: "Submit",
										checkBoxText: "Show Password",
										icon: this.renderIcon(),
										iconText: Globalstrings.wifiCOnnectDescP5,
										iconText1: null,
										but1Func: this.routerCancelButton,
										but2Func: this.routerPassword,
									},
									component: ProvideInternetPopUp,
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
							log.sys("WIFI SSID IS NOT OUR ROUTER SSID");
							// if (PRODUCT_TYPE == "5") {
							// 	this.pairingAbstract();
							// } else {
							// 	this.pairingAbstract();

							this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
							// }
						}
					},
					(err) => {
						log.sys("IN WIFI ROUTER CHECK", err);
						if (err == "turnOnPrecise") {
							AlertFunction(
								"Turn on precise location",
								`Allow precise location for the ${APP_NAME}, It can enable by LOCATION > PRECISE LOCATION`,
							);
							this.forceExit();
						} else {
							// this.pairingAbstract();
							this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
						}
					},
				)
				.catch((error) => {
					log.err("EXCEPTION IN WIFI ROUTER", error);
					this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
				});
		} else {
			log.sys("WIFI ROUTER CHECK IS DISABLED IN PAIRING");
			// this.pairingAbstract();
			this.prePairingSetupNEW(SETUPNEW.PAIRING_DECIDER);
		}
	};
	isPairingStarted = false;
	pairingDecider = async () => {
		log.sys("PAIRING STATUS BLE STATE WIFI STATE PAIRING STATE", {
			BLE_state: this.BLE_state,
			Wifi_state: this.Wifi_state,
			isPairingStarted: this.isPairingStarted,
		});
		if (this.BLE_state) {
			log.sys("PROCEED BLE PAIRING");
			this.proceedBLEPairing(BLE_PAIRING.TURN_ON_BLE);
			this.isPairingStarted = true;
		} else {
			currentBLEState().then((BLEState) => {
				if (BLEState) {
					log.sys("ATTEMPTING BLE PAIRING");
					this.proceedBLEPairing(BLE_PAIRING.TURN_ON_BLE);
					this.isPairingStarted = true;
				} else {
					log.sys("CANT PROCEED BLE AS ITS DISABLED BY USER", BLEState);
				}
				this.BLE_state = BLEState;
			});
		}
		if (this.Wifi_state) {
			if (PAIRING_MODE.ROUTER) {
				log.sys("ATTEMPTING SMART CONFIG MODE PAIRING");
				this.proceedWIFIPairing(WIFI_PAIRING.TRY_SMARTCONFIG);
			} else {
				log.sys("ATTEMPTING WIFI MODE PAIRING");
				this.proceedWIFIPairing(WIFI_PAIRING.SEARCH_AP);
			}
			this.isPairingStarted = true;
		} else {
			try {
				let wifiState = await checkWifiTurnON();
				if (wifiState) {
					this.isPairingStarted = true;
					if (PAIRING_MODE.ROUTER) {
						log.sys("ATTEMPTING SMART CONFIG MODE PAIRING");
						this.proceedWIFIPairing(WIFI_PAIRING.TRY_SMARTCONFIG);
					} else {
						log.sys("ATTEMPTING WIFI MODE PAIRING");
						this.proceedWIFIPairing(WIFI_PAIRING.SEARCH_AP);
					}
					this.Wifi_state = true;
				} else {
					log.sys("CANT PROCEED WIFI AS ITS DISABLED");
				}
			} catch (error) {
				log.err("IN WIFI CHECK STATUS", error);
			}
		}
		if (this.isPairingStarted) {
			log.sys("PAIRING TIMER STARTED");
			this.startTheTimer();
			if (PRODUCT_TYPE != "5") {
				if (this.BLE_state && !this.Wifi_state) {
					toastShow(Globalstrings.PairingInBle);
				}
			}
		} else {
			log.sys("EXITING AS NEITHER WIFI NOR BLE IS AVAILABLE");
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
				log.sys(`PAIRING VIA BLE STEP-${step} BLE STATUS CHECK`);
				this.turnOnBLE();
				break;
			case BLE_PAIRING.SCAN_BLE:
				log.sys(`PAIRING VIA BLE STEP-${step} SCAN NEARBY BLE DEVICES`);
				this.scanBLEDevice();
				break;
			case BLE_PAIRING.CONNECT_BLE:
				log.sys(`PAIRING VIA BLE STEP-${step} TRYING TO CONNECT WITH DEVICE`);
				this.connectBLEDevice();
				break;
			case BLE_PAIRING.SEND_BLE_MESSAGES:
				log.sys(`PAIRING VIA BLE STEP-${step} INITIATE BLE MESSAGES`);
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
				log.sys(`PAIRING VIA WIFI STEP-${step} CHECK PERMISSIONS`);
				this.checkPermissions();
				break;
			case WIFI_PAIRING.TURN_ON_WIFI:
				log.sys(`PAIRING VIA WIFI STEP-${step} TURN ON WIFI`);
				this.turnONWifi();
				break;
			case WIFI_PAIRING.TRY_SMARTCONFIG:
				log.sys(`PAIRING VIA WIFI STEP-${step} TRYING SMART CONFIG MODE`);
				this.trySmartConfig();
				break;
			case WIFI_PAIRING.SEARCH_AP:
				log.sys(`PAIRING VIA WIFI STEP-${step} TRYING TO SEARCH DEVICE AP`);
				this.searchAP();
				break;
			case WIFI_PAIRING.CONNECT_AP:
				log.sys(`PAIRING VIA WIFI STEP-${step} TRYING TO CONNECT WITH DEVICE AP`);
				this.connectAP();
				break;
			case WIFI_PAIRING.CONNECT_MANUAL_AP:
				log.sys(`PAIRING VIA WIFI STEP-${step} TRYING TO CONNECT WITH MANUAL DEVICE AP`);
				this.connectManualAP();
				break;
			case WIFI_PAIRING.CHECK_MANUAL_CONNECTION:
				log.sys(`PAIRING VIA WIFI STEP-${step} CHECKING WIFI CONNECTED TO DEVICE AP`);
				this.checkManualConnection();
				break;
			case WIFI_PAIRING.SEND_WIFI_MESSAGES:
				log.sys(`PAIRING VIA WIFI STEP-${step} TRY TO START WIFI MESSAGES`);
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
		log.sys("START TRASNFERRING PAIRING MESSAGES PAIRING LOCK", {
			step,
			currentPairingType: this.currentPairingType,
		});
		if (!this.currentPairingType) {
			this.currentPairingType = step;
			this.setState({ pairingType: step });
			switch (step) {
				case BLE:
					this.proceedBLEPairing(BLE_PAIRING.SEND_BLE_MESSAGES);
					if (this.Wifi_state && PAIRING_MODE.ROUTER && this.state.routerExist) {
						log.sys("CLOSE SMART CONFIG AS BLE IS PRIORITIZED");
						stopSmartConfig();
						closeServerSocket();
					}
					break;
				case ROUTER:
					log.sys("MESSAGE TRANSFER IN SMART CONFIG MODE");
					serverSocketManager();
					//stop BLE
					if (this.BLE_state && PAIRING_MODE.BLE) {
						log.sys("CLOSE BLE AS SMART CONFIG IS PRIORITIZED");
						clearBlutooth_manager();
					}
					break;
				case WIFI:
					// currently not in use
					log.sys("WIFI NOT IN USE");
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
		log.sys("ROUTER PASSWORD", { password, nullPasswordyesNo });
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
				},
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
						this.state.ssid,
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
			},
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
					log.sys("CHECK PERMISSION", error.message);
					if (error?.status == "permissionDenied" && error.param) {
						showAlert(error.param.title, error.param.message).then(
							(value) => {
								log.sys("prePermissionCheck then", value);
								if (value) {
									foreground = MANUAL_ACTIONS.ENABLE_LOCATION_ON;
									goToSettings();
								}
							},
							(err) => this.forceExit(),
						);
					} else this.forceExit();
				},
			)
			.catch((err) => {
				// this.setState({ status: "Permissions check failed" });
				log.err("IN CHECK PERMISSION", err);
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
				log.err("IN TURNING ON BLUETOOTH", error);
			});
	};

	/**
	 * Step 3 in proceed pairing switch
	 */
	scanBLEDevice = async () => {
		log.sys("PAIRING ANIMATION CHANGED TO SCANNING");
		this.changeAnimation(1);
		// wrapperscanBLEManager0(BLE_DEVICE_NAME, BLE_SCAN_CONFIG.TIMEOUT)
		scanBLEManager(BLE_DEVICE_NAME, 0, this.state.allBleMac)
			.then(
				(response) => {
					log.sys("DEVICE FOUND IN BLE SCAN", response);
					this.setState({
						deviceid: response.deviceid,
					});
					this.proceedBLEPairing(BLE_PAIRING.CONNECT_BLE);
				},
				(error) => {
					log.sys("WHILE SCANNING IN BLE", error);
				},
			)
			.catch((err) => {
				log.err("scanBLEDevice WHILE SCANNING IN BLE", err);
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
					log.sys("BLE CONNECTED SUCCESSFULL START LISTENER/MESSAGES", resolve);
					if (resolve.listner == "Listener") {
						setDeviceMTU("PAIRING", resolve.mtu);
						await Blutooth_intiateListerner();
						await this.setSecurityAndRouterCredentials();
						EventEmitter.emit("pairingProcess", BLE);
					}
				},
				(reject) => {
					log.sys("BLE CONNECT", reject);
				},
				(err) => {
					log.sys("BLE CONNECT", err);
				},
			)
			.catch((err) => {
				log.err("connectBLEDevice BLE CONNECT", err);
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
			this.state.routerExist,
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
		log.sys("UNMOUNTING ADD NEW DEVICE PAGE ISPAIRING DEVICE ID PAIRING TYPE WIFI ABORT", {
			pairingEstablishConnection,
			deviceid: this.state.deviceid,
			currentPairingType: this.currentPairingType,
			wifi_Pairing_Abort,
		});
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
		log.sys("PAIRED SUCCESSFULLY DEVICE IP", { pairingSuccessType, device_ip });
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
		// const { _id, UserName } =
		// 	loginState.userToken == ""
		// 		? loginState.guestDetails
		// 			? loginState.guestDetails
		// 			: {}
		// 		: loginState.userDetails
		// 		? loginState.userDetails
		// 		: {};
		const user_id = store.getState()?.user_state?.user_id;
		let { associative_devices } = loginState;
		associative_devices = associative_devices ? associative_devices : [];
		var router = await getcrediantial();
		let productTypeinString = PRODUCT_TYPE;
		try {
			productTypeinString = factoryDefaultData.hardware_type;
			// productTypeinString = productTypeinString.toString();
		} catch (e) {
			log.err("pairSuccessfull IN PRODUCT TYPE", productTypeinString);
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
					ele.name == DEFAULT_DEVICENAME + (associative_devices.length + 1),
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
				id: user_id,
				build_number: factoryDefaultData?.build_number,
				IP_add: device_ip,
			};
			log.sys("PAIRING SUCCESS MODE", {
				currentPairingType: this.currentPairingType,
				data: JSON.stringify(data),
			});
			if (this.state.pairingType == BLE) {
				if (this.state.deviceid) {
					Bluetooth_removeListener();
					log.sys("initiate BLE disconnect for MAC", this.state.deviceid);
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
			// await setNewDeviceData(data);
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
			log.err("IN SETDEVICE", {
				error,
				devicelocation,
				Bluetooth_ip,
				router,
				device_config,
			});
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
		log.sys("PAIRING FAILED this.state.retry DEVICE MAC", {
			wifi_Pairing_Abort,
			retry: this.state.retry,
			deviceid: this.state.deviceid,
		});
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
		log.sys("FOREGROUND OR BACKGROUND CHECK", foreground);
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
			},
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
		log.sys("CANCEL PAIRING FROM EXIT POPUP");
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
			log.sys("nullPasswordNo wifi frequency checking", this.state.wifiFrequency);
			// if (this.state.wifiFrequency === 5) {
			// 	if (Platform.OS == "ios") {
			// 		DialogService.show({
			// 			model: 3,
			// 			title: Globalstrings.WifiNotSupportedSwitchWifi,
			// 			desc:
			// 				Globalstrings.YourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinue,
			// 			but1Text: Globalstrings.cancel,
			// 			but2Text: Globalstrings.settings,
			// 			but2Func: this.goToSettings,
			// 		});
			// 	} else {
			// 		DialogService.show({
			// 			model: 5,
			// 			title: Globalstrings.WifiNotSupportedSwitchWifi,

			// 			desc:
			// 				Globalstrings.YourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinue,
			// 			icon: this.renderIcon(),
			// 			iconText: Globalstrings.wifiCantConnectDesc,

			// 			but2Text: Globalstrings.cancel,
			// 			// but2Func: this.goToSettings,
			// 		});
			// 	}
			// } else {
			DialogService.show({
				model: 7,
				ispopup: false,
				notClosePopup: true,
				title: Globalstrings.toProvideInternet,
				data: {
					desc: this.state.ssid,
					input2Plac: Globalstrings.enterPassword,
					input2Value: this.state.Password,
					Image: Platform.OS === "ios" ? this.renderImage() : null,
					but1Text: "Cancel",
					but2Text: "Submit",
					checkBoxText: "Show Password",
					icon: this.renderIcon(),
					iconText: Globalstrings.wifiCantConnectDesc,
					iconText1: null,
					but1Func: this.routerCancelButton,
					but2Func: this.routerPassword,
				},
				component: ProvideInternetPopUp,
			});
			// }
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
		log.sys("USER CANCELED PAIRING");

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
		log.sys("FOREGROUND OR BACKGROUND IN PAIRING WIFI CHECK BLE CHECK", {
			appState,
			wifiTurnONUsingSetting: this.wifiTurnONUsingSetting,
			BLETurnONUsingSetting: this.BLETurnONUsingSetting,
		});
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
				Globalstrings.ByClickingOkButtonYouWillBeNavigatedToWifiSettingsWhereYouHaveToTurnONYourWifiAndReturnToTheApp,
			)
				.then(
					(value) => {
						log.sys("Turn ON Wi-Fi showAlert", value);
						if (value) {
							foreground = MANUAL_ACTIONS.ENABLE_WIFI_ON;
							goToWifiSettings();
						}
					},
					(err) => {
						log.sys("NOT HAVING WIFI PERMISSION", err);
						toastShow(Globalstrings.PairingCancelledNotHavingWIFIPermission);
						this.forceExit();
					},
				)
				.catch((err) => {
					log.err("turnONWifi NOT HAVING WIFI PERMISSION", err);
					this.proceedWIFIPairing(PAIRING_FAILURE);
				});
		}
	};

	/**
	 *
	 */
	trySmartConfig = async () => {
		log.sys("SMART CONFIG PAIRING DETAILS ssid password router exist", {
			ssid: this.state.ssid,
			Password: this.state.Password,
			routerExist: this.state.routerExist,
		});
		if (this.state.ssid && this.state.routerExist) {
			getCurrentIPAddress()
				.then(
					(ip) => {
						serverSocket(ip, SERVER_PORT);
						setcrediantial(this.state.ssid, this.state.Password, this.state.bssid);
						log.sys("PAIRING ANIMATION CHANGED TO SMART CONFIG");
						this.changeAnimation(0);
						startSmartConfig(this.state.ssid, this.state.Password)
							.then(
								(res) => {
									log.sys("SMARTCONFIG RESPONSE", res);
								},
								(err) => {
									log.sys("trySmartConfig SMARTCONFIG SCANNING", err);
								},
							)
							.catch((err) => {
								log.err("trySmartConfig SMART CONFIG SCANNING", err);
							});
					},
					(err) => {
						log.sys("trySmartConfig CAN'T FETCH IP ADDRESS WHILE SMART CONFIG", err);
						this.proceedWIFIPairing(PAIRING_FAILURE);
					},
				)
				.catch((error) => {
					log.err("trySmartConfig CAN'T FETCH IP ADDRESS WHILE SMART CONFIG", error);
					this.proceedWIFIPairing(PAIRING_FAILURE);
				});
		} else {
			this.changeAnimation(3);
		}
	};

	timerCallBack = (value) => {
		log.sys("timerCallBack Timer", value);
		if (value == SMART_CONFIG_TIMEOUT) {
			if (this.currentPairingType == BLE) {
				// nothing should be done since it will be transfering mobile
			} else if (this.currentPairingType == ROUTER) {
				if (this.state.ssid != "" && PAIRING_MODE.ROUTER && this.state.routerExist) {
					log.sys("SMART CONFIG TIMER EXPIRED TRYING TO STOP SMART CONFIG BROADCAST");
					stopSmartConfig(); //only sm broadcast must be stopped since
				}
			} else if (this.currentPairingType === false) {
				log.sys("BLE TIMER EXPIRED CLEARING BLE MANAGER");
				clearBlutooth_manager();
				if (this.state.ssid != "" && PAIRING_MODE.ROUTER && this.state.routerExist) {
					log.sys("SMART CONFIG TIMER EXPIRED TRYING TO STOP SMART CONFIG BROADCAST");
					stopSmartConfig();
				}
			}
		}
		if (value == SMART_CONFIG_TIMEOUT_WR) {
			if (this.currentPairingType == BLE) {
				// nothing should be done since it will be transfering mobile
			} else if (this.currentPairingType == ROUTER) {
				if (this.state.ssid != "" && PAIRING_MODE.ROUTER && this.state.routerExist) {
					log.sys("CLOSE SMART CONFIG SERVER SOCKET");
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
			log.sys("PAIRING TIMER EXPIRED");
			toastShow(Globalstrings.pairingSecondsCompleted);
		}
	};

	/**
	 *
	 */
	searchAP = async () => {
		wrapperScanDeviceAP(DEVICE_AP_SSID)
			.then((scanlist) => {
				log.sys("SEARCH AP LIST", scanlist);
				if (scanlist && scanlist.length > 1) {
					this.showActionSheet(scanlist, 1);
				} else if (scanlist && scanlist.length == 1) {
					log.sys("DEVICE SSID FOUND IN AP SCAN");
					this.setState({
						deviceAPName: scanlist[0],
						// status: "Device SSID found",
					});
					this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_AP);
				} else {
					log.sys("NO DEVICE SSID FOUND IN AP SCAN");
					this.proceedWIFIPairing(PAIRING_FAILURE);
				}
			})
			.catch((err) => {
				log.err("searchAP OCCURED WHILE AP SCAN", err);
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
			WIFI_CONNECT_CONFIG.TIMEOUT,
		)
			.then((connectionStatus) => {
				log.sys("AP CONNECT STATUS", connectionStatus);
				if (connectionStatus) {
					this.proceedWIFIPairing(WIFI_PAIRING.CHECK_MANUAL_CONNECTION);
				} else {
					this.isPairingStarted && this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_MANUAL_AP);
				}
			})
			.catch((err) => {
				log.err("connectAP OCCURED IN AP CONNECT", err);
				this.isPairingStarted && this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_MANUAL_AP);
			});
	};

	connectManualAP = async () => {
		showAlert(
			Globalstrings.PleaseConnectManually,
			Globalstrings.formatString(
				Globalstrings.ConnectToManuallyUsingThePasswordTheAppSettings,
				this.state.deviceAPName,
				PAIRING_WIFI_PASSWORD,
			),
		)
			.then(
				(value) => {
					if (value) {
						foreground = MANUAL_ACTIONS.CONNECT_WIFI;
						log.sys("GO TO SETTING TO CONNECT MANUALLY", foreground);
						goToWifiSettings();
					}
				},
				(err) => {
					log.sys("USER DIDN'T ACCEPT THE CONNECT MANUALLY", err);
					toastShow(Globalstrings.PairingCancelledCanConnectWithWIFI);
					this.forceExit();
				},
			)
			.catch((err) => {
				log.err("connectManualAP USER DIDN'T ACCEPT THE CONNECT MANUALLY", err);
				this.proceedWIFIPairing(PAIRING_FAILURE);
			});
	};

	checkManualConnection = async () => {
		wrapperManualConnectedSSID(DEVICE_AP_SSID)
			.then((ssidMatch) => {
				log.sys("CHECKING DEVICE CONNECTED TO DEVICE AP", ssidMatch);
				if (ssidMatch) {
					this.proceedWIFIPairing(WIFI_PAIRING.SEND_WIFI_MESSAGES);
				} else {
					this.isPairingStarted && this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_MANUAL_AP);
				}
			})
			.catch((err) => {
				log.err("checkManualConnection CHECKING DEVICE CONNECTED TO DEVICE AP", err);
				this.isPairingStarted && this.proceedWIFIPairing(WIFI_PAIRING.CONNECT_MANUAL_AP);
			});
	};

	sendWifiMessages = async () => {
		wrapperDeviceAccessPointIP(
			this.state.deviceAPName,
			PAIRING_WIFI_PASSWORD,
			WIFI_CONNECT_CONFIG,
		)
			.then((ipAddress) => {
				log.sys("FETCHING WIFI IP TO AP CREATE SOCKET", ipAddress);
				if (ipAddress) {
					try {
						updateAllowClient(true);
						CreateTcp_WifiConnection(
							ipAddress,
							this.state.ssid,
							this.state.Password,
							this.state.ssid != "",
						);
						this.changeAnimation(4);
					} catch (e) {
						log.err("FETCHING GATEWAY OF IP ADDRESS", e);
						this.proceedWIFIPairing(PAIRING_FAILURE);
					}
				} else {
					log.sys("sendWifiMessages FETCHING GATEWAY OF IP ADDRESS");
					this.proceedWIFIPairing(PAIRING_FAILURE);
				}
			})
			.catch((err) => {
				log.err("sendWifiMessages FETCHING GATEWAY OF IP ADDRESS", err);
				this.proceedWIFIPairing(PAIRING_FAILURE);
			});
	};

	cleanUp = () => {
		this.stopTheTimer();
	};

	render() {
		const { isTablet, theme } = this.props;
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
						backgroundColor: theme.colors.background,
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
									theme={this.props.theme}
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
											color: theme.colors.textPrimary,
											fontFamily: FONT_FAMILY_REGULAR,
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
	isTablet: state.ui_state.isTablet,
});
const AddNewDeviceWrapper = (props) => {
	const { theme } = useTheme();
	return <AddNewDevice {...props} theme={theme} />;
};

export default connect(mapStateToProps)(AddNewDeviceWrapper);
