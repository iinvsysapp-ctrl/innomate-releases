import { APP_CONFIG } from "../config/appConfig";
console.warn("APP_CONFIG in BASE_URL", APP_CONFIG);

// Core API
export const BASEURL = APP_CONFIG.BASEURL; // e.g. /core1/spl/
export const BASEURL_COMMON = APP_CONFIG.BASEURL_COMMON; // e.g. /core1/
export const BASEURL1 = APP_CONFIG.BASEURL1; // analytics API

// Utility URLs
export const APPLOGS = APP_CONFIG.APP_LOG_URL;
export const MANUAL_URL = APP_CONFIG.MANUAL_URL;
export const FILE_SERVICE = APP_CONFIG.FILE_SERVICE; // file-access service

// Socket / Provisioning
export const SOCKET_IO_FALSE = APP_CONFIG.SOCKET_IO_FALSE;
export const SOCKET_IO_TRUE = APP_CONFIG.SOCKET_IO_TRUE;
export const SERVER_PROVISIONING = APP_CONFIG.SERVER_PROVISIONING;

// Misc flags
export const CONSOLE = APP_CONFIG.CONSOLE; // whether console.log is active
export const API = true; // true → hit server; false → mock
export const SRV_TYP = APP_CONFIG.srv_typ; // 0=dev 1=stage 2=prod 3=cloud
