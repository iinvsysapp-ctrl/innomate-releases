/**
 * @param {object} config   raw decoded link payload
 * @param {object} fallback { ENV_MODE, srv_typ } used when the payload omits them
 */
export const normalizeAppConfigData = (config = {}) => {
	return {
		ENV_MODE: config?.ENV_MODE || "STAGING",
		BASEURL: config?.BASEURL || config?.VITE_ONPREMISE_CORE_API_URL,
		BASEURL1: config?.BASEURL1 || config?.VITE_ONPREMISE_ANALYTICS_API_URL,
		SOCKET_IO_FALSE: config?.SOCKET_IO_FALSE || config?.VITE_ONPREMISE_SOCKET_IO_ADDRESS_FALSE,
		SOCKET_IO_TRUE: config?.SOCKET_IO_TRUE || config?.VITE_ONPREMISE_SOCKET_IO_ADDRESS_TRUE,
		SERVER_PROVISIONING:
			config?.SERVER_PROVISIONING || config?.VITE_ONPREMISE_SERVER_PROVISIONING,
		BASEURL_COMMON: config?.BASEURL_COMMON || config?.VITE_ONPREMISE_CORE_API_URL_COMMON,
		APP_LOG_URL: config?.APP_LOG_URL || config?.VITE_ONPREMISE_CORE_LOG_URL,
		MANUAL_URL: config?.MANUAL_URL || config?.VITE_ONPREMISE_CORE_MANUAL_URL,
		FILE_SERVICE: config?.FILE_SERVICE || config?.VITE_ONPREMISE_FILE_ACCESS_SERVICE_URL,
		srv_typ: config?.srv_typ ?? 1,
	};
};

export const resolveStoredOnPremiseConfig = (stored) =>
	stored && stored.address ? buildOnPremiseConfig(stored) : stored;

export const buildOnPremiseConfig = (payload = {}) => {
	const host = payload.address || "";
	const { apiPort, devicePort } = payload;
	const httpsBase = `https://${host}:${apiPort}`;

	return {
		BASEURL: `${httpsBase}/core1/spl/`,
		BASEURL1: `${httpsBase}/analytical1/spl/`,
		SERVER_PROVISIONING: `wss://${host}:${devicePort}`,
		SOCKET_IO_FALSE: `${httpsBase}/false`,
		SOCKET_IO_TRUE: `${httpsBase}/true`,
		BASEURL_COMMON: `${httpsBase}/core1/`,
		APP_LOG_URL: `${httpsBase}/core1/applogs/upload`,
		MANUAL_URL: `${httpsBase}/core1/manual/download?file_name=`,
		FILE_SERVICE: `${httpsBase}/`,
		ENV_MODE: "ONPREMISE",
		srv_typ: payload.serverType != null ? Number(payload.serverType) : undefined,
	};
};
