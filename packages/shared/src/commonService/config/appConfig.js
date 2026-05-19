import { storage } from "../storage";
import { ENV } from "./env";
import { APP_CONFIG_BOOTSTRAP_GLOBAL_KEY, APP_CONFIG_DATA_KEY } from "./appConfigKeys";

const LONG_RUN_STATUS = ENV.LONG_RUN === true || ENV.LONG_RUN === "true";

const DEFAULT_ENV_MODE = "STAGING";
const ENV_MODE = DEFAULT_ENV_MODE;

const CONFIG_MAP = {
	STAGING: {
		CONSOLE: true,
		BASEURL: ENV.STAGE_CORE_API_URL,
		BASEURL1: ENV.STAGE_ANALYTICS_API_URL,
		SOCKET_IO_FALSE: ENV.STAGE_SOCKET_IO_ADDRESS_FALSE,
		SOCKET_IO_TRUE: ENV.STAGE_SOCKET_IO_ADDRESS_TRUE,
		SERVER_PROVISIONING: ENV.STAGE_SERVER_PROVISIONING,
		BASEURL_COMMON: ENV.STAGE_CORE_API_URL_COMMON,
		APP_LOG_URL: ENV.STAGE_CORE_LOG_URL,
		MANUAL_URL: ENV.STAGE_CORE_MANUAL_URL,
		srv_typ: 1,
		LONG_RUN: LONG_RUN_STATUS,
		FILE_SERVICE: ENV.STAGE_FILE_ACCESS_SERVICE_URL,
		ENV_MODE: ENV_MODE,
	},

	DEVELOPMENT: {
		CONSOLE: true,
		BASEURL: ENV.DEV_CORE_API_URL,
		BASEURL1: ENV.DEV_ANALYTICS_API_URL,
		SOCKET_IO_FALSE: ENV.DEV_SOCKET_IO_ADDRESS_FALSE,
		SOCKET_IO_TRUE: ENV.DEV_SOCKET_IO_ADDRESS_TRUE,
		SERVER_PROVISIONING: ENV.DEV_SERVER_PROVISIONING,
		BASEURL_COMMON: ENV.DEV_CORE_API_URL_COMMON,
		APP_LOG_URL: ENV.DEV_CORE_LOG_URL,
		MANUAL_URL: ENV.DEV_CORE_MANUAL_URL,
		srv_typ: 0,
		LONG_RUN: LONG_RUN_STATUS,
		FILE_SERVICE: ENV.DEV_FILE_ACCESS_SERVICE_URL,
		ENV_MODE: ENV_MODE,
	},

	PRODUCTION: {
		CONSOLE: true,
		BASEURL: ENV.PROD_CORE_API_URL,
		BASEURL1: ENV.PROD_ANALYTICS_API_URL,
		SOCKET_IO_FALSE: ENV.PROD_SOCKET_IO_ADDRESS_FALSE,
		SOCKET_IO_TRUE: ENV.PROD_SOCKET_IO_ADDRESS_TRUE,
		SERVER_PROVISIONING: ENV.PROD_SERVER_PROVISIONING,
		BASEURL_COMMON: ENV.PROD_CORE_API_URL_COMMON,
		APP_LOG_URL: ENV.PROD_CORE_LOG_URL,
		MANUAL_URL: ENV.PROD_CORE_MANUAL_URL,
		srv_typ: 2,
		LONG_RUN: LONG_RUN_STATUS,
		FILE_SERVICE: ENV.PROD_CORE_API_URL_COMMON_CODEPUSH,
		ENV_MODE: ENV_MODE,
	},
	CLOUD: {
		CONSOLE: true,
		BASEURL: ENV.CLOUD_CORE_API_URL,
		BASEURL1: ENV.CLOUD_ANALYTICS_API_URL,
		SOCKET_IO_FALSE: ENV.CLOUD_SOCKET_IO_ADDRESS_FALSE,
		SOCKET_IO_TRUE: ENV.CLOUD_SOCKET_IO_ADDRESS_TRUE,
		SERVER_PROVISIONING: ENV.CLOUD_SERVER_PROVISIONING,
		BASEURL_COMMON: ENV.CLOUD_CORE_API_URL_COMMON,
		APP_LOG_URL: ENV.CLOUD_CORE_LOG_URL,
		MANUAL_URL: ENV.CLOUD_CORE_MANUAL_URL,
		srv_typ: 2,
		LONG_RUN: LONG_RUN_STATUS,
		FILE_SERVICE: ENV.CLOUD_FILE_ACCESS_SERVICE_URL,
		ENV_MODE: ENV_MODE,
	},
};

const FALLBACK_CONFIG = CONFIG_MAP[ENV_MODE] || CONFIG_MAP.DEVELOPMENT;

export const APP_CONFIG = { ...FALLBACK_CONFIG };

const normalizeBootstrapConfig = (data) => {
	if (!data) return null;
	if (typeof data === "string") {
		try {
			return JSON.parse(data);
		} catch (error) {
			console.error("Error parsing app_config", error);
			return null;
		}
	}
	return data;
};

const applyStoredConfig = (res) => {
	const config = normalizeBootstrapConfig(res);
	if (!config) return false;
	Object.assign(APP_CONFIG, {
		BASEURL: config?.VITE_STAGE_CORE_API_URL,
		BASEURL1: config?.VITE_STAGE_ANALYTICS_API_URL,
		CONSOLE: true,
		SOCKET_IO_FALSE: config?.VITE_STAGE_SOCKET_IO_ADDRESS_FALSE,
		SOCKET_IO_TRUE: config?.VITE_STAGE_SOCKET_IO_ADDRESS_TRUE,
		SERVER_PROVISIONING: config?.VITE_STAGE_SERVER_PROVISIONING,
		BASEURL_COMMON: config?.VITE_STAGE_CORE_API_URL_COMMON,
		APP_LOG_URL: config?.VITE_STAGE_CORE_LOG_URL,
		MANUAL_URL: config?.VITE_STAGE_CORE_MANUAL_URL,
		FILE_SERVICE: config?.VITE_STAGE_FILE_ACCESS_SERVICE_URL,
		ENV_MODE: config?.env || APP_CONFIG.ENV_MODE,
	});
	return true;
};

/** Apply setup-link / stored config at runtime (e.g. onboarding). Also updates global bootstrap cache. */
export const applyAppConfigData = (data) => {
	const config = normalizeBootstrapConfig(data);
	if (!config) return false;
	globalThis[APP_CONFIG_BOOTSTRAP_GLOBAL_KEY] = config;
	return applyStoredConfig(config);
};

// Synchronous bootstrap before base_url / communicationConfig snapshot values.
const didSyncBootstrap = applyStoredConfig(globalThis[APP_CONFIG_BOOTSTRAP_GLOBAL_KEY]);

const logAppConfig = () => {
	if (APP_CONFIG?.CONSOLE === true) {
		console.error("APP_CONFIG", JSON.stringify(APP_CONFIG));
	}

	if (!CONFIG_MAP[ENV_MODE]) {
		console.warn(`Unknown ENV_MODE "${ENV_MODE}", fallback to DEVELOPMENT`);
	}
};

if (!didSyncBootstrap) {
	storage
		.getItem(APP_CONFIG_DATA_KEY)
		.then((res) => {
			applyStoredConfig(res);
			logAppConfig();
		})
		.catch((err) => {
			console.error("Error fetching APP_CONFIG from storage", err);
			logAppConfig();
		});
} else {
	logAppConfig();
}
