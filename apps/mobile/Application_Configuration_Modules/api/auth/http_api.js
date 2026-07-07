// import axios from "axios";
import { trackPromise } from "react-promise-tracker";
import { httpClient } from "./HttpClient";
import { trimAllFieldsInObjectAndChildren } from "./http_helper";
import { PRODUCT_TYPE } from "../../../constants";
import { APP_CONFIG, log } from "@packages/shared";
import { API_IDS } from "../../commonConfiguration/commonConstants";
var packageName = require("../../../package.json");
var config = {
	headers: {
		"Content-Type": "application/json",
	},
	timeout: 10000,
};

// UNUSED: login function - not used anywhere in the application
// export const login = (payload, Module_Log_Number = "") => {
// 	payload = trimAllFieldsInObjectAndChildren(payload);
// 	log.sys("Login API called with payload", payload);
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[3],
// 		Module_Log_Number,
// 		`SEND API_ID: ${API_IDS[17]} Data: User login API Payload ${JSON.stringify(payload)}`,
// 	);
// 	// Object.assign(payload, { Product_ID: packageName.name });
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "users/login", payload, config)
// 			.then((response) => {
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`RECV API_ID: ${API_IDS[17]} Data: User login API response ${JSON.stringify(
// 						response?.data,
// 					)}`,
// 				);
// 				return response?.data;
// 			})
// 			.catch((error) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`Data: User Login API Error ${JSON.stringify(error)}`,
// 				);
// 				throw error;
// 			}),
// 	);
// };

// export const otpVerify = (payload, Module_Log_Number = "") => {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[3],
// 		Module_Log_Number,
// 		`SEND API_ID: ${API_IDS[18]} Data: User otpVerify API payload ${JSON.stringify(payload)}`,
// 	);
// 	var header = {
// 		headers: {
// 			"Content-Type": "application/json",
// 			"x-auth-token": payload._id,
// 		},
// 		timeout: 3000,
// 	};
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "users/otpverify", payload, header)
// 			.then((response) => {
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`RECV API_ID: ${API_IDS[18]} Data: User otpVerify API response ${JSON.stringify(
// 						response?.data,
// 					)}`,
// 				);
// 				return response?.data ? response.data : response;
// 			})
// 			.catch((error) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`Data: User otpVerify API Error ${JSON.stringify(error)}`,
// 				);
// 				throw error;
// 			}),
// 	);
// };

// export const getAssociativeDevices = (payload, Module_Log_Number = "") => {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[3],
// 		Module_Log_Number,
// 		`SEND API_ID: ${API_IDS[0]} Data: User getAssociativeDevices API payload ${JSON.stringify(
// 			payload,
// 		)}`,
// 	);
// 	var header = {
// 		headers: {
// 			"Content-Type": "application/json",
// 			"x-auth-token": payload.user_id,
// 		},
// 		timeout: 3000,
// 	};
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "devices/listOfDevice", payload, header)
// 			.then((response) => {
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`RECV API_ID: ${
// 						API_IDS[0]
// 					} Data: User getAssociativeDevices API response ${JSON.stringify(response?.data)}`,
// 				);
// 				return response?.data;
// 			})
// 			.catch((error) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`Data: User getAssociativeDevices API Error ${JSON.stringify(error)}`,
// 				);
// 				throw error;
// 			}),
// 	);
// };

export const deleteDevice = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: deleteDevice API payload", {
		API_IDS: API_IDS[1],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/deleteDevice", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: deleteDevice API response", {
					API_IDS: API_IDS[1],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("deleteDevice API", error);
				throw error;
			}),
	);
};

// export const resendOTP = (payload, Module_Log_Number = "") => {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[3],
// 		Module_Log_Number,
// 		`SEND API_ID: ${API_IDS[19]} Data: resendOTP API payload ${JSON.stringify(payload)}`,
// 	);
// 	var header = {
// 		headers: {
// 			"Content-Type": "application/json",
// 			"x-auth-token": payload._id,
// 		},
// 		timeout: 3000,
// 	};
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "users/resendotp", payload, header)
// 			.then((response) => {
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`RECV API_ID: ${API_IDS[19]} Data: resendOTP API response ${JSON.stringify(
// 						response?.data,
// 					)}`,
// 				);
// 				return response?.data;
// 			})
// 			.catch((error) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`Data: resendOTP API Error ${JSON.stringify(error)}`,
// 				);
// 				throw error;
// 			}),
// 	);
// };

//device turn off notification preference
// export const updateDeviceTurnOffNotification = (payload, Module_Log_Number = "") => {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[3],
// 		Module_Log_Number,
// 		`Data: updateDeviceTurnOffNotification API payload ${JSON.stringify(payload)}`,
// 	);

// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "users/enableUserNotification", payload, config)
// 			.then((response) => {
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`RECV API_ID: Data: updateDeviceTurnOffNotification API response ${JSON.stringify(
// 						response?.data,
// 					)}`,
// 				);
// 				return response?.data;
// 			})
// 			.catch((error) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[3],
// 					Module_Log_Number,
// 					`Data: updateDeviceTurnOffNotification API Error ${JSON.stringify(error)}`,
// 				);
// 				throw error;
// 			}),
// 	);
// };

export const register = (payload, Module_Log_Number = "") => {
	payload = trimAllFieldsInObjectAndChildren(payload);
	log.sys("SEND API_ID: Data: register API payload", {
		API_IDS: API_IDS[20],
		payload: JSON.stringify(payload),
	});
	// Object.assign(payload, { Product_ID: packageName.name });
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "users/user_registeration", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: register API response", {
					API_IDS: API_IDS[20],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("register API", error);
				throw error;
			}),
	);
};

// UNUSED: device_details function - marked as not in use
// export const device_details = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "devices/alldevices", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// UNUSED: user_details function - marked as not in use
// export const user_details = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "users/alluser", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// UNUSED: user_details_edit function - marked as not in use
// export const user_details_edit = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "users/edit", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// UNUSED: duration_daily function - marked as not in use
// export const duration_daily = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL1 + "breecon/specific_user_usage_daily", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };
/**
 * @description analytics retrieve api
 * @param {*} payload
 * @returns
 */
export const analytics_retrieve_api = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: analytics_retrieve_api API payload", {
		API_IDS: API_IDS[28],
		data2: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL1 + "retrieve_Monthly_Analytics", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: analytics_retrieve_api API response", {
					API_IDS: API_IDS[28],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("analytics_retrieve_api API", error);
				throw error;
			}),
	);
};

// UNUSED: power_daily function - marked as not in use
// export const power_daily = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL1 + "breecon/specific_user_usage_daily", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// UNUSED: power_weekly function - marked as not in use
// export const power_weekly = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL1 + "breecon/specific_user_usage_weekly", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// UNUSED: water_daily function - marked as not in use
// export const water_daily = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL1 + "breecon/specific_user_usage_daily", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// UNUSED: water_weekly function - marked as not in use
// export const water_weekly = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL1 + "breecon/specific_user_usage_weekly", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// UNUSED: basic_analytics function - marked as not in use
// export const basic_analytics = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL1 + "breecon/", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

export const addDevice = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: addDevice API payload", {
		API_IDS: API_IDS[2],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/addDevice", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: addDevice API response", {
					API_IDS: API_IDS[2],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("addDevice API", error);
				throw error;
			}),
	);
};

// UNUSED: sendUserDetails function - marked as not in use
// export const sendUserDetails = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "users/edit", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

export const appUpdate = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: App Version Check Payload", {
		API_IDS: API_IDS[27],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL_COMMON + "status/appversion", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: App Version Check API response", {
					API_IDS: API_IDS[27],
					data2: JSON.stringify(response?.data),
				});
				return response.data;
			})
			.catch((error) => {
				log.err("appUpdate API", error);
				throw error;
			}),
	);
};
export const secondUserToken = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: secondUserToken API payload", {
		API_IDS: API_IDS[3],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/key", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: secondUserToken API response", {
					API_IDS: API_IDS[3],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("secondUserToken API", error);
				throw error;
			}),
	);
};
export const secondUserPinGeneration = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: secondUserPinGeneration API payload", {
		API_IDS: API_IDS[4],
		data2: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/token", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: secondUserPinGeneration API response", {
					API_IDS: API_IDS[4],
					data2: JSON.stringify(response?.data),
				});

				return response.data;
			})
			.catch((error) => {
				log.err("secondUserPinGeneration API", error);
				throw error;
			}),
	);
};

export const edit_admin = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: edit_admin API payload", {
		API_IDS: API_IDS[5],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/adminConfig_update", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: edit_admin API response", {
					API_IDS: API_IDS[5],
					data2: JSON.stringify(response?.data),
				});
				return response.data;
			})
			.catch((error) => {
				log.err("edit_admin API", error);
				throw error;
			}),
	);
};

export const implicit = (payload) => {
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL1 + "newimplicit/generate", payload, config)
			.then((response) => response.data)
			.catch((error) => {
				throw error;
			}),
	);
};

export const deviceVersionCheck = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: deviceVersionCheck API payload", {
		API_IDS: API_IDS[32],
		data2: JSON.stringify(payload),
	});
	//  /build_number_check
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL_COMMON + "status/v2/compare-bin-version", payload)
			.then((response) => {
				log.sys("RECV API_ID: Data: deviceVersionCheck API response", {
					API_IDS: API_IDS[32],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("deviceVersionCheck API", error);
				throw error;
			}),
	);
};

