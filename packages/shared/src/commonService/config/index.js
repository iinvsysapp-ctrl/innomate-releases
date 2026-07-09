export * from "./env";
export { APP_CONFIG, APP_CONFIG_STORAGE_KEY, applyAppConfigData } from "./appConfig";
export { decodeSetupLink, SETUP_LINK_SECRET_KEY } from "./linkCodec";
export {
	normalizeAppConfigData,
	buildOnPremiseConfig,
	resolveStoredOnPremiseConfig,
} from "./normalizeConfig";
