import { saveConsole } from "../applicationLog";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
import { storage } from "../storage";
var transactionid = 0;
var factorydefault = {};
var device_internet = false;
var router_ip = "0";
var device_ip = "0";
var Bluetooth_ip = "0";
var localConnection = false;
var Ssid = "";
var Password = "";
var mac_addr = "";
var UserName = "";
var TestCase = "";
var loginState = null;
var allDevices = null;
var isModifyRouter = false;
var removedevice = false;
var transID = 0;
var geysertemp = null;
var geyserSocketTemp = null;
var geyserWaterTemp = null;
var user;
var selectedDevice = null;
var datacount = {}; // analytic data updates...........
var session_maintenance = [];
var overall_Session_maintenance = {};
var updated_index = null;
var offline_info = null; //.........analytic data updates
var deviceLocation = null;
var offline_buffer = null;
var offline_buffer_api = null;
var showBinAlert = null;
var security_status = false;
var security_context = {};
var serialNoMacAdd = {};
let buffertemp = null;
var securityConnectionDetails = {};
var device_configrations = null;
var routerDetails = null;
var lastSynced_ScheduleData = {};
var routerConnectionStatus = null;
var overallState = {};
var authRequestState = {};
let authStatus = {};
let userDetails = {};
var isDynamicCertInProgress = {};
let routerState = { serial_no: "", state: 0 };
let dev_led_quiet_mode = false;
let enteredSSID = "";
var exitApp = false;
let va_actions = {};
let location_id = "";
let tempDeviceId = "";
let tempPanelInfo = {};
let isAddDevice_Screen = false;
let tempBreadCrumb = [];
let panelInfoBasedSerial = {};
let addDevicePayload = {};
let tempappId_token = {};
let transaction_info = {};
let navigation_info = [];
let datacentre_info = {};
let deviceTimeZone = {};
let dimmerControlValue = {};
let queryDimmerControlValue = {};
let UserMonitor = false;
let socketInfo = null;
let factoryResetParams = {};
let thermoSettingsPayload = {};
let HierarchyFilterData = "";
let statisticsFilterData = "";
let settingsInfo = {};
let thermFeature = {};
let dimmerUpdateFromMe = false;

export const getThermoSettingsPayload = () => {
	return thermoSettingsPayload;
};

export const setThermoSettingsPayload = (payload) => {
	thermoSettingsPayload = payload;
};

export const getSocketInfo = () => {
	return socketInfo;
};

export const setSocketInfo = (socket) => {
	socketInfo = socket;
};

export const setUserMonitor = (data) => {
	UserMonitor = data;
};
export const getUserMonitor = () => {
	return UserMonitor;
};

export const setDatacentre_info = (data) => {
	datacentre_info = data;
};
export const getDatacentre_info = () => {
	return datacentre_info;
};

export const setNavigation_info = (data) => {
	navigation_info = data;
};
export const getNavigation_info = () => {
	return navigation_info;
};

// Global store for spans
export const spanTracker = {
	onOffSpan: null,
};

export const spanTrackerOnOffClick = {
	onOffSpan: null,
};

export const setTransaction_info = (data) => {
	transaction_info = data;
};

export const getTransaction_info = () => {
	return transaction_info;
};
export const setTempAppIdConfig = (data, serial_no) => {
	tempappId_token[serial_no] = data;
};

export const getAppIdConfig = (serial_no) => {
	return tempappId_token[serial_no];
};

export const setAddDevicePayload = (data) => {
	addDevicePayload = data;
};

export const getAddDevicePayload = () => {
	return addDevicePayload;
};

export const setSwitchesDetails_Temp = (data) => {
	panelInfoBasedSerial = data;
};

export const getSwitchesDetails_Temp = (serialNo) => {
	return panelInfoBasedSerial[serialNo];
};

export const getAllSwitchDetails_Temp = () => {
	return panelInfoBasedSerial;
};

export const setTempBreadCrumb = (data) => {
	tempBreadCrumb = data;
};

export const getTempBreadCrumb = () => {
	return tempBreadCrumb;
};

export const setScreenInitalize = (data) => {
	isAddDevice_Screen = data;
};

