// import React, { useRef, useCallback } from "react";
// import {
// 	alldeviceUpdate1,
// 	binVersionUpdateAfterOTAUpdate1,
// 	dynamic_cert_sts_handler1,
// 	remove_device_func1,
// 	setOtaStateFunc1,
// 	pageRedirection1,
// 	recomm_cancel1,
// 	recomm_apply1,
// 	testcaseNum1,
// 	Energy_Saving_Update_Func1,
// 	setON1,
// 	localsetConnectionFunc1,
// 	authStatusControl,
// 	frameAck1,
// 	device_parameter_update1,
// 	Device_ID_Update_Function1,
// 	user_control_params_update1,
// 	allDeviceStatus1,
// 	redirectOptions,
// 	loaderCallFunc1,
// 	addNewDevice,
// 	is_unread1,
// 	goBack1,
// 	App_ID_Full_Status_Check1,
// 	setconnectionFunc1,
// 	instantonoffstatusFunc1,
// 	energy_drive_config_update1,
// 	getUrlAsync,
// 	navigateTo1,
// 	localNetworkPermission,
// 	logout1,
// 	backgroundAction1,
// 	instantonoffstatusFunc2,
// 	remove_device_func_panel,
// 	getDeviceZone,
// } from "../Application_Configuration_Modules/Utility_Layer/home_helper";
// import {
// 	SafeAreaView,
// 	View,
// 	Text,
// 	Animated,
// 	Pressable,
// 	BackHandler,
// 	Linking,
// 	Platform,
// 	ScrollView,
// 	TouchableOpacity,
// } from "react-native";
// import {
// 	malFunction_alert,
// 	toastShow,
// } from "../Application_Configuration_Modules/screenComponents/All_toast";

// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
// import Header from "../Application_Configuration_Modules/Component_Layer/Header/HeaderMain";
// import { BUTTON_TEXT_COLOR, textColor, descriptionColor, height } from "../config/theme";
// import { useState, useEffect } from "react";
// // import OptionsCard from "../components/OptionsCard";
// import { AuthContext } from "../Store/context";
// import EventEmitter from "react-native-eventemitter";
// import { appEventEmitter, createNotify, Schedule_update_from_device } from "@packages/shared";
// import {
// 	setLoginState,
// 	setAllDevicesList,
// 	setSelectedDeviceinPojo,
// 	spanTracker,
// 	getAllDeviceList,
// 	setLocation_Id,
// } from "@packages/shared";
// import {
// 	Device_power_on,
// 	offline_index_sync_wait,
// 	TimeSyncStatus,
// } from "../Application_Configuration_Modules/commonFunctions/Listeners";
// import LocalStrings from "../config/localization";
// import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
// import NetInfo from "@react-native-community/netinfo";
// import { api_buffer_call } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer";
// import { energy_saved_wasted } from "../Application_Configuration_Modules/Analytics_Application_Config/Analtytics_Storage";
// import { Geyser_session_data_sync_with_server } from "../Application_Configuration_Modules/Analytics_Application_Config/usage_Analytics";
// import { Offline_Data_Trigger_Func_Call } from "../Application_Configuration_Modules/AI_Analytics/Compute_analytics";
// import { AppState } from "react-native";
// import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
// import { useDispatch, useSelector } from "react-redux";
// import { useResponsive } from "../config/responsiveConvert";
// import TopCardsSection from "../components/TopCardsSection";
// import EnableScreenSharing from "../components/EnableScreenSharing";
// import BottomPopup from "../Application_Configuration_Modules/Component_Layer/dialogTypes/BottomPopup";
// import WithDeviceComponent from "../components/WithDeviceComponent";
// import PairingPopup from "../components/PairingPopup";
// import NoDeviceComponent from "../components/NoDeviceComponent";
// import { useFocusEffect } from "@react-navigation/native";
// import NetworkErrorScreen from "../Application_Configuration_Modules/Component_Layer/NoInternet/no_internet_component";
// import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
// import SmartScene_Component from "../sceneManagement/components/smart_scene_component";
// import { PRODUCT_TYPE } from "../constants";
// import RNExitApp from "react-native-exit-app";
// import {
// 	apiService,
// 	clearShareScreen,
// 	removeUserToken,
// 	setShareScreen,
// } from "@packages/shared";
// import { store } from "@packages/shared";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { removeAsyncStorage } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
// import AddIconRoundSVG from "../assets/Svg/AddIconRoundSVG";
// import HeaderComponent from "../components/HeaderComponent";
// import { useTheme } from "@innomate/theme";

// var infoLog = "[info] ";
// var warnLog = "[warn] ";
// var js = "Home.js ";
// var firstEmitterInit = true;
// var strDeepLinkUrl = "";
// var isUseeffectReached = false;

// const Home = ({ navigation }) => {
// 	//  const renderCount = useRef(0);

// 	//  useEffect(() => {
// 	//   renderCount.current += 1;

// 	//  });

// 	const scrollX = React.useRef(new Animated.Value(0)).current;
// 	const [selectedDevice, setSelectedDevice] = useState(0);
// 	const [showOptions, setOptions] = useState(false);
// 	const [lastBackPressed, setLastBackPressed] = useState(false);
// 	const [visible, setVisible] = useState(false);
// 	const [networkError, setNetworkError] = useState(false);
// 	const [shownScene, setShownScene] = useState(true);

// 	const {
// 		loginState,
// 		signOut,
// 		removeDevice,
// 		setDevice,
// 		updateAllDeviceStatus,
// 		deviceStateUpdate,
// 		userDetailUpdate,
// 	} = React.useContext(AuthContext);
// 	const { associative_devices, userDetails } = loginState;
// 	const { UserName, _id, firmwareAutoDownload, firmwareAutoUpload } = loginState.userDetails
// 		? loginState.userDetails
// 		: {};
// 	const [pressed, setPressed] = useState(false);
// 	const [allDevices, setAllDevices] = useState(associative_devices);

// 	const flatListRef = useRef();
// 	const [showing, setView] = useState(false);
// 	const [r_time, setr_time] = useState(0);
// 	const [remove_device, setRemoveDevice] = useState(false);

// 	const appState = useRef(AppState.currentState);
// 	// const [closeApp, setCloseApp] = useState(false);
// 	const backPressCount = useRef(0);
// 	const backPressTimer = useRef(null);
// 	const [notify_length, setNotify_len] = useState({
// 		notification: false,
// 		maintenance: false,
// 	});

// 	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
// 	const [isSharedScreen, setIsSharedScreen] = useState(shareScreenInfo.isSharedScreen || false);