export const addAppidAPI = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: addAppidAPI API payload", {
		API_IDS: API_IDS[6],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "v3/devices/app-id-token", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: addAppidAPI API response", {
					API_IDS: API_IDS[6],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("addAppidAPI API", error);
				throw error;
			}),
	);
};

export const accountDelete = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: accountDelete API payload", {
		API_IDS: API_IDS[23],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "users/accountDelete", payload)
			.then((response) => {
				log.sys("RECV API_ID: Data: accountDelete API response", {
					API_IDS: API_IDS[23],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("accountDelete API", error);
				throw error;
			}),
	);
};

export const fetchBinFile = (url, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: fetchBinFile url", { API_IDS: API_IDS[30], url });
	//  status/bin_file_downloads
	return trackPromise(
		httpClient
			.request({
				responseType: "arraybuffer",
				url: APP_CONFIG.BASEURL_COMMON + "status/v2/bin_file_downloads" + PRODUCT_TYPE + url,
				method: "get",
				headers: {
					"Content-Type": "application/octet-streamg",
				},
			})
			.then(async (response) => {
				log.sys("RECV API_ID: Data: fetchBinFile response", {
					API_IDS: API_IDS[30],
					data2: JSON.stringify(response.request._response),
				});
				return response.request._response;
			})
			.catch((err) => {
				log.err("fetchBinFile API", err);
			}),
	);
};
// UNUSED: edit_router_credentials function - marked as not in use
// export const edit_router_credentials = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "devices/routerInfo", payload, config) //(APP_CONFIG.BASEURL + "analtic/bulkdataupdate", payload,config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// export const bulkupdate = payload => {
//   return trackPromise(
//     httpClient
//       .post(APP_CONFIG.BASEURL1 + 'breecon/bulkdataupdate', payload, config)
//       .then(response => response.data)
//       .catch(error => {
//         throw error;
//       }),
//   );
// };
export const geyser_session_data_update = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: geyser_session_data_update payload", {
		API_IDS: API_IDS[26],
		data2: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL1 + "usage_session_Update", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: geyser_session_data_update response", {
					API_IDS: API_IDS[26],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("geyser_session_data_update API", error);
				throw error;
			}),
	);
};

// UNUSED: water_session_data_update function - marked as not in use
// export const water_session_data_update = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL1 + "breecon/bulkdataupdate", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

export const UpdateServerOTA_API = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: UpdateServerOTA_API payload", {
		API_IDS: API_IDS[8],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/updateOtaFlag", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: UpdateServerOTA_API response", {
					API_IDS: API_IDS[8],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("UpdateServerOTA_API API", error);
				throw error;
			}),
	);
};

// UNUSED: device_details_overall_editAPI function - imported but never called
// export const device_details_overall_editAPI = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "devices/updateSetting", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// UNUSED: SettingsUpdate function - imported but never called
// export const SettingsUpdate = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "devices/updateSetting", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// UNUSED: device_details_edit function - imported but never called
// export const device_details_edit = (payload) => {
// 	return trackPromise(
// 		httpClient
// 			.post(APP_CONFIG.BASEURL + "devices/editDevice", payload, config)
// 			.then((response) => response.data)
// 			.catch((error) => {
// 				throw error;
// 			}),
// 	);
// };

// userConfig page
export const device_details_update_api = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: device_details_update_api payload", {
		API_IDS: API_IDS[10],
		data2: JSON.stringify(payload),
	});

	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/deviceDetials", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: device_details_update_api response", {
					API_IDS: API_IDS[10],
					data2: JSON.stringify(response?.data),
				});

				return response?.data;
			})
			.catch((error) => {
				log.err("device_details_update_api API", error);
				throw error;
			}),
	);
};

export const deviceVersionUpdate = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: deviceVersionUpdate payload", {
		API_IDS: API_IDS[11],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/update_build_number", payload)
			.then((response) => {
				log.sys("RECV API_ID: Data: deviceVersionUpdate response", {
					API_IDS: API_IDS[11],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("deviceVersionUpdate API", error);
				throw error;
			}),
	);
};

export const device_Specific_details = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: device_Specific_details payload", {
		API_IDS: API_IDS[12],
		data2: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/specificDeviceDetail", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: device_Specific_details response", {
					API_IDS: API_IDS[12],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("device_Specific_details API", error);
				throw error;
			}),
	);
};