export const getScreenInitalize = () => {
	return isAddDevice_Screen;
};
export const getThermFeature = () => {
	return thermFeature;
};
export const setThermFeature = (data) => {
	thermFeature = data;
};

export const setSettingsInfo = (data) => {
	settingsInfo = data;
};

export const getSettingsInfo = () => {
	return settingsInfo;
};

export const setTempPanel_Info = (data) => {
	tempPanelInfo = data;
};
export const getTempPanel_Info = () => {
	return tempPanelInfo;
};

export const setTempDevice_Id = (data) => {
	tempDeviceId = data;
};
export const getTempDevice_Id = () => {
	return tempDeviceId;
};
export const setLocation_Id = (data) => {
	location_id = data;
};
export const getLocation_Id = () => {
	return location_id;
};

export const setEntered_SSID = (data) => {
	enteredSSID = data;
};
export const setExitApp = (data) => {
	exitApp = data;
};
export const getExitApp = () => {
	return exitApp;
};

export const getEntered_SSID = () => {
	return enteredSSID;
};

export const setRouter_status = (data) => {
	routerState[data.serial_no] = { state: data.state };
};

export const getRouter_status = () => {
	return routerState;
};

export const setLED_Mode = (data) => {
	dev_led_quiet_mode = data;
};

export const getQuite_LED_MODE = () => {
	return dev_led_quiet_mode;
};

export const setTransaction = (data) => {
	transactionid = data;
};

export const getTransaction = () => {
	return transactionid;
};

export const setUsername = (data) => {
	UserName = data;
};
export const getUsername = () => {
	return UserName;
};

export const setTestCase = (data) => {
	TestCase = data;
};
export const getTestCase = () => {
	return TestCase;
};
export const setFactoryDefault = async (data) => {
	factorydefault = data;
};
export const getFactoryDefault = () => {
	return factorydefault;
};
export const setConnectionSuccess = (data) => {
	device_internet = data;
};
export const getConnectionSuccess = () => {
	return device_internet;
};
export const setRouterIp = (data) => {
	router_ip = data;
};
export const getRouterIp = () => {
	return router_ip;
};
export const setDeviceIp = (data) => {
	device_ip = data;
};
export const getDeviceIp = () => {
	return device_ip;
};
export const setBluetoothId = (data) => {
	Bluetooth_ip = data;
};
export const getBluetoothId = () => {
	return Bluetooth_ip;
};
export const setlocalConnection = (data) => {
	localConnection = data;
};
export const getlocalConnection = () => {
	return localConnection;
};
export const setcrediantial = (ssid, password, bssid) => {
	Ssid = ssid;
	Password = password;
	mac_addr = bssid;
};
export const getcrediantial = () => {
	var ssid = Ssid;
	var password = Password;
	return { ssid, password, mac_addr };
};

export const setLoginState = (data) => {
	loginState = data;
};

export const getLoginState = () => {
	return loginState;
};

export const setAllDevicesList = (data, log) => {
	// console.error("alldevice update.............", data, log);
	allDevices = data;
};

export const getAllDeviceList = () => {
	// console.error("getAllDeviceList", allDevices);
	return allDevices;
};

export const setRemovedeviceack = (data) => {
	transID = data;
};

export const getModifyRouterState = () => {
	return isModifyRouter;
};

export const setIsModifyRouter = (data) => {
	isModifyRouter = data;
};

export const getremovedeviceack = () => {
	return transID;
};

export const setUser = (data) => {
	user = data;
};

export const getUser = () => {
	return user;
};

export const setSelectedDeviceinPojo = (data) => {
	selectedDevice = data;
};

export const getselectedDevice = () => {
	return selectedDevice;
};

export const setGeysertemp = (data) => {
	geysertemp = data; // analytics batch processing..........
};

export const getGeyserTemp = () => {
	return geysertemp;
};

export const setGeyserSocketTemp = async (data) => {
	//  saveConsole("SET geyserSocketTemp:", data);
	geyserSocketTemp = data; // analytics geyser session temp
};

export const getGeyserSocketTemp = async () => {
	//  saveConsole("GET getGeyserSocketTemp", geyserSocketTemp);
	return geyserSocketTemp;
};