// 	const [userSharedTome, setUsersSharedToMe] = useState([]);
// 	const [usersShared, setUsersShared] = useState([]);
// 	const [hierarchy, setHierachy] = useState([]);
// 	const [sharedList, setSharedList] = useState([]);
// 	const app_theme = useSelector((state) => state.ui_state.app_theme);
// 	const { theme } = useTheme();
// 	const [loader, setLoading] = useState(false);
// 	const isTablet = useSelector((state) => state.ui_state.isTablet);
// 	const { hpFromPx } = useResponsive();
// 	const user_id = useSelector((state) => state.user_state.user_id);

// 	useFocusEffect(
// 		useCallback(() => {
// 			setIsSharedScreen(shareScreenInfo.isSharedScreen);
// 		}, [shareScreenInfo]),
// 	);
// 	const reducerDispatch = useDispatch();
// 	/**
//   @description Retrieves the latest state of all devices.
//   This function accesses the current state of all devices asynchronously and returns it.
//   @copyright Last modified 08/11/2024 Muthu Selvam
//   @returns {Promise<Array>} A promise that resolves to an array containing the latest state of all devices.
//   */

// 	const getLatestState = async () => {
// 		return new Promise((resolve) => {
// 			let All_Devices = [];
// 			setAllDevices((nextState) => {
// 				All_Devices = nextState;
// 				resolve(All_Devices);
// 				return nextState;
// 			});
// 		});
// 	};

// 	/**
//   @description Retrieves the latest selected device.
//   This function asynchronously accesses and returns the current state of the selected device.
//   @copyright Last modified 08/11/2024 Muthu Selvam
//   @returns {Promise<Object>} A promise that resolves to the current state of the selected device.
//   */

// 	const getLatestSelectedDevice = async () => {
// 		return new Promise((resolve) => {
// 			let Selected_device;
// 			setSelectedDevice((nextState) => {
// 				Selected_device = nextState;
// 				resolve(Selected_device);
// 				return Selected_device;
// 			});
// 		});
// 	};

// 	/**
//    @description Redirects to PageRedirection page, disabling button on one second
//    @copyright Last modified 22/10/2024 prasanthi
//    @returns void
//   */

// 	const pageRedirection = async (page, setON) => {
// 		pageRedirection1(
// 			page,
// 			setPressed,
// 			navigation,
// 			getLatestState,
// 			getLatestSelectedDevice,
// 			setON,
// 		);
// 	};

// 	/**
//      @description Asynchronously retrieves the "is_unread" status from local storage, checks if any notifications or maintenance messages are unread,
//      and updates the state accordingly. If the stored data is unavailable, it defaults to an object with both notification and maintenance set to false.
//      @copyright Last modified 22/10/2024 prasanthi
//      @returns void
//   */

// 	const is_unread = async () => {
// 		is_unread1(setNotify_len);
// 	};

// 	/**
//   @description
//   This hook manages side effects related to the component's lifecycle. It checks if there are associative devices available; if so, it calls the `localNetworkPermission` function to request local network permissions.
//   It sets up an event listener for hardware back button presses to invoke the `goBack` function. Additionally, it subscribes to network connectivity changes using the `NetInfo` listener.
//   If the internet is reachable and there are associative devices, it triggers multiple API calls: `api_buffer_call`, `Offline_Data_Trigger_Func_Call`, and `Geyser_session_data_sync_with_server` with the list of associative devices.
//   The hook logs the length and content of `associative_devices` for debugging purposes.
//   Upon component unmounting, it cleans up the event listeners to prevent memory leaks.
//   @copyright Last modified 22/10/2024 prasanthi
//   @param {Object} associative_devices - An array of devices associated with the user
//   @returns void
//  */

// 	useEffect(() => {
// 		associative_devices?.length ? localNetworkPermission() : null;
// 		const backHandler = BackHandler.addEventListener("hardwareBackPress", goBack);
// 		const subscription = AppState.addEventListener("change", backgroundAction);
// 		const subscribe = NetInfo.addEventListener((data) => {
// 			data.isInternetReachable &&
// 				associative_devices?.length &&
// 				(api_buffer_call(),
// 				Offline_Data_Trigger_Func_Call(associative_devices),
// 				Geyser_session_data_sync_with_server(associative_devices));
// 		});
// 		return () => {
// 			subscribe();
// 			subscription.remove();
// 			backHandler.remove();
// 		};
// 	}, [showOptions, lastBackPressed]);

// 	/**
//   * @description
//   * This function handles deep linking by checking if the effect has not been previously reached and if valid deep link URL is present.
//   * If both conditions are satisfied, it logs the deep link URL using the `saveConsole` function for debugging purposes, and subsequently
//    calls the `getUrlAsync` function with the deep link URL to process the link. This function facilitates navigation from external links
//    directly into the application, enabling users to access specific content or features.
//   * @copyright Last modified 22/10/2024 prasanthi
//   * @param {string} strDeepLinkUrl - The deep link URL that is captured from the linking event. This URL is used to navigate to a specific location within the app.
//   * @param {boolean} isUseeffectReached - A flag indicating whether the `useEffect` hook has been reached previously, preventing redundant calls to `getUrlAsync`.
//   * @returns {void}
//   */

// 	const deepLink = () => {
// 		// saveConsole("deep linking =====================>", strDeepLinkUrl);
// 		if (isUseeffectReached == false && strDeepLinkUrl != "") {
// 			getUrlAsync(strDeepLinkUrl, getLatestState);
// 		}
// 	};

// 	const getUserSharedByMe = async () => {
// 		const payload = {
// 			method: "get",
// 			url: `control/shrd-usr-cnt`,
// 			data: "",
// 		};
// 		return apiService(payload);
// 	};

// 	const getUsersShared = async () => {
// 		const payload = {
// 			method: "get",
// 			url: `control/shrd-to-me`,
// 			data: "",
// 		};
// 		return apiService(payload);
// 	};
// 	const getHeirarchy = async () => {
// 		const payload = {
// 			method: "get",
// 			url: "users/get-hierarchy-level",
// 			data: "",
// 		};
// 		return apiService(payload);
// 	};

// 	const shareScreenApiCall = async (user_id) => {
// 		const payload = {
// 			method: "get",
// 			url: `control/shrd-hier-to-me?assignedFrom=${user_id}`,
// 			data: "",
// 		};
// 		return apiService(payload);
// 	};

// 	const handleReload = async () => {
// 		setNetworkError(false);
// 		setLoading(true);

// 		let networkError = false;

// 		const handleCall = async (fn, label) => {
// 			try {
// 				const res = await fn();