export const fetchServerCert = (url, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: device_Specific_details url", { API_IDS: API_IDS[31], url });
	return trackPromise(
		httpClient
			.request({
				responseType: "arraybuffer",
				url: APP_CONFIG.BASEURL_COMMON + "cert/download/" + url,
				method: "get",
				headers: {
					"Content-Type": "application/octet-streamg",
				},
			})
			.then(async (response) => {
				log.sys("RECV API_ID: Data: device_Specific_details url", {
					API_IDS: API_IDS[31],
					data2: JSON.stringify(response.request._response),
				});
				return response.request._response;
			})
			.catch((err) => {
				log.err("fetchServerCert API", err);
			}),
	);
};
/**
 * @description log storage function
 * @param {*} payload
 * @returns
 */
export const issueReport = async (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: issueReport applogs payload", {
		API_IDS: API_IDS[34],
		APPLOGS: APP_CONFIG.APP_LOG_URL,
		data3: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.APP_LOG_URL, payload, {
				headers: {
					"Content-Type": "multipart/form-data",
				},
				timeout: 20000,
			})
			.then((response) => {
				log.sys("RECV API_ID: Data: issueReport response", {
					API_IDS: API_IDS[34],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("issueReport API", error);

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
	log.sys("SEND API_ID: Data: age_gender_new_aiml_api payload", {
		API_IDS: API_IDS[24],
		data2: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "users/updateUserInfo", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: age_gender_new_aiml_api response", {
					API_IDS: API_IDS[24],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("age_gender_new_aiml_api API", error);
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
	log.sys("SEND API_ID: Data: DeviceID_Getting payload", {
		API_IDS: API_IDS[13],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/retrieve_device_Id", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: DeviceID_Getting response", {
					API_IDS: API_IDS[13],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("DeviceID_Getting API", error);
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
	log.sys("SEND API_ID: Data: DeviceInfoApi payload", {
		API_IDS: API_IDS[14],
		payload: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/device_status_update", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: DeviceInfoApi response", {
					API_IDS: API_IDS[14],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("DeviceInfoApi API", error);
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
	log.sys("SEND API_ID: Data: Temperature_connect_status_Api payload", {
		API_IDS: API_IDS[15],
		data2: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/device_tmp_sts_update", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: Temperature_connect_status_Api response", {
					API_IDS: API_IDS[15],
					data: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("Temperature_connect_status_Api API", error);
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
			.post(APP_CONFIG.BASEURL1 + "periodic/periodic_data_update", Static_Data, config)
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
	log.sys("SEND API_ID: Data: setDeviceConDisAPI payload", {
		API_IDS: API_IDS[25],
		data2: JSON.stringify(Static_Data),
	});
	return trackPromise(
		httpClient
			.post(
				APP_CONFIG.BASEURL + "device_Maintainance/device_connection_Update",
				Static_Data,
				config,
			)
			.then((response) => {
				log.sys("RECV API_ID: Data: setDeviceConDisAPI response", {
					API_IDS: API_IDS[25],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("setDeviceConDisAPI API", error);
				return error;
			}),
	);
};

export const certVersCompare = (Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: certVersCompare API call", API_IDS[35]);
	return trackPromise(
		httpClient
			.request({
				responseType: "json",
				url: APP_CONFIG.BASEURL_COMMON + "cert/certCompare",
				method: "get",
				headers: {
					"Content-Type": "application/octet-streamg",
				},
			})
			.then(async (response) => {
				log.sys("RECV API_ID: Data: certVersCompare API response", {
					API_IDS: API_IDS[35],
					data2: JSON.stringify(response.request._response),
				});
				return response.request._response;
			})
			.catch((err) => {
				log.err("certVersCompare API", err);
			}),
	);
};

export const updateDeviceBasedOnIdAPI = (payload, Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: updateDeviceBasedOnIdAPI payload", {
		API_IDS: API_IDS[16],
		data2: JSON.stringify(payload),
	});
	return trackPromise(
		httpClient
			.post(APP_CONFIG.BASEURL + "devices/updateDeviceBasedOnId", payload, config)
			.then((response) => {
				log.sys("RECV API_ID: Data: updateDeviceBasedOnIdAPI response", {
					API_IDS: API_IDS[16],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("updateDeviceBasedOnIdAPI API", error);
				throw error;
			}),
	);
};

export const codepush_api_version = (Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: codepush_api_version", API_IDS[16]);
	return trackPromise(
		httpClient
			.get(
				`https://ftp.iinvsys.com:8443/core1/status/get_codepushList?product_type=${PRODUCT_TYPE}`,
				config,
			)
			.then((response) => {
				log.sys("RECV API_ID: Data: codepush_api_version response", {
					API_IDS: API_IDS[16],
					data2: JSON.stringify(response?.data),
				});
				return response?.data;
			})
			.catch((error) => {
				log.err("codepush_api_version API", error);
				throw error;
			}),
	);
};