export const setGeyserWaterTemp = async (data) => {
	geyserWaterTemp = data; // analytics water session temp
};

export const getGeyserWaterTemp = () => {
	return geyserWaterTemp;
};

export const getdatacount = (serial) => {
	return datacount[serial].count;
};

export const setdatacount = (data, serial) => {
	// datacount = data;
	//  saveConsole("POJO.JS, setdatacount()", data, serial);
	datacount[serial]
		? (datacount[serial].count = data)
		: (datacount[serial] = {
				count: data,
			});
	//  saveConsole("POJO.JS, setdatacount()", datacount);
};

export const setreceived_data = (data, serial) => {
	// session_maintenance = data;
	//  saveConsole("POJO.JS, setreceived_data()", data, serial);
	overall_Session_maintenance[serial]
		? (overall_Session_maintenance[serial] = data)
		: (overall_Session_maintenance[serial] = data);
	//  saveConsole(
	//   "POJO.JS, setreceived_data(), overall_Session_maintenance",
	//   overall_Session_maintenance,
	//   "or",
	//   JSON.stringify(overall_Session_maintenance)
	//  );
};
export const setClearReceived_data = (data, serial) => {
	// session_maintenance = data;
	overall_Session_maintenance[serial] = data;
	//  saveConsole(
	//   "POJO.JS, setClearReceived_data()",
	//   overall_Session_maintenance,
	//   "or",
	//   JSON.stringify(overall_Session_maintenance)
	//  );
	//  overall_Session_maintenance[serial] = overall_Session_maintenance[serial].concat(data)
	//   : overall_Session_maintenance[serial] = data
};

export const getreceived_data = (serial) => {
	// return session_maintenance[serial];
	return overall_Session_maintenance[serial];
};

export const getupdated_index = () => {
	return updated_index;
};

export const setupdated_index = (data) => {
	updated_index = data;
};

export const getoffline_info = () => {
	return offline_info;
};

export const setoffline_info = (data) => {
	offline_info = data; // ................analytics batch processing
};

export const setDeviceLocation = (data) => {
	deviceLocation = data;
};

export const getDeviceLocation = () => {
	return deviceLocation;
};

export const getoffline_buffer = async () => {
	offline_buffer == null
		? ((offline_buffer = await storage.getItem("offlinebuffer")),
			(offline_buffer = offline_buffer ? offline_buffer : {}))
		: null;
	return offline_buffer;
};

export const setoffline_buffer = (data) => {
	offline_buffer = data;
};

export const getoffline_buffer_api = async () => {
	offline_buffer_api == null
		? ((offline_buffer_api = await storage.getItem(
				"offlinebuffer_api",
				MODULE_NUMBER[7] + "10",
			)),
			(offline_buffer_api = offline_buffer_api ? offline_buffer_api : []))
		: null;
	return offline_buffer_api;
};

export const setoffline_buffer_api = (data) => {
	offline_buffer_api = data;
};

export const set_bin_download_alert = (data) => {
	showBinAlert = data;
};

export const get_bin_download_alert = () => {
	return showBinAlert;
};

export const setSecurity_status = async (data) => {
	security_status = data;
};

export const getSecurity_status = () => {
	return security_status;
};

export const setSecurity_context = async (data) => {
	security_context = data;
};

export const getSecurity_context = () => {
	return security_context;
};

export const setSerialNoMacAdd = (macAdd, serialNo) => {
	serialNoMacAdd[serialNo] = macAdd;
};

export const getSerialNoMacAdd = (serialNo) => {
	return serialNoMacAdd[serialNo];
};

export const setBufferTemp = (data) => {
	buffertemp = data; // buffer message processing..........
};

export const getBufferTemp = () => {
	return buffertemp;
};