// 				if (!(res?.status >= 200 && res?.status < 300)) {
// 					networkError = true;
// 				}

// 				return res;
// 			} catch (err) {
// 				if (!err.response) {
// 					networkError = true;
// 				}
// 				return null;
// 			}
// 		};

// 		try {
// 			const [toOthersResponse, toMeResponse, hierarchy] = await Promise.all([
// 				handleCall(getUserSharedByMe, "Users Shared By Me"),
// 				handleCall(getUsersShared, "Users Shared To Me"),
// 				handleCall(getHeirarchy, "Hierarchy Level"),
// 			]);

// 			if (networkError) {
// 				setNetworkError(true);
// 			}

// 			setUsersShared(toOthersResponse?.data?.users || []);
// 			setUsersSharedToMe(toMeResponse?.data?.data || []);
// 			setHierachy(hierarchy?.data?.hierarchy_level || []);
// 		} catch (error) {
// 		} finally {
// 			setTimeout(() => {
// 				setLoading(false);
// 			}, 2000);
// 		}
// 	};

// 	const getPayload = () => {
// 		let payload = {};
// 		if (shareScreenInfo?.isSharedScreen) {
// 			payload = {
// 				shared: true,
// 				assignedFrom: shareScreenInfo.user_id,
// 				user_id: user_id,
// 			};
// 		} else {
// 			payload = { shared: false, user_id: user_id };
// 		}
// 		return payload;
// 	};

// 	useFocusEffect(
// 		useCallback(() => {
// 			let isActive = true;
// 			const fetchSharedUsers = async () => {
// 				setLoading(true);
// 				const startTime = Date.now();
// 				let networkError = false;

// 				const handleCall = async (fn, label) => {
// 					try {
// 						const res = await fn();

// 						if (!(res?.status >= 200 && res?.status < 300)) {
// 							networkError = true;
// 						}
// 						return res;
// 					} catch (err) {
// 						if (!err.response) {
// 							networkError = true;
// 						}
// 						return null;
// 					}
// 				};

// 				try {
// 					const promises = [
// 						handleCall(getUserSharedByMe, "Users Shared By Me"),
// 						handleCall(getUsersShared, "Users Shared To Me"),
// 						handleCall(getHeirarchy, "Hierarchy Level"),
// 					];

// 					if (isSharedScreen) {
// 						promises.push(
// 							handleCall(() => shareScreenApiCall(shareScreenInfo?.user_id), "Share Screen"),
// 						);
// 					}

// 					const [toOthersResponse, toMeResponse, hierarchy, shareScreenRes] = await Promise.all(
// 						promises,
// 					);

// 					if (isActive) {
// 						if (networkError) {
// 							setNetworkError(true);
// 						}
// 						setUsersShared(toOthersResponse?.data?.users || []);
// 						setUsersSharedToMe(toMeResponse?.data?.data || []);
// 						setHierachy(hierarchy?.data?.hierarchy_level || []);
// 						setShownScene(!hierarchy?.data?.hierarchy_level.length);

// 						if (isSharedScreen && shareScreenRes) {
// 							if (shareScreenRes?.data?.shared_hier.length) {
// 								setSharedList(shareScreenRes.data.shared_hier);
// 								setShownScene(!shareScreenRes?.data?.shared_hier.length);
// 							} else {
// 								const profileInfo = store.getState().user_state.profileInfo;
// 								let userData = {
// 									user_name: profileInfo.username,
// 									image: profileInfo.profile_img,
// 									user_id: profileInfo._id,
// 									type: [],
// 								};
// 								toastShow("Your access has been removed. Redirecting to your premises.");
// 								setIsSharedScreen(false);
// 								reducerDispatch(setShareScreen({ ...userData, isSharedScreen: false }));
// 								AsyncStorage.setItem(
// 									"SCREEN_SHARED",
// 									JSON.stringify({ ...userData, isSharedScreen: false }),
// 								);
// 							}
// 						}
// 					}
// 				} catch (error) {
// 					setNetworkError(true);
// 				} finally {
// 					const elapsed = Date.now() - startTime;
// 					const minLoadingTime = 500;
// 					const remaining = minLoadingTime - elapsed;

// 					if (isActive) {
// 						if (remaining > 0) {
// 							setTimeout(() => setLoading(false), remaining);
// 						} else {
// 							setLoading(false);
// 						}
// 					}
// 				}
// 			};

// 			fetchSharedUsers();
// 			return () => {
// 				isActive = false;
// 			};
// 		}, [associative_devices, isSharedScreen]),
// 	);

// 	useEffect(() => {
// 		console.log("####");
// 		getDeviceZone(getPayload());
// 	}, [shareScreenInfo]);

// 	useEffect(() => {
// 		const appStates = AppState.addEventListener("change", deepLink);
// 		const linkingSubscription = Linking.addEventListener("url", ({ url }) => {
// 			strDeepLinkUrl = url;

// 			isFromUrl = false;
// 		});

// 		return () => {
// 			appStates.remove();
// 			linkingSubscription.remove();
// 		};
// 	}, []);

// 	/**
// 	 * @description Handles the back navigation behavior. If the user can navigate back within the app, it goes back to the previous screen.
// 	 * If not, it handles a double-tap on the back button to exit the app. It also checks and hides options if they are shown.
// 	 * @param {Object} navigation - The navigation object used for managing screen transitions.
// 	 * @param {boolean} showOptions - A boolean state to check if options are visible on the screen.
// 	 * @param {function} setOptions - A setter function to hide the options.
// 	 * @param {number} lastBackPressed - The timestamp of the last back button press.
// 	 * @param {function} setLastBackPressed - A setter function to update the timestamp of the last back button press.
// 	 * @param {function} closeApplication - A function that closes the application.
// 	 * @returns {boolean} Always returns true to indicate the back press was handled.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 */

// 	const goBack = () => {
// 		if (!navigation.canGoBack()) {
// 			if (showOptions) {
// 				setOptions(false);
// 				return true;
// 			}

// 			if (backPressCount.current === 0) {
// 				backPressCount.current = 1;
// 				toastShow("Press back again to exit");

// 				backPressTimer.current = setTimeout(() => {
// 					backPressCount.current = 0;
// 				}, 2000);

// 				return true;
// 			} else {
// 				if (backPressTimer.current) {
// 					clearTimeout(backPressTimer.current);
// 					backPressTimer.current = null;
// 				}
// 				backPressCount.current = 0;
// 				RNExitApp.exitApp();
// 				return true;
// 			}
// 		} else {
// 			navigation.goBack();
// 		}
// 		return true;
// 	};

