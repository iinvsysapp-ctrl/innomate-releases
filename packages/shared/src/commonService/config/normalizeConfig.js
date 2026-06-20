/**
 * @param {object} config   raw decoded link payload
 * @param {object} fallback { ENV_MODE, srv_typ } used when the payload omits them
 */
export const normalizeAppConfigData = (config = {}) => {
	return {
		ENV_MODE: config?.ENV_MODE || "STAGING",
		BASEURL: config?.VITE_ONPREMISE_CORE_API_URL || config?.BASEURL,
		BASEURL1: config?.VITE_ONPREMISE_ANALYTICS_API_URL || config?.BASEURL1,
		SOCKET_IO_FALSE: config?.VITE_ONPREMISE_SOCKET_IO_ADDRESS_FALSE || config?.SOCKET_IO_FALSE,
		SOCKET_IO_TRUE: config?.VITE_ONPREMISE_SOCKET_IO_ADDRESS_TRUE || config?.SOCKET_IO_TRUE,
		SERVER_PROVISIONING:
			config?.VITE_ONPREMISE_SERVER_PROVISIONING || config?.SERVER_PROVISIONING,
		BASEURL_COMMON: config?.VITE_ONPREMISE_CORE_API_URL_COMMON || config?.BASEURL_COMMON,
		APP_LOG_URL: config?.VITE_ONPREMISE_CORE_LOG_URL || config?.APP_LOG_URL,
		MANUAL_URL: config?.VITE_ONPREMISE_CORE_MANUAL_URL || config?.MANUAL_URL,
		FILE_SERVICE: config?.VITE_ONPREMISE_FILE_ACCESS_SERVICE_URL || config?.FILE_SERVICE,
		srv_typ: config?.srv_typ ?? 1,
	};
};

export const buildOnPremiseConfig = (payload = {}) => {
	const host = payload.address || "";
	const { apiPort, devicePort } = payload;
	const httpsBase = `https://${host}:${apiPort}`;
	const httpBase = `http://${host}:${apiPort}`;

	const builtUrls = {
		VITE_ONPREMISE_CORE_API_URL: `${httpsBase}/core1/spl/`,
		VITE_ONPREMISE_ANALYTICS_API_URL: `${httpsBase}/analytical1/spl/`,
		VITE_ONPREMISE_SERVER_PROVISIONING: `wss://${host}:${devicePort}`,
		VITE_ONPREMISE_SOCKET_IO_ADDRESS_FALSE: `${httpsBase}/false`,
		VITE_ONPREMISE_SOCKET_IO_ADDRESS_TRUE: `${httpsBase}/true`,
		VITE_ONPREMISE_CORE_API_URL_COMMON: `${httpsBase}/core1/`,
		VITE_ONPREMISE_CORE_LOG_URL: `${httpBase}/applogs/upload_log`,
		VITE_ONPREMISE_CORE_MANUAL_URL: `${httpBase}/manual/download?file_name=`,
		VITE_ONPREMISE_FILE_ACCESS_SERVICE_URL: `${httpBase}/`,
	};

	return {
		...builtUrls,
		ENV_MODE: "ONPREMISE",
		srv_typ: payload.serverType != null ? Number(payload.serverType) : undefined,
	};
};
