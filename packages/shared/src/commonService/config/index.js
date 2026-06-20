export * from "./env";
export {
	APP_CONFIG,
	APP_CONFIG_STORAGE_KEY,
	PENDING_SETUP_STORAGE_KEY,
	applyAppConfigData,
} from "./appConfig";
export { decodeConfig, decodeSetupLink, SETUP_LINK_SECRET_KEY } from "./linkCodec";
export { normalizeAppConfigData, buildOnPremiseConfig } from "./normalizeConfig";
export {
	APPLOGS,
	BASEURL,
	BASEURL1,
	BASEURL_COMMON,
	CONSOLE,
	FILE_SERVICE,
	MANUAL_URL,
	SERVER_PROVISIONING,
	SOCKET_IO_FALSE,
	SOCKET_IO_TRUE,
	SRV_TYP,
	setRuntimeConfig,
} from "./runtimeConfig";