// 	const backgroundAction = (nextAppState) => {
// 		backgroundAction1(appState, nextAppState);
// 		appState.current = nextAppState;
// 	};

// 	/**
//   @description Updates the options state with the provided value.
//   This function sets the options to the specified value asynchronously.
//   @param {*} value - The value to update the options state.
//   @returns {void}
//   @copyright Last modified 08/11/2024 Muthu Selvam

//  */

// 	const OptionsEnable = async (value) => {
// 		setOptions(value);
// 	};

// 	/**
//   * @description Calculates and logs energy values based on the selected device's serial number.
//   * This function invokes the energy_saved_wasted_calculation function using the serial number
//   * of the currently selected device and logs a message when called.
//   * @returns {Promise<void>} Returns a promise that resolves when the energy calculation is complete.
//      @copyright Last modified 22/10/2024 prasanthi
//   */

// 	async function energy() {}

// 	useEffect(() => {
// 		saveConsole("Home.js associative_devices ==> ", associative_devices);
// 		setLoginState(loginState);
// 	}, []);

// 	/**
//   * @description Manages the ON/OFF status of a selected device by performing
//   * operations based on its current state and properties. If the device is off,
//   * it recommends actions based on usage limits and updates the system accordingly.
//   * The function also logs relevant data for debugging purposes.
//      @copyright Last modified 22/10/2024 prasanthi
//   * @returns {Promise<void>} Returns a promise that resolves when the device
//   * status is successfully updated.
//   */

// 	const logout = () => {
// 		logout1(signOut, getLatestState);
// 		setVisible(false);
// 	};

// 	//  const logout = async () => {
// 	//   let associative_devices = await getLatestState();
// 	//   setDynamicCertInProgress({});
// 	//   signOut(associative_devices);
// 	//  };

// 	//  const logout = async (getLatestState) => {
// 	//   let associative_devices = await getLatestState();
// 	//   setDynamicCertInProgress({});
// 	//   signOut(associative_devices);
// 	//  };

// 	/**
// 	 * @description Validates device status based on provided data; navigates to "ShareDevice"
// 	 * if conditions are met or triggers a max user alert.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - The data object containing device information.
// 	 * @param {string} data.serial_no - The device's serial number.
// 	 * @param {string} data.app_id - The associated application ID.
// 	 * @param {number} data.max_user_count - Maximum allowed users for the device.
// 	 * @param {number} data.current_filled_user_count - Current registered users for the device.
// 	 * @returns {void} This function does not return a value.
// 	 */

// 	const App_ID_Full_Status_Check = (data) => {
// 		App_ID_Full_Status_Check1(data, getLatestState, getLatestSelectedDevice, navigation);
// 	};

// 	/**
// 	 * @description Navigates to a specified screen; if the target is "ShareDevice",
// 	 * it checks the maximum users before proceeding; otherwise, it navigates directly to the given screen.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {string} value - The target screen name to navigate to. If "ShareDevice",
// 	 *                          it triggers a check for maximum users.
// 	 * @returns {Promise<void>} This function returns a promise that resolves when navigation is complete.
// 	 */

// 	const navigateTo = async (value) => {
// 		navigateTo1(navigation, value, getLatestState, getLatestSelectedDevice);
// 	};
// 	/**
// 	 * @description Cancels the recommendation view, calculates wasted energy based on
// 	 * the remaining time, and sends session data regarding energy usage.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @returns {void} This function does not return a value.
// 	 */

// 	const recomm_cancel = () => {
// 		recomm_cancel1(setView, getLatestState, energy_saved_wasted);
// 	};

// 	/**
//  * @description Applies the recommendation by setting the relay on for a specified time,
//  * calculating energy saved, and sending session data regarding energy usage.
//  * @copyright Last modified 22/10/2024 prasanthi
//  * @returns {void} This function does not return a value.

//  */

// 	const recomm_apply = () => {
// 		recomm_apply1(setView, getLatestState, energy_saved_wasted);
// 	};

// 	useEffect(() => {
// 		let All_Devices = associative_devices;
// 		if (All_Devices) {
// 			// setAllDevicesList(All_Devices, "home1");
// 			//  saveConsole(associative_devices, All_Devices, "######");
// 			setAllDevices(All_Devices);
// 			try {
// 				flatListRef.current.scrollToIndex({ index: selectedDevice });
// 			} catch (err) {}
// 			setSelectedDeviceinPojo(selectedDevice);
// 		}
// 	}, [associative_devices]);

// 	/**
// 	 * @description Handles the connection status for a device, determining whether the connection is coming from the server or locally.
// 	 * It updates the connection status for a specific device, performs server authentication if needed, and syncs device data with the server.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - An object containing the serial number and connection data for the device.
// 	 * @param {string} data.serial_no - The serial number of the device.
// 	 * @param {boolean} data.data - The connection status data from the server (true or false).
// 	 * @returns {Promise<void>} This function performs asynchronous operations but does not return a value.
// 	 */

// 	const setconnectionFunc = useCallback(async (data) => {
// 		setconnectionFunc1(data, getLatestState, loginState, setAllDevices, updateAllDeviceStatus);
// 	}, []);

// 	/**
// 	 * @description Manages the local connection for a device, updating its connection status.
// 	 * If the device is connected locally, it disconnects from the server, and if disconnected locally,
// 	 * it tries to establish server connectivity and updates relevant device states.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - Data related to the device connection.
// 	 * @param {string} data.serial_no - The serial number of the device.
// 	 * @param {boolean} data.data - The local connection status (true for connected, false for disconnected).
// 	 *
// 	 * @returns {Promise<void>} Performs asynchronous actions but does not return a value.
// 	 */

// 	const localsetConnectionFunc = useCallback(async (data) => {
// 		localsetConnectionFunc1(
// 			data,
// 			getLatestState,
// 			setAllDevices,
// 			updateAllDeviceStatus,
// 			loginState,
// 		);
// 	}, []);

// 	/**
// 	 * @description Handles the instant on/off status update for devices, manages associated device state changes, and displays toast messages based on device and app status.
// 	 *
// 	 * @param {Object} data - Data object containing device information.
// 	 * @param {string} data.serial_no - The serial number of the device.
// 	 * @param {number} data.relay_status - Status of the relay, where 1 indicates "on" and 0 indicates "off".
// 	 * @param {number} data.state - Represents the state for various operations:
// 	 *   - 1: App on/off
// 	 *   - 2: Device on/off
// 	 *   - 3: Schedule on/off
// 	 * @param {number} data.app_id - Application ID associated with the device.
// 	 * @param {boolean} [data.response_sts] - Optional status to indicate response for device loading control.
// 	 * @copyright Last modified 06/11/2024.
// 	 * @returns {void} - Updates device state, displays status messages, and controls loader state.
// 	 */

