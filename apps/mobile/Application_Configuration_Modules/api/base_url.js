import { APP_CONFIG } from "@packages/shared";
// export const BASEURL = "http://162.216.141.68:55558/"; // core_api
// export const BASEURL1 = "http://162.216.141.68:55560/"; // analytics_api
console.log("APP_CONFIG.BASEURL===========-=-====>", APP_CONFIG);
export const APPLOGS = APP_CONFIG.APP_LOG_URL; // applog_api
// export const CORE = "http://162.216.141.68/core/"; //engnix
export const CONSOLE = APP_CONFIG.CONSOLE; //console save option
// export const BASEURL = "http://192.168.10.111:55531/sac/"; // core_api
// export const BASEURL_COMMON = "http://192.168.10.111:55531/"; // core_api
// export const BASEURL1 = "http://192.168.10.111:55537/sac/"; // analytics_api
//  export const BASEURL = "http://103.109.44.52:55558/"; // core_api
//  export const BASEURL1 = "http://103.109.44.52:55560/"; // analytics_api

// export const BASEURL = "http://192.168.10.208/core/"; // core_api
// export const BASEURL1 = "http://162.216.141.68/analytical_api/"; // analytics_api

// export const BASEURL = "https://ftp.iinvsys.com/core/"; // core_api
// export const BASEURL1 = "https://ftp.iinvsys.com/analytical_api/"; // analytics_api
export const BASEURL = APP_CONFIG.BASEURL; // core_api
export const BASEURL_COMMON = APP_CONFIG.BASEURL_COMMON; // core_api
export const BASEURL1 = APP_CONFIG.BASEURL1; // analytics_api

export const API = true; //if true API will hit Server else it will not