export const setConnection_securityDetails = async (securityData, createData) => {
	try {
		if (createData) {
			securityConnectionDetails[securityData.serial_Number] = securityData;
		} else {
			if (securityData?.serial_Number) {
				if (securityData?.randomNumber != undefined) {
					securityConnectionDetails[securityData.serial_Number].randomNumber =
						securityData.randomNumber;
				}
				if (securityData?.securityStatus != undefined) {
					securityConnectionDetails[securityData.serial_Number].securityStatus =
						securityData.securityStatus;
				}
			}
		}
	} catch (err) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[14] + "5",
			`ERROR IN SECURITY POJO ${JSON.stringify(err)}`,
		);
	}
};
export const getConnection_SecurityStatus = (serial_Number) => {
	if (securityConnectionDetails[serial_Number] != undefined)
		return securityConnectionDetails[serial_Number]?.securityStatus;
	else return false;
};
export const getConnection_RandomNumber = (serial_Number) => {
	if (securityConnectionDetails[serial_Number] != undefined)
		return securityConnectionDetails[serial_Number]?.randomNumber;
	else return false;
};
export const device_config_availbilty = (cmd, data) => {
	if (cmd == 1) {
		device_configrations = data;
	} else return device_configrations;
};

export const setRouterdetails = (data) => {
	routerDetails = data;
};

export const getRouterdetails = () => {
	return routerDetails;
};

export const setlastSchedule_Synced = (data) => {
	lastSynced_ScheduleData = data;
};

export const getlastSchedule_Synced = () => {
	return lastSynced_ScheduleData;
};

export const getRouterConnectionStatus = () => {
	return routerConnectionStatus;
};

export const setRouterConnectionStatus = (data) => {
	routerConnectionStatus = data;
};

export const get_analytics_sync = (serial) => {
	return overallState[serial];
};

export const set_analytics_sync = (data, serial) => {
	overallState[serial]
		? (overallState[serial].loaderState = data)
		: (overallState[serial] = {
				loaderState: data,
			});
};

export const get_auth_sync = (serial) => {
	return authRequestState[serial];
};

export const set_auth_sync = (data, serial) => {
	authRequestState[serial]
		? (authRequestState[serial].authState = data)
		: (authRequestState[serial] = {
				authState: data,
			});
};
/**
 *
 * @param {String} serial
 * @param {Integer} status 1 for enabling authstatus, 0 for disabling authstatus
 */
export const setAuthStatus = (serial, status) => {
	//  saveConsole(infoLog, js, "setting auth status " + status, "for serial number " + serial);
	authStatus[serial] = status;
	//  saveConsole(infoLog, js, "all AuthStatus status", authStatus);
};

export const getAuthStatus = (serial) => {
	return authStatus[serial];
};

export const setUserDetails = (data) => {
	userDetails = data;
};

export const getUserDetails = () => {
	return userDetails;
};

export const setDynamicCertInProgress = (data) => {
	isDynamicCertInProgress = data;
};

export const getDynamicCertInProgress = () => {
	return isDynamicCertInProgress;
};

export const setVA_Actions = (serial, action) => {
	va_actions[serial] = action;
};

export const getVA_Actions = (serial_no) => {
	return va_actions[serial_no];
};

export const setDeviceTimeZone = (data) => {
	deviceTimeZone = data;
};

export const getDeviceTimeZone = () => {
	return deviceTimeZone ?? "";
};

export const setDimmerControlValue = (data) => {
	dimmerControlValue = data;
};

export const getDimmerControlValue = () => {
	return dimmerControlValue;
};

export const setQueryDimmerControlValue = (data) => {
	queryDimmerControlValue = data;
};

export const getQueryDimmerControlValue = () => {
	return queryDimmerControlValue;
};

export const setFactoryParams = (data) => {
	factoryResetParams = data;
};

export const getFactoryParams = () => {
	return factoryResetParams;
};

export const setHierarchyFilterData = (data) => {
	HierarchyFilterData = data;
};

export const getHierarchyFilterData = () => {
	return HierarchyFilterData;
};

const setStatisticsFilterData = (data) => {
	statisticsFilterData = data;
};

const getStatisticsFilterData = () => {
	return statisticsFilterData;
};

const setDimmerUpdateFromMe = (data) => {
	dimmerUpdateFromMe = data;
};

const getDimmerUpdateFromMe = () => {
	return dimmerUpdateFromMe;
};

export {
	setStatisticsFilterData,
	getStatisticsFilterData,
	setDimmerUpdateFromMe,
	getDimmerUpdateFromMe,
};