// 	const instantonoffstatusFunc = useCallback((data) => {
// 		//console.error("Gdsaggkdsfkdjf; changes");
// 		instantonoffstatusFunc2(data, getLatestState, setAllDevices, deviceStateUpdate);
// 	}, []);

// 	/**
// 	 * @description Triggers the loader functionality for a device, optionally checks for an OTA firmware update, and updates the device loading state based on the provided data.
// 	 *
// 	 * @param {string} serial - The serial number of the device.
// 	 * @param {boolean} data - The flag indicating whether to enable (`true`) or disable (`false`) the loader.
// 	 * @param {number} time - The time interval for checking the loader status.
// 	 * @param {boolean} ota_availableChek - A flag indicating whether OTA update availability should be checked.
// 	 * @param {string} checkloaderfunction - The name or description of the function triggering the loader change.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @returns {void} Triggers loader state changes and checks OTA firmware update status if applicable.
// 	 */

// 	const loaderCallFunc = useCallback(
// 		async (serial, data, time, ota_availableChek, checkloaderfunction) => {
// 			loaderCallFunc1(
// 				serial,
// 				data,
// 				time,
// 				ota_availableChek,
// 				checkloaderfunction,
// 				getLatestState,
// 				firmwareAutoDownload,
// 				firmwareAutoUpload,
// 				deviceStateUpdate,
// 				userDetailUpdate,
// 				userDetails,
// 				setAllDevices,
// 			);
// 		},
// 		[],
// 	);

// 	/**
// 	 * @description Updates the authentication status of a device by triggering the `authStatusControl` function with the provided parameters.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {string} serial_no - The serial number of the device to update.
// 	 * @param {boolean} replace - Whether to replace the existing authentication status.
// 	 * @param {boolean} status - The new authentication status to set for the device.
// 	 * @param {number} timeout - The timeout duration (in milliseconds) for the status change.
// 	 * @returns {void} Updates the authentication status for the device.
// 	 */

// 	const deviceAuthStatusCallFunc = useCallback(async (serial_no, replace, status, timeout) => {
// 		authStatusControl(serial_no, replace, status, timeout);
// 	}, []);

// 	//  /**
// 	//   * @description Handles the Over-The-Air (OTA) firmware update process by checking the current version, downloading the firmware if needed, and triggering the update. This function also handles automatic download and upload if those settings are enabled.
// 	//   * @copyright Last modified 22/10/2024 prasanthi
// 	//   * @param {number} index - The index of the device in the list of `associative_devices`.
// 	//   * @returns {Promise<void>} This function is asynchronous and returns a promise that resolves when all update operations are completed.
// 	//   */

// 	/**
// 	 * @description Navigates the user to the "Maintenance" screen in the application.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @returns {void} This function does not return any value.
// 	 */

// 	const navigate_to = () => {
// 		// navigation.navigate("Maintenance");
// 	};

// 	/**
// 	 * @description Detects a device malfunction and triggers an alert with a message. It provides the user an option to navigate to the "Maintenance" screen.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @returns {void} This function does not return any value.
// 	 */

// 	const Malfunction_detected = () => {
// 		saveConsole("MalfunctionDetected");
// 		malFunction_alert(
// 			Globalstrings.alert,
// 			Globalstrings.YourDeviceHasSomeMalfunctionErrorCanTurnOneRelayCheckAndRecoverYourDevice,
// 			navigate_to,
// 		);
// 	};

// 	/**
// 	 * @description Callback function to update the state of all devices with the provided data. Updates multiple device attributes such as firmware version, name, admin status, heating duration, and network details, and synchronizes this data across device state.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - The data object containing updated information for a specific device.
// 	 * @param {string} data.serial_no - The serial number of the device to be updated.
// 	 * @param {Object} [data.data] - Contains various properties like `max_alaram_supported` and `name` for device update.
// 	 * @param {number} [data.prime_mode_enable] - If present, updates the admin status of the device.
// 	 * @param {boolean} [data.remove_success] - If true, resets the admin status of the device.
// 	 * @param {string} [data.app_id] - The app ID associated with the device.
// 	 * @param {string} [data.token_key] - The token key for the device.
// 	 * @param {number} [data.HeatingDuration] - The heating duration usage limit.
// 	 * @param {string} [data.ssid] - The SSID (network name) of the device's router.
// 	 * @param {string} [data.bssid] - The BSSID (MAC address) of the device's router.
// 	 * @param {string} [data.updateblemac] - The Bluetooth MAC address of the device.
// 	 * @param {string} [data.IP_add] - The IP address of the device.
// 	 * @returns {Promise<void>} Returns a promise that updates the state of the devices.
// 	 */

// 	const alldeviceUpdate = useCallback(async (data) => {
// 		alldeviceUpdate1(data, getLatestState, setAllDevices, deviceStateUpdate);
// 	}, []);

// 	/**
// 	 * @description Callback function to process acknowledgment frames by removing the buffer for the selected device and updating the state of all devices and the selected device index.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - The data received in the acknowledgment frame.
// 	 * @returns {Promise<void>} Returns a promise that handles state updates for devices and the selected device.
// 	 */

// 	const frameAck = useCallback(async (data) => {
// 		frameAck1(data, getLatestState, getLatestSelectedDevice, setAllDevices);
// 	}, []);

// 	/**
// 	 * @description Updates the parameters of a device based on the provided data.
// 	 * It checks for specific conditions such as SSID changes and connection success,
// 	 * and performs necessary updates in the state for the corresponding device.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - The data containing parameters to update for the device.
// 	 * @param {string} data.serial_no - The serial number of the device to update.
// 	 * @param {string} [data.ssid] - The new SSID to associate with the device, if available.
// 	 * @param {boolean} [data.force_remove_flag] - Flag indicating whether to force remove the router settings.
// 	 * @param {number} [data.router_conn_success] - Indicates the success status of the router connection.
// 	 * @param {string} [data.app_id] - The application ID for the device.
// 	 * @returns {Promise<void>} Returns a promise that resolves when the device parameters are updated.
// 	 */

// 	const device_parameter_update = async (data) => {
// 		device_parameter_update1(data, getLatestState, deviceStateUpdate);
// 	};

// 	/**
// 	 * @description Updates the device ID information in the device list based on the provided data.
// 	 * It retrieves the list of all devices, finds the index of the device with the specified serial number,
// 	 * and updates the device state if found.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - The data containing the new device ID information.
// 	 * @param {string} data.serial_no - The serial number of the device to update.
// 	 * @returns {Promise<void>} Returns a promise that resolves when the device ID update operation is completed.
// 	 */

