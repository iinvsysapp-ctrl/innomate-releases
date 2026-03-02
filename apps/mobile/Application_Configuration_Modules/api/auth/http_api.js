// import axios from "axios";
import { APPLOGS, BASEURL, BASEURL1, BASEURL_COMMON, CORE } from "../base_url";
import { trackPromise } from "react-promise-tracker";
import { httpClient } from "./HttpClient";
import { trimAllFieldsInObjectAndChildren } from "./http_helper";
import { PRODUCT_TYPE } from "../../../constants";
import { APP_CONFIG } from "@packages/shared";
import { saveConsole } from "../../applicationLog/console";
import { API_IDS, CONSOLE_MODE, LOG_TYPE } from "../../commonConfiguration/commonConstants";
var packageName = require("../../../package.json");
var config = {
	headers: {
		"Content-Type": "application/json",
	},
	timeout: 10000,
};

export const login = (payload, Module_Log_Number = "") => {
	payload = trimAllFieldsInObjectAndChildren(payload);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[17]} Data: User login API Payload ${JSON.stringify(payload)}`,
	);
	// Object.assign(payload, { Product_ID: packageName.name });
	return trackPromise(
		httpClient
			.post(BASEURL + "users/login", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[17]} Data: User login API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: User Login API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const otpVerify = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[18]} Data: User otpVerify API payload ${JSON.stringify(payload)}`,
	);
	var header = {
		headers: {
			"Content-Type": "application/json",
			"x-auth-token": payload._id,
		},
		timeout: 3000,
	};
	return trackPromise(
		httpClient
			.post(BASEURL + "users/otpverify", payload, header)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[18]} Data: User otpVerify API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data ? response.data : response;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: User otpVerify API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const getAssociativeDevices = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[0]} Data: User getAssociativeDevices API payload ${JSON.stringify(
			payload,
		)}`,
	);
	var header = {
		headers: {
			"Content-Type": "application/json",
			"x-auth-token": payload.user_id,
		},
		timeout: 3000,
	};
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/listOfDevice", payload, header)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${
						API_IDS[0]
					} Data: User getAssociativeDevices API response ${JSON.stringify(response?.data)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: User getAssociativeDevices API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const deleteDevice = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[1]} Data: deleteDevice API payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/deleteDevice", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[1]} Data: deleteDevice API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: deleteDevice API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const resendOTP = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[19]} Data: resendOTP API payload ${JSON.stringify(payload)}`,
	);
	var header = {
		headers: {
			"Content-Type": "application/json",
			"x-auth-token": payload._id,
		},
		timeout: 3000,
	};
	return trackPromise(
		httpClient
			.post(BASEURL + "users/resendotp", payload, header)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[19]} Data: resendOTP API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: resendOTP API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

//device turn off notification preference
export const updateDeviceTurnOffNotification = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`Data: updateDeviceTurnOffNotification API payload ${JSON.stringify(payload)}`,
	);

	return trackPromise(
		httpClient
			.post(BASEURL + "users/enableUserNotification", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: Data: updateDeviceTurnOffNotification API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: updateDeviceTurnOffNotification API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const register = (payload, Module_Log_Number = "") => {
	payload = trimAllFieldsInObjectAndChildren(payload);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[20]} Data: register API payload ${JSON.stringify(payload)}`,
	);
	// Object.assign(payload, { Product_ID: packageName.name });
	return trackPromise(
		httpClient
			.post(BASEURL + "users/user_registeration", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[20]} Data: register API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: register API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

// not in use
export const device_details = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/alldevices", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// not in use
export const user_details = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL + "users/alluser", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// not in use
export const user_details_edit = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL + "users/edit", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// not in use
export const duration_daily = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL1 + "breecon/specific_user_usage_daily", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};
/**
 * @description analytics retrieve api
 * @param {*} payload
 * @returns
 */
export const analytics_retrieve_api = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[28]} Data: analytics_retrieve_api API payload ${JSON.stringify(
			payload,
		)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL1 + "retrieve_Monthly_Analytics", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[28]} Data: analytics_retrieve_api API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: analytics_retrieve_api API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

// not in use
export const power_daily = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL1 + "breecon/specific_user_usage_daily", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// not in use
export const power_weekly = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL1 + "breecon/specific_user_usage_weekly", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// not in use
export const water_daily = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL1 + "breecon/specific_user_usage_daily", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// not in use
export const water_weekly = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL1 + "breecon/specific_user_usage_weekly", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// not in use
export const basic_analytics = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL1 + "breecon/", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

export const addDevice = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[2]} Data: addDevice API payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/addDevice", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[2]} Data: addDevice API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: addDevice API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

// not in use
export const sendUserDetails = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL + "users/edit", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

export const appUpdate = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[27]} Data: App Version Check Payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL_COMMON + "status/appversion", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[27]} Data: App Version Check API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: appUpdate API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};
export const secondUserToken = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[3]} Data: secondUserToken API payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/key", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[3]} Data: secondUserToken API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: secondUserToken API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};
export const secondUserPinGeneration = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[4]} Data: secondUserPinGeneration API payload ${JSON.stringify(
			payload,
		)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/token", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[4]} Data: secondUserPinGeneration API response ${JSON.stringify(
						response?.data,
					)}`,
				);

				return response.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: secondUserPinGeneration API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const edit_admin = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[5]} Data: edit_admin API payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/adminConfig_update", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[5]} Data: edit_admin API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: edit_admin API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const implicit = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL1 + "newimplicit/generate", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

