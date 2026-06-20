/**
 * @param {object} config   raw decoded link payload
 * @param {object} fallback { ENV_MODE, srv_typ } used when the payload omits them
 */
export const normalizeAppConfigData = (config = {}, fallback = {}) => {
	return {
		...config,
		ENV_MODE: config.ENV_MODE || "STAGING",
		BASEURL: config.VITE_STAGE_CORE_API_URL || config.BASEURL,
		BASEURL1: config.VITE_STAGE_ANALYTICS_API_URL || config.BASEURL1,
		SOCKET_IO_FALSE: config.VITE_STAGE_SOCKET_IO_ADDRESS_FALSE || config.SOCKET_IO_FALSE,
		SOCKET_IO_TRUE: config.VITE_STAGE_SOCKET_IO_ADDRESS_TRUE || config.SOCKET_IO_TRUE,
		SERVER_PROVISIONING: config.VITE_STAGE_SERVER_PROVISIONING || config.SERVER_PROVISIONING,
		BASEURL_COMMON: config.VITE_STAGE_CORE_API_URL_COMMON || config.BASEURL_COMMON,
		APP_LOG_URL: config.VITE_STAGE_CORE_LOG_URL || config.APP_LOG_URL,
		MANUAL_URL: config.VITE_STAGE_CORE_MANUAL_URL || config.MANUAL_URL,
		FILE_SERVICE: config.VITE_STAGE_FILE_ACCESS_SERVICE_URL || config.FILE_SERVICE,
		srv_typ: config.srv_typ ?? fallback.srv_typ ?? 1,
	};
};
