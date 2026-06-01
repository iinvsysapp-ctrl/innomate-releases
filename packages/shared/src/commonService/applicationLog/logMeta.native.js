import { Platform } from "react-native";
import DeviceInfo from "react-native-device-info";

/**
 * Session metadata for the app-log transport (native build).
 * platform → "android" | "ios"; app_version → installed app version.
 */
export const getLogMeta = () => ({
	platform: Platform.OS,
	app_version: DeviceInfo.getVersion(),
});