export const deviceVersionCheck = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[32]} Data: deviceVersionCheck API payload ${JSON.stringify(
			payload,
		)}`,
	);
	//  /build_number_check
	return trackPromise(
		httpClient
			.post(BASEURL_COMMON + "status/v2/compare-bin-version", payload)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[32]} Data: deviceVersionCheck API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: deviceVersionCheck API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const addAppidAPI = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[6]} Data: addAppidAPI API payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/appId_token", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[6]} Data: addAppidAPI API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: addAppidAPI API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const accountDelete = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[23]} Data: accountDelete API payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "users/accountDelete", payload)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[23]} Data: accountDelete API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: accountDelete API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const fetchBinFile = (url, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[30]} Data: fetchBinFile url ${url}`,
	);
	//  status/bin_file_downloads
	return trackPromise(
		httpClient
			.request({
				responseType: "arraybuffer",
				url: BASEURL_COMMON + "status/v2/bin_file_downloads" + PRODUCT_TYPE + url,
				method: "get",
				headers: {
					"Content-Type": "application/octet-streamg",
				},
			})
			.then(async (response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[30]} Data: fetchBinFile response ${JSON.stringify(
						response.request._response,
					)}`,
				);
				return response.request._response;
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: fetchBinFile API Error ${JSON.stringify(err)}`,
				);
			}),
	);
};
// not in use
export const edit_router_credentials = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/routerInfo", payload, config) //(BASEURL + "analtic/bulkdataupdate", payload,config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// export const bulkupdate = payload => {
//   return trackPromise(
//     httpClient
//       .post(BASEURL1 + 'breecon/bulkdataupdate', payload, config)
//       .then(response => response.data)
//       .catch(error => {
//         throw error;
//       }),
//   );
// };
export const geyser_session_data_update = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[26]} Data: geyser_session_data_update payload ${JSON.stringify(
			payload,
		)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL1 + "usage_session_Update", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[26]} Data: geyser_session_data_update response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: geyser_session_data_update API Error ${JSON.stringify(err)}`,
				);
				throw error;
			}),
	);
};

// not in use
export const water_session_data_update = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL1 + "breecon/bulkdataupdate", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

export const UpdateServerOTA_API = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[8]} Data: UpdateServerOTA_API payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/updateOtaFlag", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[8]} Data: UpdateServerOTA_API response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: UpdateServerOTA_API API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

// not in use
export const device_details_overall_editAPI = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/updateSetting", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// not in use
export const SettingsUpdate = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/updateSetting", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// not in use
export const device_details_edit = (payload) => {
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/editDevice", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

// userConfig page
export const device_details_update_api = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[10]} Data: device_details_update_api payload ${JSON.stringify(
			payload,
		)}`,
	);

	return trackPromise(
		httpClient
			.post(BASEURL + "devices/deviceDetials", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[10]} Data: device_details_update_api response ${JSON.stringify(
						response?.data,
					)}`,
				);

				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: device_details_update_api API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const deviceVersionUpdate = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[11]} Data: deviceVersionUpdate payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/update_build_number", payload)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[11]} Data: deviceVersionUpdate response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: deviceVersionUpdate API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const device_Specific_details = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[12]} Data: device_Specific_details payload ${JSON.stringify(
			payload,
		)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/specificDeviceDetail", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[12]} Data: device_Specific_details response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: device_Specific_details API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

export const fetchServerCert = (url, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[31]} Data: device_Specific_details url ${url}`,
	);
	return trackPromise(
		httpClient
			.request({
				responseType: "arraybuffer",
				url: BASEURL_COMMON + "cert/download/" + url,
				method: "get",
				headers: {
					"Content-Type": "application/octet-streamg",
				},
			})
			.then(async (response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[31]} Data: device_Specific_details url ${JSON.stringify(
						response.request._response,
					)}`,
				);
				return response.request._response;
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: fetchServerCert API Error ${JSON.stringify(err)}`,
				);
			}),
	);
};
/**
 * @description log storage function
 * @param {*} payload
 * @returns
 */
export const issueReport = async (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[34]} Data: issueReport applogs payload ${APPLOGS} ${JSON.stringify(
			payload,
		)}`,
	);
	return trackPromise(
		httpClient
			.post(APPLOGS, payload, {
				headers: {
					"Content-Type": "multipart/form-data",
				},
				timeout: 20000,
			})
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[34]} Data: issueReport response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: issueReport API Error ${JSON.stringify(error)}`,
				);

				throw error;
			}),
	);
};
/**
 * @description new AIML DB changes
 * @param {*} payload
 * @returns
 */
