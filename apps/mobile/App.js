import React, { useLayoutEffect } from "react";
import { useState, useEffect } from "react";
import {
 Appearance,
 Image,
 Platform,
 ScrollView,
 Text,
 TextInput,
 useColorScheme,
 View,
} from "react-native";
import { DefaultTheme } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
// import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, StatusBar } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { enableScreens } from "react-native-screens";
import LocalStrings from "./config/localization";
import PushNotification from "react-native-push-notification";
import Globalstrings from "./Application_Configuration_Modules/Localisation/Localisation";
// import ConnectionHandler from "./communication/Main/CreateConnection";
import {
 apiService,
 setProfileInfo,
 setSettingsData,
 setUserId,
 socketioIntialize_Func,
 saveConsole,
 store,
 getAllDeviceList,
 getDynamicCertInProgress,
 getLocation_Id,
 setAddDevicePayload,
 setAllDevicesList,
 setDynamicCertInProgress,
 setGeyserSocketTemp,
 setoffline_buffer_api,
 setUser,
 setUserDetails,
 APP_CONFIG,
 removeConnection,
 resetDeviceLoader,
 setAppTheme,
 setIsOnboarding,
 setIsTablet,
 setShareScreen,
 setUserToken,
 storage,
 elementProps,
} from "@packages/shared";
import ConnectionHandler from "./Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication";
import DeviceInfo from "react-native-device-info";
import {
 api_buffer_storage,
 NewbufferForDuplicateRemoving,
} from "./Application_Configuration_Modules/commonFunctions/offlineBuffer";
import { AuthContext } from "./Store/context";
import { loginReducer } from "./Store/reducer";
import { useNetInfo } from "@react-native-community/netinfo";
import { toastShow } from "./Application_Configuration_Modules/screenComponents/All_toast";
import { AppContainer } from "./AppContainer";
import { getFCMToken, NotificationHandler } from "./components/FcmToken";
import {
 internetState,
 networkListner,
} from "./Application_Configuration_Modules/Pairing_Communication_Module/helper/NetworkListner";
import { fetchMtu } from "./Application_Configuration_Modules/Pairing_Communication_Module/config/bleConfiguration";
import {
 Default_Duration_OFF,
 Default_Duration_ON,
 Default_HighTemperature,
 Default_Infinity_Toggle,
 Default_LowTemperature,
 Energy_Saving_Config,
 // SINGLE_SOCKET,
 USERID,
 USERTOKEN,
} from "./constants";
import {
 login_Handler,
 modifyAssociative_devices,
 ModifyUserDetailsFunc,
} from "./Store/appStateHandler";
import {
 getAsyncStorage,
 removeAsyncStorage,
 safeStringify,
 setAsyncStorage,
} from "./Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import EventEmitter from "react-native-eventemitter";
import { serialNumberUnauthorisedByServer } from "./Application_Configuration_Modules/commonFunctions/CallBack";
import {
 CONSOLE_MODE,
 LOG_TYPE,
} from "./Application_Configuration_Modules/commonConfiguration/commonConstants";
import { TextEncoder, TextDecoder } from "text-encoding";
import { darkTheme, lightTheme } from "./config/theme";
import SplashScreen from "react-native-splash-screen";
import UpdateScreen from "./components/update_screen";
import { useDispatch, useSelector } from "react-redux";
import { checkForUpdates } from "./helper/app_update_helper";
import { requestNotifications } from "react-native-permissions";
import { MenuProvider } from "react-native-popup-menu";
import { hpFromPx, wpFromPx } from "./config/responsiveConvert";
import SocketEventEmitter from "./InstantSocket/eventEmitterStore";
import { navigationRef, tryPendingNavigation } from "./components/navigationService";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { RootSiblingParent } from "react-native-root-siblings";
import DialogService from "./Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
// import { createAppSocket } from "./Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/socketIo/socketio";
import { useTheme } from "@innomate/theme";
import { socketIntialize_Func } from "./InstantSocket/InstantSocketIntialize";
import { getConnectionStatus, subscribeToNetworkChanges } from "./helper/NetworkStatus";
import RoomImagePicker from "./components/RoomImagePicker";
// import * as Sentry from "@sentry/react-native";