// 	const Device_ID_Update_Function = useCallback(async (data) => {
// 		Device_ID_Update_Function1(data, deviceStateUpdate);
// 	}, []);

// 	/**
// 	 * @description Updates the user control parameters for a specific device based on the provided data.
// 	 * It retrieves the list of all devices, finds the device with the specified serial number,
// 	 * and updates its control parameters if the device is found.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - The data containing the user control parameters to update.
// 	 * @param {string} data.serial_no - The serial number of the device to update.
// 	 * @param {Object} data.data - The control parameters to be updated for the device.
// 	 * @returns {Promise<void>} Returns a promise that resolves when the parameter update operation is completed.
// 	 */

// 	const user_control_params_update = async (data) => {
// 		user_control_params_update1(data, deviceStateUpdate);
// 	};

// 	/**
// 	 * @description Handles periodic updates of device data based on the provided input.
// 	 * It updates the state of devices in the system by processing the incoming data and syncing
// 	 * the respective parameters for each device type.
// 	 * @param {Object} data - The data containing periodic updates for a specific device.
// 	 * @param {string} data.serial_no - The serial number of the device being updated.
// 	 * @param {Object} data.data - The specific data to update, which includes the parameter ID and values.
// 	 * @param {number} data.data.parameterID - The identifier for the type of data being updated (e.g., electrical, temperature).
// 	 * @param {number} data.data.current - The current value being updated (in milliamps).
// 	 * @param {number} data.data.voltage - The voltage value being updated (in millivolts).
// 	 * @param {number} data.data.power - The power value being updated.
// 	 * @param {number} data.data.temp - The temperature value being updated (in millivolts).
// 	 * @returns {Promise<void>} Returns a promise that resolves when the periodic data update operation is completed.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 *
// 	 */

// 	/**
// 	 * @description Initializes event listeners for various application events when the component mounts.
// 	 * This effect sets up event listeners using an EventEmitter to handle updates and actions related
// 	 * to device status, user control parameters, and various device functionalities.
// 	 * It ensures that the event listeners are cleaned up when the component unmounts or if the effect runs again.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @returns {void}
// 	 * The effect does not return a value, but it registers event listeners and handles cleanup.
// 	 */

// 	useEffect(() => {
// 		if (firstEmitterInit) {
// 			firstEmitterInit = false;
// 			EventEmitter.on("App_ID_Full_Check", App_ID_Full_Status_Check);
// 			EventEmitter.on("setConnection", setconnectionFunc);
// 			EventEmitter.isListenerActive = true;
// 			EventEmitter.on("localsetConnection", localsetConnectionFunc);
// 			EventEmitter.on("instantonoffstatus", instantonoffstatusFunc);

// 			EventEmitter.on("user_control_params_update", user_control_params_update);
// 			EventEmitter.on("Trigger", is_unread);

// 			EventEmitter.on("currentDeviceStatus", createNotify);
// 			EventEmitter.on("DevicePowerOn", Device_power_on);
// 			EventEmitter.on("TimeSyncStatus", TimeSyncStatus);
// 			// EventEmitter.on("Schedule_data_setup", Schedule_update_from_device);
// 			EventEmitter.on("offline_info_json", offline_index_sync_wait);
// 			EventEmitter.on("frameAck", frameAck);
// 			EventEmitter.on("removeDevice_redirection", remove_device_func);
// 			EventEmitter.on("alldeviceUpdate", alldeviceUpdate);
// 			EventEmitter.on("loaderCallFunc", loaderCallFunc);
// 			EventEmitter.on("deviceAuthStatusCallFunc", deviceAuthStatusCallFunc);
// 			EventEmitter.on("binVersionUpdateAfterOTAUpdate", binVersionUpdateAfterOTAUpdate);
// 			EventEmitter.on("otaState", setOtaStateFunc);
// 			EventEmitter.on("allDeviceStatus", allDeviceStatus);
// 			EventEmitter.on("energy_drive_config", energy_drive_config_update);
// 			EventEmitter.on("Device_Params", device_parameter_update);
// 			EventEmitter.on("Malfunction_detected", Malfunction_detected);
// 			EventEmitter.on("Dyn_cert_sts", dynamic_cert_sts_handler);
// 			EventEmitter.on("Device_ID_Update_Function", Device_ID_Update_Function);
// 			EventEmitter.on("energy_saving_update", Energy_Saving_Update_Func);
// 			EventEmitter.on("scroll_to_index_zero", scrollIndexZero);
// 			return () => {
// 				firstEmitterInit = true;
// 				saveConsole(infoLog, js, "firstEmitterInit is changed", firstEmitterInit);
// 				EventEmitter.off("App_ID_Full_Check", App_ID_Full_Status_Check);
// 				EventEmitter.off("setConnection", setconnectionFunc);
// 				EventEmitter.isListenerActive = false;
// 				EventEmitter.off("localsetConnection", localsetConnectionFunc);
// 				EventEmitter.off("instantonoffstatus", instantonoffstatusFunc);
// 				EventEmitter.off("user_control_params_update", user_control_params_update);

// 				EventEmitter.off("Trigger", is_unread);

// 				EventEmitter.off("currentDeviceStatus", createNotify);
// 				EventEmitter.off("DevicePowerOn", Device_power_on);
// 				EventEmitter.off("TimeSyncStatus", TimeSyncStatus);
// 				// EventEmitter.off("Schedule_data_setup", Schedule_update_from_device);
// 				EventEmitter.off("offline_info_json", offline_index_sync_wait);
// 				EventEmitter.off("frameAck", frameAck);
// 				EventEmitter.off("removeDevice_redirection", remove_device_func);
// 				EventEmitter.off("alldeviceUpdate", alldeviceUpdate);
// 				EventEmitter.off("loaderCallFunc", loaderCallFunc);
// 				EventEmitter.off("deviceAuthStatusCallFunc", deviceAuthStatusCallFunc);
// 				EventEmitter.off("binVersionUpdateAfterOTAUpdate", binVersionUpdateAfterOTAUpdate);
// 				EventEmitter.off("otaState", setOtaStateFunc);
// 				EventEmitter.off("allDeviceStatus", allDeviceStatus);
// 				EventEmitter.off("energy_drive_config", energy_drive_config_update);
// 				EventEmitter.off("Device_Params", device_parameter_update);
// 				EventEmitter.off("Malfunction_detected", Malfunction_detected);
// 				EventEmitter.off("Dyn_cert_sts", dynamic_cert_sts_handler);
// 				EventEmitter.off("Device_ID_Update_Function", Device_ID_Update_Function);
// 				EventEmitter.off("energy_saving_update", Energy_Saving_Update_Func);
// 				EventEmitter.off("scroll_to_index_zero", scrollIndexZero);
// 			};
// 		} else {
// 			saveConsole(
// 				warnLog,
// 				js,
// 				"TRYING TO INITIATE ALL THE EVENTEMITTER ONCE AGAIN",
// 				"IF THIS CONSOLE FOUND INFORM DEEDS",
// 			);
// 		}
// 	}, []);