export const age_gender_new_aiml_api = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[24]} Data: age_gender_new_aiml_api payload ${JSON.stringify(
			payload,
		)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "users/updateUserInfo", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[24]} Data: age_gender_new_aiml_api response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: age_gender_new_aiml_api API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

/**
 * @description Device_Id getting from the server
 * @param {*} payload
 * @returns
 */
export const DeviceID_Getting = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[13]} Data: DeviceID_Getting payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/retrieve_device_Id", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[13]} Data: DeviceID_Getting response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: DeviceID_Getting API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

/**
 * @description DeviceInfoApi message ID 12 information
 * @param {*} payload
 * @returns
 */
export const DeviceInfoApi = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[14]} Data: DeviceInfoApi payload ${JSON.stringify(payload)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/device_status_update", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[14]} Data: DeviceInfoApi response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: DeviceInfoApi API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

/**
 * @description DeviceInfoApi message ID 12 information
 * @param {*} payload
 * @returns
 */
export const Temperature_connect_status_Api = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[15]} Data: Temperature_connect_status_Api payload ${JSON.stringify(
			payload,
		)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/device_tmp_sts_update", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${
						API_IDS[15]
					} Data: Temperature_connect_status_Api response ${JSON.stringify(response?.data)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: Temperature_connect_status_Api API Error ${JSON.stringify(error)}`,
				);
				throw error;
			}),
	);
};

/**
 * @description socket periodic data send to device
 * @param {*} Static_Data
 * @returns
 */

export const setPeriodicData_API = (Static_Data, Module_Log_Number = "") => {
	//  saveConsole(
	//   LOG_TYPE[0],
	//   CONSOLE_MODE[3],
	//   Module_Log_Number,
	//   `SEND API_ID: ${API_IDS[30]} Data: setPeriodicData_API payload ${JSON.stringify(
	//    Static_Data
	//   )}`
	//  );
	return trackPromise(
		httpClient
			.post(BASEURL1 + "periodic/periodic_data_update", Static_Data, config)
			.then((response) => {
				// saveConsole(
				//  LOG_TYPE[0],
				//  CONSOLE_MODE[3],
				//  Module_Log_Number,
				//  `RECV API_ID: ${API_IDS[30]} Data: setPeriodicData_API response ${JSON.stringify(
				//   response?.data
				//  )}`
				// );
				return response?.data;
			})
			.catch((error) => {
				// saveConsole(
				//  LOG_TYPE[2],
				//  CONSOLE_MODE[3],
				//  Module_Log_Number,
				//  `Data: setPeriodicData_API API Error ${JSON.stringify(error)}`
				// );
				return error;
			}),
	);
};

/**
 * @description Device connect disconnect data time storage and set to server
 * @param {*} Static_Data
 * @returns
 */

export const setDeviceConDisAPI = (Static_Data, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[25]} Data: setDeviceConDisAPI payload ${JSON.stringify(
			Static_Data,
		)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "device_Maintainance/device_connection_Update", Static_Data, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[25]} Data: setDeviceConDisAPI response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: setDeviceConDisAPI API Error ${JSON.stringify(error)}`,
				);
				return error;
			}),
	);
};

export const certVersCompare = (Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[35]} Data: certVersCompare API call`,
	);
	return trackPromise(
		httpClient
			.request({
				responseType: "json",
				url: BASEURL_COMMON + "cert/certCompare",
				method: "get",
				headers: {
					"Content-Type": "application/octet-streamg",
				},
			})
			.then(async (response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[35]} Data: certVersCompare API response ${JSON.stringify(
						response.request._response,
					)}`,
				);
				return response.request._response;
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: setDeviceConDisAPI API Error ${JSON.stringify(err)}`,
				);
			}),
	);
};

export const updateDeviceBasedOnIdAPI = (payload, Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[16]} Data: updateDeviceBasedOnIdAPI payload ${JSON.stringify(
			payload,
		)}`,
	);
	return trackPromise(
		httpClient
			.post(BASEURL + "devices/updateDeviceBasedOnId", payload, config)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[16]} Data: updateDeviceBasedOnIdAPI response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: updateDeviceBasedOnIdAPI API Error ${JSON.stringify(err)}`,
				);
				throw error;
			}),
	);
};

export const codepush_api_version = (Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[16]} Data: codepush_api_version`,
	);
	return trackPromise(
		httpClient
			.get(
				`https://ftp.iinvsys.com:8443/core1/status/get_codepushList?product_type=${PRODUCT_TYPE}`,
				config,
			)
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[16]} Data: codepush_api_version response ${JSON.stringify(
						response?.data,
					)}`,
				);
				return response?.data;
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: updateDeviceBasedOnIdAPI API Error ${JSON.stringify(err)}`,
				);
				throw error;
			}),
	);
};
