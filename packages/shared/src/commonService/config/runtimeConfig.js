export let BASEURL = "";
export let BASEURL_COMMON = "";
export let BASEURL1 = "";
export let APPLOGS = "";
export let MANUAL_URL = "";
export let FILE_SERVICE = "";
export let SOCKET_IO_FALSE = "";
export let SOCKET_IO_TRUE = "";
export let SERVER_PROVISIONING = "";
export let CONSOLE = true;
export let SRV_TYP = 1;

export const setRuntimeConfig = (config = {}) => {
	BASEURL = config.BASEURL || "";
	BASEURL_COMMON = config.BASEURL_COMMON || "";
	BASEURL1 = config.BASEURL1 || "";
	APPLOGS = config.APP_LOG_URL || "";
	MANUAL_URL = config.MANUAL_URL || "";
	FILE_SERVICE = config.FILE_SERVICE || "";
	SOCKET_IO_FALSE = config.SOCKET_IO_FALSE || "";
	SOCKET_IO_TRUE = config.SOCKET_IO_TRUE || "";
	SERVER_PROVISIONING = config.SERVER_PROVISIONING || "";
	CONSOLE = config.CONSOLE !== undefined ? config.CONSOLE : true;
	SRV_TYP = config.srv_typ ?? 1;
};
