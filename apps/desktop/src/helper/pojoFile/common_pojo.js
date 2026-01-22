// import { getAsyncStorage } from "../commonFunctions/common_appStateHandler";
// import { saveConsole } from "../applicationLog/console";
// import {
//   CONSOLE_MODE,
//   LOG_TYPE,
//   MODULE_NUMBER,
// } from "../commonConfiguration/commonConstants";

export const electricitySavingsQuotes = [
	{ quote: "Saving electricity today powers a brighter tomorrow." },
	{
		quote: "Small actions in electricity savings make a big difference in the planet’s future.",
	},
	{ quote: "Turn off the light when not in use; your wallet and Earth will thank you." },
	{ quote: "Electricity saved is energy earned." },
	{ quote: "Every switch turned off is a step toward sustainability." },
	{ quote: "Conserve electricity, conserve life." },
	{ quote: "Use power wisely, and the world lights up for generations." },
	{ quote: "Energy efficiency is the cheapest and cleanest energy source." },
	{ quote: "Cutting electricity waste is saving more than just kilowatts—it’s saving nature." },
	{ quote: "Switching off is an act of care—for the environment and your budget." },
	{ quote: "Smart energy use sparks a sustainable future." },
	{ quote: "Don’t waste watts; save them for what truly matters." },
	{ quote: "The less electricity you use, the more the Earth can breathe." },
	{ quote: "Electricity savings begin with mindful habits." },
	{ quote: "Flip the switch off, and the planet turns a little greener." },
	{ quote: "Use energy as if your life depends on it—because it does." },
	{ quote: "Saving electricity is saving money and our children’s inheritance." },
	{ quote: "Brighten your day, not your bill." },
	{ quote: "The power to save electricity lies in your hands." },
	{ quote: "Efficient energy use illuminates a sustainable path." },
	{ quote: "Conservation is the best form of electricity generation." },
	{ quote: "Save electricity today, so the future stays bright." },
	{ quote: "Turn off what you don’t use; that’s the power of savings." },
	{ quote: "Less electricity consumed means more life preserved." },
	{ quote: "When you save electricity, you empower the planet." },
	{ quote: "Every watt saved is a step towards cleaner air." },
	{ quote: "Electricity savings: small change, big impact." },
	{ quote: "Switch off the unused and switch on sustainability." },
	{ quote: "Saving electricity is the silent hero in climate action." },
	{ quote: "Turn down your usage, turn up your savings." },
	{ quote: "The best light is the one you don’t leave on." },
	{ quote: "Electricity saved today fuels the hopes of tomorrow." },
	{ quote: "Use energy smartly and lighten your carbon footprint." },
	{ quote: "Every saved kilowatt is a gift to the Earth." },
	{ quote: "Cut electricity waste, and watch your savings grow." },
	{ quote: "Less power, more peace." },
	{ quote: "Energy saved is energy earned for a better world." },
	{ quote: "The future is electric—make sure it’s green." },
	{ quote: "Save watts, save trees." },
	{ quote: "Turning off is turning towards a cleaner future." },
	{ quote: "Electricity savings: simple habits, powerful results." },
	{ quote: "Conserve energy and conserve hope." },
	{ quote: "Switch off the unnecessary; switch on responsibility." },
	{ quote: "Electricity saved today keeps the planet healthy tomorrow." },
	{ quote: "Use power consciously and light up lives sustainably." },
	{ quote: "Saving energy is the first step to saving the planet." },
	{ quote: "Every switch off is a vote for a greener Earth." },
	{ quote: "Use less, save more, live better." },
	{ quote: "Energy savings start with you." },
	{ quote: "The smallest flick of a switch can save the largest amount of energy." },
];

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
var allDevices = [];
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
var userDetailsData = {};
var soundInstance = {};
var lastTimestamp = 0;
var panellastTimestamp = 0;
var selectedProductId = 6;
var deviceId = null;
let tempPanelInfo = {};
let panelInfoBasedSerial = {};
let isEntered = false;