// Sentry.init({
// 	dsn: "https://f5a723c9ebefa34a26bfd96a80340642@o4510358148153344.ingest.de.sentry.io/4510358151364688",
// 	// Adds more context data to events (IP address, cookies, user, etc.)
// 	// For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
// 	// sendDefaultPii: true,
// 	// Set tracesSampleRate to 1.0 to capture 100% of transactions for tracing.
// 	// We recommend adjusting this value in production.
// 	// profilesSampleRate is relative to tracesSampleRate.
// 	// Here, we'll capture profiles for 100% of transactions.
// 	profilesSampleRate: 1.0,
// 	tracesSampleRate: 1.0, // 100% of transactions for now (tune later) profilesSampleRate: 1.0, // 100% of those transactions get CPU profiles :contentReference[oaicite:1]{index=1}
// 	debug: true,
// 	// enableNative: true,
// 	// environment: "production",

// 	// Optional but recommended for auto tracing: integrations: [ Sentry.reactNativeTracingIntegration({ enableUserInteractionTracing: true, enableAppStartTracking: true, }),
// });

// Sentry.captureMessage("Sentry test message from React Native");
// throw new Error("Test crash for Sentry");

// if (!APP_CONFIG.CONSOLE) {
//  console.log = () => {};
//  console.info = () => {};
//  console.warn = () => {};
//  console.error = () => {};
//  console.debug = () => {};
// }
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

var infoLog = "[info] ";
var errorLog = "[err ] ";
var warningLog = "[warn] ";
var fileName = "app.js";
enableScreens();
export const Stack = createStackNavigator();