// 	/**
// 	 * @description Scrolls the FlatList to the first index (0) when triggered.
// 	 * This function attempts to scroll a FlatList to the top by calling
// 	 * the `scrollToIndex` method on the FlatList reference.
// 	 * If an error occurs during the scroll operation, it logs the error to the console.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @returns {void}
// 	 * This function does not return a value.
// 	 */

// 	const scrollIndexZero = () => {
// 		saveConsole("### Inside scrollIndexZero eventEmitter func --- ");
// 		try {
// 			flatListRef.current.scrollToIndex({ index: 0 });
// 		} catch (err) {}
// 	};

// 	/**
// 	 * @description Updates the energy drive configuration for a specific device.
// 	 * This function retrieves the current state of all devices, updates the energy
// 	 * drive parameters (such as low and high voltage thresholds), and applies the
// 	 * changes to the device specified by its serial number.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - The data object containing the new configuration parameters.
// 	 * @param {number} data.low_volt_thrs - The new low voltage threshold.
// 	 * @param {number} data.high_volt_thrsh - The new high voltage threshold.
// 	 * @param {boolean} data.enable_low_volt - Flag to enable or disable low voltage settings.
// 	 * @param {boolean} data.enable_high_volt - Flag to enable or disable high voltage settings.
// 	 * @param {string} data.serial_no - The serial number of the device to update.
// 	 * @returns {Promise<void>} A promise that resolves when the device state has been updated.
// 	 */

// 	const energy_drive_config_update = async (data) => {
// 		energy_drive_config_update1(data, getLatestState, deviceStateUpdate);
// 	};

// 	/**
// 	 * @description Updates the Over-the-Air (OTA) state of a specific device based on its index.
// 	 * This function retrieves the current state of all devices, updates the OTA status for
// 	 * the specified device, and applies the changes.
// 	 * @param {number} index - The index of the device in the list of devices.
// 	 * @param {string} update_Status - The new update status to apply to the device.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @returns {Promise<void>} A promise that resolves when the device state has been updated.
// 	 */

// 	const setOtaStateFunc = async (index, update_Status) => {
// 		let associative_devices =
// 			PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
// 		setOtaStateFunc1(index, update_Status, deviceStateUpdate, associative_devices);
// 	};

// 	/**
// 	 * @description Handles the dynamic certificate status response from the server.
// 	 * This function updates device states based on the certificate status, manages the
// 	 * retrieval of certificate files, and logs appropriate messages for different response statuses.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - The response data from the server regarding certificate status.
// 	 * @param {string} data.serial_no - The serial number of the device associated with the certificate.
// 	 * @param {boolean} data.is_set_res - Indicates whether the certificate setting response is set.
// 	 * @param {number} data.resp_sts - The response status from the server (e.g., request success, failure, or denial).
// 	 * @param {number} data.srv_certi_sts - The server certificate status (e.g., valid, invalid, or unverified).
// 	 * @param {string} data.cert_type - The type of certificate requested.
// 	 * @param {string} data.app_id - The application ID associated with the device.
// 	 * @returns {Promise<void>} A promise that resolves when the certificate status handling is complete.
// 	 */

// 	const dynamic_cert_sts_handler = async (data) => {
// 		dynamic_cert_sts_handler1(data, getLatestState, userDetails);
// 	};

// 	/**
// 	 * @description Updates the status of all devices based on the provided update data.
// 	 * Specifically handles cases where a router failure is detected and updates device
// 	 * details accordingly, clearing router-related information.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} updateData - The data used to update device statuses.
// 	 * @param {string} updateData.serial_no - The serial number of the device to be updated.
// 	 * @param {string} updateData.task - The task type indicating the update action (e.g., "routerfailupdate").
// 	 * @returns {Promise<void>} A promise that resolves when the device status update is complete.
// 	 */

// 	const allDeviceStatus = async (updateData) => {
// 		allDeviceStatus1(updateData, getLatestState, updateAllDeviceStatus, setAllDevices);
// 	};

// 	/**
// 	 * @description Updates the device's firmware version and build number after an OTA (Over-The-Air) update.
// 	 * This function checks if the new build number is higher than the current one and updates the device status
// 	 * accordingly. It also handles alerts for successful updates and logs information.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {string} cur_firm_vrs - The current firmware version after the OTA update.
// 	 * @param {string} build_number - The new build number to be set.
// 	 * @param {number} index - The index of the device in the All_Devices array.
// 	 * @param {Array<Object>} All_Devices - The array of all device objects containing their current states.
// 	 * @param {Object} userDetails - The details of the user interacting with the device.
// 	 * @param {string} srv_typ - The service type associated with the device.
// 	 * @param {string} srv_vrs - The service version associated with the device.
// 	 * @param {string} cert_vrs - The certificate version associated with the device.
// 	 * @returns {Promise<void>} A promise that resolves when the device status has been updated successfully.
// 	 */

// 	const binVersionUpdateAfterOTAUpdate = async (
// 		cur_firm_vrs,
// 		build_number,
// 		index,
// 		All_devices,
// 		userDetails,
// 		srv_typ,
// 		srv_vrs,
// 		cert_vrs,
// 	) => {
// 		binVersionUpdateAfterOTAUpdate1(
// 			cur_firm_vrs,
// 			build_number,
// 			index,
// 			getLatestState,
// 			userDetails,
// 			srv_typ,
// 			srv_vrs,
// 			cert_vrs,
// 			deviceStateUpdate,
// 		);
// 	};

// 	/**
// 	 * @description Handles the device removal process by checking the device's connection
// 	 * and application status before sending a removal message. If the conditions aren't met,
// 	 * 0 -> direct remove
// 	 * 1 -> respose from device
// 	 * 2 -> timeout
// 	 * 3 -> authentication fail
// 	 * it checks for multiple removal requests and processes accordingly.
// 	 * @copyright Last modified 22/10/2024 prasanthi
// 	 * @param {Object} data - The data object containing device information and redirection status.
// 	 * @param {Object} data1 - Additional data related to the device removal process.
// 	 * @returns {Promise<void>} A promise that resolves when the removal process is initiated or completed.
// 	 */