const quoteIndex = Math.floor(Math.random() * electricitySavingsQuotes.length);
export var randomQuote = electricitySavingsQuotes[quoteIndex].quote;

export const setDeviceId = (data) => {
	deviceId = data;
};
export const getDeviceId = () => {
	return deviceId;
};
export const setisEnteredScreen = (data) => {
	isEntered = data;
};
export const getisEnteredScreen = () => {
	return isEntered;
};
export const setSelectedProductId = (data) => {
	selectedProductId = data;
};
export const getProductId = () => {
	return selectedProductId;
};
export const setSwitchesDetails_Temp = (data) => {
	panelInfoBasedSerial = data;
};

export const getSwitchesDetails_Temp = (serialNo) => {
	return panelInfoBasedSerial[serialNo];
};

export const setLatestTimeStamp = (data) => {
	lastTimestamp = data;
};
export const getLatestTimeStamp = () => {
	return lastTimestamp;
};

export const setPanelLatestTimeStamp = (data) => {
	panellastTimestamp = data;
};
export const getPanelLatestTimeStamp = () => {
	return panellastTimestamp;
};

export const setDetailsData = (data) => {
	// console.log("set transaction", data);
	userDetailsData = data;
};
export const getUserDetailsData = () => {
	// console.log("set transaction", data);
	return userDetailsData;
};
export const setTransaction = (data) => {
	// console.log("set transaction", data);
	transactionid = data;
};
export const setTempPanel_Info = (data) => {
	tempPanelInfo = data;
};
export const getTempPanel_Info = () => {
	return tempPanelInfo;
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

export const setAllDevicesList = async (data, updateCount) => {
	allDevices = data;
};

export const getAllDeviceList = () => {
	return allDevices;
};

export const setRemovedeviceack = (data) => {
	transID = data;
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
	geyserSocketTemp = data; // analytics geyser session temp
};

export const getGeyserSocketTemp = async () => {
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

// export const getoffline_buffer = async () => {
//   offline_buffer == null
//     ? ((offline_buffer = await getAsyncStorage(
//         "offlinebuffer",
//         MODULE_NUMBER[7] + "65"
//       )),
//       (offline_buffer = offline_buffer ? offline_buffer : {}))
//     : null;
//   return offline_buffer;
// };

export const setoffline_buffer = (data) => {
	offline_buffer = data;
};

// export const getoffline_buffer_api = async () => {
//   offline_buffer_api == null
//     ? ((offline_buffer_api = await getAsyncStorage(
//         "offlinebuffer_api",
//         MODULE_NUMBER[7] + "10"
//       )),
//       (offline_buffer_api = offline_buffer_api ? offline_buffer_api : []))
//     : null;
//   return offline_buffer_api;
// };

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
	//   saveConsole(
	//     LOG_TYPE[0],
	//     CONSOLE_MODE[6],
	//     MODULE_NUMBER[14] + "7",
	//     `Data: POJO Security Pairing Input Data ${JSON.stringify(data)}`
	//   );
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
		// saveConsole(
		//   LOG_TYPE[0],
		//   CONSOLE_MODE[6],
		//   MODULE_NUMBER[14] + "3",
		//   `Data: POJO Input Data ${JSON.stringify(
		//     securityData
		//   )} Action ${JSON.stringify(createData)}`
		// );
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
		// saveConsole(
		//   LOG_TYPE[0],
		//   CONSOLE_MODE[6],
		//   MODULE_NUMBER[14] + "4",
		//   `Data: POJO Output Data ${JSON.stringify(securityConnectionDetails)}`
		// );
	} catch (err) {
		// saveConsole(
		//   LOG_TYPE[2],
		//   CONSOLE_MODE[6],
		//   MODULE_NUMBER[14] + "5",
		//   `Data: POJO Error Data ${JSON.stringify(err)}`
		// );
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

export const setSoundInstance = (id, data) => {
	soundInstance[id] = data;
};

export const getSoundInstance = (id) => {
	return soundInstance[id];
};