const App = () => {
 useColorScheme("dark");
 const netInfo = useNetInfo();
 const colorScheme = Appearance.getColorScheme();

 const initialLoginState = {
  isLoading: true,
  userDetails: null,
  guestDetails: null,
  userToken: null,
  deviceOnOffStatus: true,
  deviceConnnectedStatus: false,
  associative_devices: [],
  language: null,
  guestAssociativeDevices: [],
 };
 const { theme, mode, setMode } = useTheme();

 const [loginState, dispatch] = React.useReducer(loginReducer, initialLoginState);
 const [splash, setSplash] = useState(true);
 const [networkStatus, setNetworkStatus] = useState(null);
 const showUpdateScreen = useSelector((state) => state.ui_state?.showUpdateScreen);
 //  console.log("Internet status check ===>", networkStatus);
 const user_token = useSelector((state) => state.user_state.user_token);
 const onboarding = useSelector((state) => state.ui_state.onboarding);
 const app_theme = useSelector((state) => state.ui_state.app_theme);

 const reducerDispatch = useDispatch();
 const MyTheme = {
  ...DefaultTheme,
  colors: {
   ...DefaultTheme.colors,
   background: "black",
  },
 };

 useLayoutEffect(() => {
  // if (SINGLE_SOCKET) {
  // 	createAppSocket(false);
  // }
  initialFetch();
 }, []);

 const initialFetch = async () => {
  const isFirstTime = await storage.getItem("onboarding");
  const deviceInfo = DeviceInfo.isTablet();
  reducerDispatch(setIsTablet(deviceInfo));
  let getSharedData = (await storage.getItem("SCREEN_SHARED")) || {};
  let token = await storage.getItem(USERTOKEN);
  let user_id = await storage.getItem(USERID);
  // let status = await getAsyncStorage(ON_BOARDING);
  reducerDispatch(setShareScreen(getSharedData));
  reducerDispatch(setUserToken(token));
  reducerDispatch(setUserId(user_id));
  reducerDispatch(setIsOnboarding(isFirstTime));

  storage.setItem("app", "innomate");
  storage.getItem("app").then((value) => {
   // console.warn("storage value", value);
  });
 };
 //

 const createchannels = () => {
  PushNotification.createChannel({
   channelId: "smartgeyser01",
   channelName: "smartgeyser",
  });
 };

 const context = React.useMemo(() => ({
  signOut: async (associative_devices) => {
   // demolishConnection(associative_devices);
   await ConnectionHandler.demolishConnection();
   try {
    if (loginState.userToken != "") {
     removeAsyncStorage([
      "userToken",
      "userDetails",
      "userinfo",
      "offlinebuffer_api",
      "OTA_Resume_status",
      "LatestBuildNumber",
      "Notifications",
      "maintenance_event",
      "GeyzerSocketData",
      "GeyzerWaterData",
      "ScheduleConfig",
      "Scheduler_last_synced",
     ]);
     reducerDispatch(resetDeviceLoader());
     setoffline_buffer_api(null);
     await setGeyserSocketTemp(null);
    } else {
     removeAsyncStorage(["userToken"]);
    }
   } catch (e) {
    saveConsole("signOut cache ==>", e);
   }
   await storage.removeItem("appTheme");
   dispatch({ type: "LOGOUT" });
  },
  setOnOFFStatus: async (status) => {
   dispatch({ type: "SETONOFF", setOnOFF: status });
  },
  setDeviceStatus: async (status) => {
   dispatch({ type: "DEVICESTATUS", deviceStatus: status });
  },
  setDevice: async (data) => {
   saveConsole("setDevice data ==> ", data);
   var details = getAllDeviceList();
   var test = await details?.findIndex(
    (asso_device) => asso_device?.serial_no == data?.serial_no,
   );
   await ConnectionHandler.demolishConnection();
   var _id = data.id;
   if (test == -1 || !test) {
    var info = {
     serial_no: data.serial_no,
     name: data.name,
     is_admin: data.is_admin,
     router_ssid: data.router_ssid,
     router_mac: data?.router_mac,
     heating_dur_usg_limit: Default_Duration_ON,
     inverse_schedule_dur: Default_Duration_OFF,
     infinityOn_Toggle: Default_Infinity_Toggle,
     brand_name: data?.brand_name, //- Either empty string or a string trim space
     model_name: data?.model_name,
     capacity: data?.capacity,
     room_size: "",
     // malfun_notify_recovery: false,
     auto_onoff_enable: false,
     sch_ovr_auto_onoff: false,
     dev_led_quiet_mode: false,
     high_temp_thrs: Default_HighTemperature,
     low_temp_thrs: Default_LowTemperature,
     latitude: data?.latitude,
     longitude: data?.longitude,
     cur_firm_vrs: data.cur_firm_vrs,
     hw_vrs: data?.hw_vrs,
     product_type: data?.product_type,
     svr_ota: data.svr_ota,
     max_alaram_supported: data?.max_alaram_supported ? data?.max_alaram_supported : 0,
     device_OTA_State: data.device_OTA_State,
     update_Status: data.update_Status,
     // Wifi_mac: data.Wifi_mac,
     BLE_mac: data.BLE_mac + "",
     app_id: 0,
     token_key: 0,
     build_number: data?.build_number,
     IP_add: data.IP_add,
     energy_config_mode: Energy_Saving_Config.E_Default.energy_config_mode,
     low_volt_thrs: 160,
     high_volt_thrsh: 275,
     enable_low_volt: false, //0- disable 1-enable
     enable_high_volt: false, //0- disable 1-enable
    };
    // saveConsole(infoLog, "details.asso", details);
    var a = details || [];
    var associative_devices = a?.concat(info);
    associative_devices.forEach((element) => {
     element.is_appid_exist = true;
     element.loading = false;
     element.auth_status = 2;
    });

    if (loginState.userToken != "") {
     // let location_id = getLocation_Id(); // optional
     saveConsole("INFOLOG", "app.js", !internetState, !netInfo.isConnected);
     var addDeviceApiData = {
      is_admin: data?.is_admin, //-Either true or false not empty
      serial_no: data?.serial_no, // - Mandatory
      cur_firm_vrs: data?.cur_firm_vrs, //data?.cur_firm_vrs , //- Mandatory
      hw_vrs: data?.hw_vrs, // - Mandatory
      svr_ota: data.svr_ota, //- Mandatory
      // Wifi_mac: data?.Wifi_mac, //- Mandatory
      BLE_mac: data?.BLE_mac + "", //- Mandatory
      latitude: data?.latitude, //- Eiher a number or null
      longitude: data?.longitude, //- Eiher a number or null
      router_ssid: data.router_ssid,
      router_mac: data.router_mac + "", //- Mandatory
      product_id: data?.product_type, //- Mandatory
      // location_id: location_id, // Optional

      build_number: data?.build_number,
     };
     saveConsole(
      "App.js addDevice API call data ==> 0000000000000000000000000",
      addDeviceApiData,
      data,
     );
     let NewbufferForDuplicateRemove = await NewbufferForDuplicateRemoving(data.serial_no);
     saveConsole(
      "CheckNewbufferForDuplicateRemovingAfter=================>",
      NewbufferForDuplicateRemove,
     );
     const payload = {
      method: "post",
      url: "v3/devices/add-device",
      data: addDeviceApiData,
     };
     setAddDevicePayload(payload);

     try {
      setAllDevicesList(associative_devices, "app1");
      let index = await associative_devices?.findIndex(
       (asso_device) => asso_device.serial_no == data.serial_no,
      );
      ConnectionHandler.establishCommunication([associative_devices[index]]);
     } catch (e) {
      saveConsole("add device setDevice function failed,", e);
     }
     dispatch({
      type: "ADDDEVICE",
      token: _id,
      associative_devices: associative_devices,
     });
    }
   } else {
    saveConsole(warningLog, fileName, "trying to pair already paired device");
    toastShow(Globalstrings.ThisDeviceIsAlreadyPairedWithYourMobile);
    // await ConnectionHandler.establishCommunication(details);
   }
  },
  changeBearerToken: async (user_id) => {
   dispatch({
    type: "BEARER_TOKEN",
    token: user_id,
   });
  },

  signIn: async (userDetailsResp, user_id) => {
   const { user_Details, associative_devices } = await login_Handler(userDetailsResp, user_id);
   saveConsole(
    "Sign details after modification, user_Details, associative_devices",
    user_Details,
    associative_devices,
   );
   setUser(userDetailsResp.user_id);
   setUserDetails(user_Details);
   dispatch({
    type: "LOGIN",
    details: user_Details,
    token: user_id,
    associative_devices: associative_devices,
   });
  },

  removeDevice: async (data, alldevice, module_number = "", removeDeviceAPI = true) => {
   try {
    saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], module_number, `	 ${safeStringify(data)}`);
    var associative_devices = getAllDeviceList();
    saveConsole(
     LOG_TYPE[0],
     CONSOLE_MODE[6],
     module_number,
     `Data: ASSOCIATIVE DEVICES CONTEXT ${safeStringify(associative_devices)}`,
    );
    var index = associative_devices?.findIndex(
     (asso_device) => asso_device.serial_no == data.serial_no,
    );
    let inProgressStatus = getDynamicCertInProgress();
    saveConsole(
     LOG_TYPE[0],
     CONSOLE_MODE[6],
     module_number,
     `Data: ASSOCIATIVE DEVICES CONTEXT ${safeStringify(
      associative_devices,
     )} INDEX ${index} getDynamicCertInProgress ${inProgressStatus} `,
    );
    delete inProgressStatus[data.serial_no];
    setDynamicCertInProgress(inProgressStatus);
    if (index != -1) {
     associative_devices.splice(index, 1);
    }
    await ConnectionHandler.removeConnection(data.serial_no);
    // console.log("RemoveDevice=====>",data,alldevice);

    store.dispatch(removeConnection(data.serial_no));
    store.dispatch(setSettingsData({}));

    try {
     setAllDevicesList([...associative_devices], "app2");
     const associative_devices_update = ["associativeDevices", associative_devices];

     //  await AsyncStorage.setItem("userToken", data.user_id);
     // await setAsyncStorage(
     // 	[associative_devices_update[0]],
     // 	[associative_devices_update[1]],
     // 	"removeDevice app.js",
     // 	module_number
     // );
     await removeAsyncStorage(["OTA_Resume_status"]);
    } catch (e) {
     saveConsole(
      LOG_TYPE[2],
      CONSOLE_MODE[6],
      module_number,
      `Data: REMOVE DEVICE LOCAL STORAGE ERROR ${safeStringify(e)}`,
     );
    }

    index = alldevice?.findIndex((asso_devices) => asso_devices.serial_no == data.serial_no);
    if (index != -1) {
     alldevice.splice(index, 1);
    }
    saveConsole(
     LOG_TYPE[2],
     CONSOLE_MODE[6],
     module_number,
     `Data: REMOVE DEVICE CONTEXT ALLDEVICE ${safeStringify(alldevice)} INDEX ${index}`,
    );
    dispatch({
     type: "DELETEDEVICE",
     token: data.user_id,
     associative_devices: alldevice,
    });

    let dialogShown = false;

    const handleDeleteDevice = async () => {
     try {
      const payload = {
       method: "post",
       url: `v3/devices/remove-device`,
       data: data,
      };
      const response = await apiService(payload);
      // const response = await deleteDevice(data, module_number);

      if (response) {
       if (response?.status === "success") {
        DialogService.hide();
       } else if (response.status_code === 1001) {
        serialNumberUnauthorisedByServer(data?.serial_no);
        saveConsole(
         infoLog,
         fileName,
         "serialNumberUnauthorisedByServer called by API ",
         data?.serial_no,
        );
       }
      } else {
       api_buffer_storage({ data: data, id: 5 });
      }
      EventEmitter.emit("setting_loader", false);
      EventEmitter.emit("removedevice_Listener", data?.serial_no);
      toastShow("Your device removed Successfully!");

      dialogShown = false;
     } catch (error) {
      handleDeleteError(error);
     }
    };

    const handleDeleteError = (error) => {
     if (dialogShown) return;

     if (error.code === "ERR_NETWORK" || error.code === "ERR_CANCELED" || !error.response) {
      dialogShown = true;

      DialogService.show({
       model: 3,
       title: "Network Issue",
       desc:
        "Your internet connection is not stable. Please change your network and try again.",
       but2Text: Globalstrings.ok,
       but2Func: () => {
        DialogService.hide();
        dialogShown = false;
        handleDeleteDevice();
       },
      });
     } else {
      toastShow(Globalstrings.SomethingWentWrongPleaseTryAgainLater);
      EventEmitter.emit("setting_loader", false);
     }
    };

    if (removeDeviceAPI) {
     if (loginState.userToken != "") {
      data = {
       ...data,
       location_id: getLocation_Id(),
      };
      await handleDeleteDevice();
     }
    }
   } catch (e) {
    saveConsole(
     LOG_TYPE[2],
     CONSOLE_MODE[6],
     module_number,
     `Data: REMOVE DEVICE CONTEXT ERROR ${safeStringify(e)} ${e}`,
    );
   }
  },

  deviceStateUpdate: async (assoDev, data, serial_no, module_number = "") => {
   saveConsole(
    LOG_TYPE[0],
    CONSOLE_MODE[1],
    module_number,
    `Data: received in deviceStateUpdate Associative devices ${JSON.stringify(assoDev)} ` +
     `data: ${JSON.stringify(data)} ` +
     `serial_no: ${serial_no} `,
   );
   //  saveConsole("entering into device deviceStateUpdate", assoDev, data, serial_no);
   if (data && serial_no != undefined && assoDev?.length) {
    let associative_devices = await modifyAssociative_devices(
     assoDev,
     data,
     serial_no,
     module_number,
    );

    try {
     setAllDevicesList(associative_devices, "app3");
    } catch (e) {
     saveConsole(
      LOG_TYPE[2],
      CONSOLE_MODE[6],
      module_number,
      `Data: deviceStateUpdate failed ${JSON.stringify(e)} `,
     );
     //  saveConsole("deviceStateUpdate function data update failed", e);
    }
    dispatch({
     type: "DEVICESTATEUPDATE",
     associative_devices: associative_devices,
    });
   } else {
    saveConsole(
     LOG_TYPE[1],
     CONSOLE_MODE[6],
     module_number,
     `Data: deviceStateUpdate failed due to undefined params ${JSON.stringify(assoDev)} ` +
      `${JSON.stringify(data)}` +
      `${JSON.stringify(serial_no)}`,
    );
    // saveConsole(
    //  errorLog,
    //  fileName,
    //  "deviceStateUpdate is not update due to undefined params",
    //  data + serial_no + assoDev
    // );
   }
  },

  updateAllDeviceStatus: async (data) => {
   saveConsole("data in updateAllDeviceStatus", data);
   dispatch({ type: "ALLDEVICESTATE", associative_devices: data });
  },

  languageUpdate: async (data, module_number) => {
   saveConsole(
    LOG_TYPE[0],
    CONSOLE_MODE[6],
    module_number,
    `Data: languageUpdate ${JSON.stringify(data)} `,
   );
   Globalstrings.setLanguage(data);
   Globalstrings.setLanguage(data);
   dispatch({ type: "LANGUAGE", language: data });
  },

  userDetailUpdate: async (userDetails, source, module_number) => {
   saveConsole(
    LOG_TYPE[0],
    CONSOLE_MODE[1],
    module_number,
    `Data: received in userDetailUpdate ${JSON.stringify(userDetails)} ` +
     `source ${JSON.stringify(source)} `,
   );
   //  saveConsole("USERDETAILS update data ==> ", userDetails, source);
   let updated_data = await ModifyUserDetailsFunc(userDetails, source, module_number);
   saveConsole(
    LOG_TYPE[0],
    CONSOLE_MODE[6],
    module_number,
    `Data: ModifyUserDetailsFunc ${JSON.stringify(updated_data)} `,
   );
   //  saveConsole("userDetailUpdate ==================>", updated_data);
   setUserDetails(updated_data);
   await setAsyncStorage(
    ["userDetails"],
    [updated_data],
    "userDetailUpdate App.js",
    module_number,
   );
   dispatch({ type: "USERDETAILS", details: updated_data });
  },

  /**
//   Smart panel Associative device update
//    */
  // 		Context_Socket_Establiment: async (associative_devices = [], All_Devices = []) => {
  // 			try {
  // 				setAllDevicesList([...All_Devices]);
  // 				locationPermission();
  // 				ConnectionHandler.establishCommunication(associative_devices);
  // 			} catch (e) {
  // 				saveConsole("app.js error in useeffect line no 567 ==> ", e);
  // 			}
  // 			dispatch({
  // 				type: "ALLDEVICESTATE",
  // 				associative_devices: All_Devices,
  // 			});
  // 		},
  // 	}));

  //Smart panel Associative device update

  Context_Socket_Establiment: async (associative_devices = []) => {
   try {
    ConnectionHandler.demolishConnection();
    // setAllDevicesList([...associative_devices]);
    locationPermission();
    ConnectionHandler.establishCommunication(associative_devices, false);
   } catch (e) {
    saveConsole("app.js error in useeffect line no 567 ==> ", e);
   }
   dispatch({
    type: "ALLDEVICESTATE",
    associative_devices: associative_devices,
   });
  },
 }));

 const locationPermission = async () => {
  const { status: requestStatus } = await requestNotifications(["alert", "sound", "badge"]);

  // if (locationStatus === RESULTS.DENIED || locationStatus === RESULTS.BLOCKED) {
  //   permissionAlertDynamic(1);
  // }
 };

 var stopReload = 1;
 const themeSetLocalStorage = async (value) => {
  await storage.setItem("appTheme", value);
 };
 const getSystemScheme = () => (Appearance.getColorScheme() === "dark" ? "dark" : "light");
 const normalizeThemePreference = (value) => {
  if (value === "light" || value === "dark" || value === "auto") return value;
  return "auto";
 };
 const appThemeSetFunc = async (storedTheme, token) => {
  const preference = normalizeThemePreference(storedTheme);
  const systemScheme = getSystemScheme();
  const profileThemeValue = preference === "auto" ? "3" : preference === "light" ? "1" : "2";

  if (preference === "auto") {
   console.error("Applying system theme:", systemScheme);
   reducerDispatch(setAppTheme(systemScheme === "light" ? lightTheme : darkTheme));
   if (token) {
    console.error("Setting profile info for auto theme");
    reducerDispatch(setProfileInfo({ app_theme: profileThemeValue }));
   }
   setMode("system");
   await themeSetLocalStorage("auto");
   return;
  }

  reducerDispatch(setAppTheme(preference === "light" ? lightTheme : darkTheme));
  if (token) {
   reducerDispatch(setProfileInfo({ app_theme: profileThemeValue }));
  }
  setMode(preference);
  await themeSetLocalStorage(preference);
 };

 useEffect(() => {
  if (Text.defaultProps == null) {
   Text.defaultProps = {};
  }
  Text.defaultProps.allowFontScaling = false;

  if (TextInput.defaultProps == null) {
   TextInput.defaultProps = {};
  }
  TextInput.defaultProps.allowFontScaling = false;
  const unsubscribe = navigationRef.addListener("state", () => {
   tryPendingNavigation();
  });
  return () => unsubscribe();
 }, []);

 // Custom native network status — replaces unreliable netinfo library
 useEffect(() => {
  // Subscribe first so the native callback registers (and FLAG_INCLUDE_LOCATION_INFO
  // fires onCapabilitiesChanged with un-redacted WifiInfo) before the one-shot query runs.
  const unsubscribe = subscribeToNetworkChanges((status) => {
   console.log(
    "=== [NetworkStatus] Changed ===\n" +
     "  isWifiConnected       : " +
     status.isWifiConnected +
     "\n" +
     "  isInternetConnected   : " +
     status.isInternetConnected +
     "\n" +
     "  isWifiWithInternet    : " +
     status.isWifiWithInternet +
     "\n" +
     "  connectionType        : " +
     status.connectionType +
     "\n" +
     "  wifiSSID              : " +
     (status.wifiSSID ?? "null") +
     "\n" +
     "  locationPermission    : " +
     status.locationPermission +
     "\n" +
     "  locationServiceEnabled: " +
     status.locationServiceEnabled,
   );
   setNetworkStatus(status);
  });

  setTimeout(() => {
   getConnectionStatus()
    .then((status) => {
     console.log(
      "=== [NetworkStatus] Initial ===\n" +
       "  isWifiConnected       : " +
       status.isWifiConnected +
       "\n" +
       "  isInternetConnected   : " +
       status.isInternetConnected +
       "\n" +
       "  isWifiWithInternet    : " +
       status.isWifiWithInternet +
       "\n" +
       "  connectionType        : " +
       status.connectionType +
       "\n" +
       "  wifiSSID              : " +
       (status.wifiSSID ?? "null") +
       "\n" +
       "  locationPermission    : " +
       status.locationPermission +
       "\n" +
       "  locationServiceEnabled: " +
       status.locationServiceEnabled,
     );
     setNetworkStatus(status);
    })
    .catch((err) => console.log("[NetworkStatus] Error:", err));
  }, 500);

  return unsubscribe;
 }, []);

 useEffect(() => {
  NotificationHandler();
  socketIntialize_Func();
  // common socket initial module need to work
  socketioIntialize_Func();
  // Listen for multi-session termination event to force logout
  const handleMultiSessionTermination = async (data) => {
   console.log("Multi-session termination received:", data);
   try {
    await ConnectionHandler.demolishConnection();
    await removeAsyncStorage([
     "userToken",
     "userDetails",
     "userinfo",
     "offlinebuffer_api",
     "OTA_Resume_status",
     "LatestBuildNumber",
     "Notifications",
     "maintenance_event",
     "GeyzerSocketData",
     "GeyzerWaterData",
     "ScheduleConfig",
     "Scheduler_last_synced",
    ]);
    await AsyncStorage.removeItem("appTheme");
   } catch (e) {
    console.log("Multi-session termination cleanup error:", e);
   }
   dispatch({ type: "LOGOUT" });
   Alert.alert(
    "Session Terminated",
    data?.message ||
     "Your session has been terminated because you logged in from another device.",
   );
  };

  SocketEventEmitter.on("multi_session_termination", handleMultiSessionTermination);

  const subscription = Appearance.addChangeListener(async ({ colorScheme }) => {
   const token = await storage.getItem("userToken");
   const currentTheme = await storage.getItem("appTheme");
   console.log("Appearance changed, new color scheme 1:", colorScheme, token);

   if (token) {
    await appThemeSetFunc(currentTheme, token);
   } else {
    reducerDispatch(setAppTheme(colorScheme == "light" ? lightTheme : darkTheme));
    themeSetLocalStorage("auto");
   }
  });
  // SplashScreen.hide();
  let userDetails = null;
  const retrieve = async () => {
   let userToken = null;
   let lang = null;
   let guestDetails = null;

   // let guestAssociative_devices = null
   let associative_devices = [];
   try {
    const token = await storage.getItem("userToken");
    const appTheme = await storage.getItem("appTheme");
    if (!appTheme) {
     await appThemeSetFunc("auto", token);
    } else {
     await appThemeSetFunc(appTheme, token);
    }

    saveConsole("Application URL config====>", APP_CONFIG, "", "");
    userToken = await storage.getItem("userToken");
    lang = await getAsyncStorage("Language");

    if (lang) {
     LocalStrings.setLanguage(lang);
     Globalstrings.setLanguage(lang);
    } else {
     lang = "English";
    }
    if (userToken != null) {
     userDetails = await getAsyncStorage("userDetails");
     setUser(userDetails.user_id);
    } else {
     saveConsole("app.js else block line 565, userToken != null");
    }
   } catch (e) {
    saveConsole("app.js error in useeffect line no 567 ==> ", e);
   }
   setUserDetails(userDetails);
   reducerDispatch(setUserToken(userToken));
   dispatch({
    type: "RETRIEVE_TOKEN",
    details: userDetails,
    token: userToken,
    guestDetails: guestDetails,
    associative_devices: associative_devices,
    language: lang,
   });
   createchannels();
   setTimeout(() => {
    setSplash(false);
    SplashScreen.hide();
    locationPermission();
    checkForUpdates();
   }, 500);
  };
  if (stopReload) {
   stopReload = 0;
   // get_App_Update_Available_Check()
   // 	.then(async (res) => {
   retrieve();
   // })
   // .catch(async (err) => {
   // 	retrieve();
   // });
  }
  // FCM-TOKEN Creation when App starts (get the FCM token when the screen loads for the first time)
  getFCMToken();
  // Handling notification events
  networkListner();
  fetchMtu();
  return () => {
   subscription.remove();
   SocketEventEmitter.off("multi_session_termination", handleMultiSessionTermination);
  };
 }, []);

 // if (loginState.isLoading) {
 //  return <LoadingScreen width={width} height={height}></LoadingScreen>;
 // }
 if (showUpdateScreen) {
  return <UpdateScreen />;
 }

 if (Platform.OS == "android" && splash) {
  return (
   <View
    style={{
     width: "100%",
     height: "100%",
     flex: 1,
     justifyContent: "center",
     alignItems: "center",
    }}
   >
    <Image
     source={require("./assets/images/innomate_splash.png")}
     style={{
      height: hpFromPx(700),
      width: wpFromPx(600),
      objectFit: "contain",
     }}
    />
   </View>
  );
 }

 return (
  <RootSiblingParent>
   <SafeAreaProvider>
    <SafeAreaView
     {...elementProps("App_Container")}
     style={{ flex: 1, backgroundColor: theme.colors.background }}
    >
     <StatusBar
      animated={true}
      backgroundColor={theme.colors.background}
      barStyle={mode == "dark" ? "light-content" : "dark-content"}
      // barStyle={"light-content"}
     />
     {/* ── Network Status Banner ───────────────────────────────
					    Shows live WiFi / Internet / WiFi+Internet state.
					    Driven by the custom NetworkStatusModule native module.  */}
     {networkStatus && (
      <View
       style={{
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        paddingVertical: 3,
        paddingHorizontal: 10,
        backgroundColor: mode === "dark" ? "#1a1a1a" : "#f2f2f2",
        borderBottomWidth: 1,
        borderBottomColor: mode === "dark" ? "#2a2a2a" : "#ddd",
       }}
      >
       {/* WiFi status */}
       <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View
         style={{
          width: 7,
          height: 7,
          borderRadius: 4,
          backgroundColor: networkStatus.isWifiConnected ? "#00c851" : "#ff4444",
          marginRight: 4,
         }}
        />
        <Text
         style={{
          color: networkStatus.isWifiConnected ? "#00c851" : "#ff4444",
          fontSize: 10,
          fontWeight: "600",
         }}
        >
         WiFi: {networkStatus.isWifiConnected ? "ON" : "OFF"}
        </Text>
       </View>
       {/* Internet status */}
       <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View
         style={{
          width: 7,
          height: 7,
          borderRadius: 4,
          backgroundColor: networkStatus.isInternetConnected ? "#00c851" : "#ff4444",
          marginRight: 4,
         }}
        />
        <Text
         style={{
          color: networkStatus.isInternetConnected ? "#00c851" : "#ff4444",
          fontSize: 10,
          fontWeight: "600",
         }}
        >
         Internet: {networkStatus.isInternetConnected ? "ON" : "OFF"}
        </Text>
       </View>
       {/* WiFi + Internet combined */}
       <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View
         style={{
          width: 7,
          height: 7,
          borderRadius: 4,
          backgroundColor: networkStatus.isWifiWithInternet ? "#00c851" : "#ff4444",
          marginRight: 4,
         }}
        />
        <Text
         style={{
          color: networkStatus.isWifiWithInternet ? "#00c851" : "#ff4444",
          fontSize: 10,
          fontWeight: "600",
         }}
        >
         WiFi+Net: {networkStatus.isWifiWithInternet ? "YES" : "NO"}
        </Text>
       </View>
       {/* Active transport type */}
       <Text style={{ color: mode === "dark" ? "#888" : "#666", fontSize: 9 }}>
        {networkStatus.connectionType.toUpperCase()}
       </Text>
      </View>
     )}
     {/* ── Room Image Picker Demo ──────────────────────────────
						    Tap a tile to pick from gallery / camera.
						    Long-press to delete. Images persist across restarts. */}
     <View
      style={{
       paddingVertical: 8,
       paddingHorizontal: 12,
       backgroundColor: mode === "dark" ? "#111" : "#f9f9f9",
       borderBottomWidth: 1,
       borderBottomColor: mode === "dark" ? "#2a2a2a" : "#e0e0e0",
      }}
     >
      <Text
       style={{
        color: mode === "dark" ? "#aaa" : "#555",
        fontSize: 10,
        fontWeight: "600",
        letterSpacing: 0.8,
        marginBottom: 8,
       }}
      >
       ROOM IMAGES
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
       {["room_001", "room_002", "room_003", "room_004"].map((roomId) => (
        <View key={roomId} style={{ marginRight: 10, alignItems: "center" }}>
         <RoomImagePicker
          imageId={roomId}
          size={80}
          onImageSaved={({ uri }) => console.log("[RoomImage] saved", roomId, uri)}
          onImageDeleted={() => console.log("[RoomImage] deleted", roomId)}
         />
         <Text
          style={{
           color: mode === "dark" ? "#666" : "#999",
           fontSize: 9,
           marginTop: 4,
          }}
         >
          {roomId}
         </Text>
        </View>
       ))}
      </ScrollView>
     </View>
     {/* app update alert */}
     <MenuProvider>
      <AuthContext.Provider value={{ ...context, loginState }}>
       {/* <GlobalCustomDialog /> */}
       <AppContainer
        userToken={user_token}
        onboarding={onboarding}
        MyTheme={MyTheme}
       ></AppContainer>
      </AuthContext.Provider>
     </MenuProvider>
    </SafeAreaView>
   </SafeAreaProvider>
  </RootSiblingParent>
 );
};

export default App;