// 	const remove_device_func = useCallback(async (data, data1) => {
// 		remove_device_func_panel(data, data1, user_id, removeDevice);
// 	}, []);

// 	/**
// 	 *
// 	 * @param {*} param
// 	 * @returns void
// 	 */

// 	const Energy_Saving_Update_Func = async (data) => {
// 		Energy_Saving_Update_Func1(data, getLatestState, deviceStateUpdate);
// 	};

// 	const onViewRef = React.useRef(({ viewableItems }) => {
// 		// saveConsole("file: home.js:1691 , onViewRef , viewableItems:", viewableItems);
// 		try {
// 			setSelectedDevice(viewableItems[0]["index"]);
// 			setSelectedDeviceinPojo(viewableItems[0]["index"]);
// 		} catch (e) {}
// 	});

// 	const testcaseNum = (setTestCase, setViewTcAlert, tcnum) => {
// 		testcaseNum1(setTestCase, setViewTcAlert, tcnum);
// 	};

// 	const [showPopup, setShowPopup] = useState(false);

// 	useEffect(() => {
// 		appEventEmitter.on("fore_logout_out", foreLogoutOut);
// 		return () => {
// 			appEventEmitter.off("fore_logout_out", foreLogoutOut);
// 		};
// 	}, []);

// 	const logoutconfirm = async () => {
// 		DialogService.hide();
// 		signOut();
// 		reducerDispatch(removeUserToken());
// 		removeAsyncStorage(["SCREEN_SHARED"]);
// 		reducerDispatch(clearShareScreen());
// 	};

// 	const foreLogoutOut = () => {
// 		DialogService.hide();
// 		setTimeout(() => {
// 			DialogService.show({
// 				model: 3,
// 				title: LocalStrings.Logout,
// 				desc: LocalStrings.LogoutDescription,
// 				but2Text: Globalstrings.ok,
// 				but2Func: () => logoutconfirm(),
// 			});
// 		}, 100);
// 	};

// 	return (
// 		<>
// 			{/* {closeApp &&
// 				DialogService.show({
// 					model: 3,
// 					title: LocalStrings.exitSmaZer,
// 					desc: LocalStrings.exitSmaZerDescription,
// 					but1Text: Globalstrings.cancel,
// 					but2Text: Globalstrings.exit,
// 					but1Func: () => setCloseApp(false),
// 					but2Func: () => {
// 						BackHandler.exitApp();
// 					},
// 				})} */}

// 			{showPopup && <BottomPopup onClose={() => setShowPopup(false)} Component={PairingPopup} />}

// 			{visible &&
// 				DialogService.show({
// 					model: 3,
// 					title: Globalstrings.logout,
// 					desc: Globalstrings.doYouWantToLogout,
// 					but1Text: Globalstrings.cancel,
// 					but2Text: Globalstrings.logout,
// 					but1Func: () => {
// 						setVisible(false);
// 					},
// 					but2Func: () => logout(),
// 				})}

// 			{remove_device &&
// 				DialogService.show({
// 					model: 3,
// 					title: Globalstrings.removeDevice,
// 					desc: (
// 						<Text
// 							style={{
// 								fontSize: 16,
// 								color: descriptionColor,
// 								fontFamily: "ApercuPro-Regular",
// 							}}
// 						>
// 							{Globalstrings.doYouWantToRemoveThe}{" "}
// 							<Text style={{ fontWeight: "bold" }}>
// 								{associative_devices[selectedDevice]
// 									? associative_devices[selectedDevice]?.name
// 									: "Geyser"}{" "}
// 							</Text>
// 							{Globalstrings.from} {UserName ? UserName : "Your Account"}
// 							{`login${Globalstrings.questionMark}`}
// 						</Text>
// 					),
// 					but1Text: Globalstrings.cancel,
// 					but2Text: Globalstrings.yes,
// 					but1Func: () => {
// 						setRemoveDevice(false);
// 					},
// 					but2Func: () => {
// 						remove_device_func({
// 							device_redirected: false,
// 							serial_no: associative_devices[selectedDevice]?.serial_no,
// 							alertType: 0,
// 						}),
// 							setRemoveDevice(false);
// 					},
// 				})}

// 			{showing &&
// 				DialogService.show({
// 					model: 3,
// 					title: "Recommendation",
// 					desc: (
// 						<Text style={{ fontSize: 16, color: descriptionColor }}>
// 							Reduce heating duration to {r_time}mins which help you to save elctricity{" "}
// 						</Text>
// 					),
// 					but1Text: "Ignore",
// 					but2Text: "SET",
// 					but1Func: () => recomm_cancel(),
// 					but2Func: () => recomm_apply(),
// 				})}

// 			<SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
// 				{loader ? (
// 					<SkeletonLoader type={"home"} />
// 				) : (
// 					<>
// 						{networkError && <NetworkErrorScreen Reload={() => handleReload()} />}
// 						<HeaderComponent />
// 						<ScrollView
// 							contentContainerStyle={{
// 								paddingBottom: hpFromPx(20),
// 								paddingHorizontal: hpFromPx(isTablet ? 20 : 20),
// 							}}
// 							showsVerticalScrollIndicator={false}
// 						>
// 							<TopCardsSection userShared={usersShared} navigation={navigation} />
// 							<View
// 								style={{
// 									flexDirection: "column",
// 									justifyContent: "flex-start",
// 								}}
// 							>
// 								{(() => {
// 									const hasDevices =
// 										(!isSharedScreen && hierarchy.length !== 0) ||
// 										(isSharedScreen && sharedList.length !== 0);
// 									const showCommonComponents = (userSharedTome.length > 0 && shownScene) || hasDevices;

// 									return (
// 										<>
// 											{showCommonComponents && (
// 												<>
// 													<SmartScene_Component navigation={navigation} />
// 													<EnableScreenSharing usersShared={userSharedTome} />
// 												</>
// 											)}

// 											{hasDevices ? (
// 												<WithDeviceComponent />
// 											) : (
// 												<NoDeviceComponent setShowPopup={setShowPopup} />
// 											)}
// 										</>
// 									);
// 								})()}
// 							</View>
// 						</ScrollView>
// 						<TouchableOpacity
// 							onPress={() => {
// 								navigation.navigate("AddNewDevice");
// 							}}
// 							style={{ position: "absolute", bottom: 20, right: 20 }}
// 						>
// 							<AddIconRoundSVG />
// 						</TouchableOpacity>
// 					</>
// 				)}
// 			</SafeAreaView>
// 		</>
// 	);
// };

// export default Home;
