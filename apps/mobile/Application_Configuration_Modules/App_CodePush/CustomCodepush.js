import hotUpdate from "react-native-ota-hot-update";
import { Platform } from "react-native";
import ReactNativeBlobUtil from "react-native-blob-util";
import { useEffect } from "react";
import { codepush_api_version } from "../api/auth/http_api";
import { log } from "@packages/shared";
import { APP_CONFIG } from "../../constants";
import DeviceInfo from "react-native-device-info";

/**
 * @returns {JSX.Element} CustomCodepush component that checks for updates and applies them.
 */
export const CustomCodepush = () => {
	useEffect(() => {
		onCheckVersion();
	}, []);

	/**
	 * Downloads the bundle from the given URL and applies it.
	 *
	 * @param {string} url - The URL of the bundle to download.
	 * @param {string} version - The version of the bundle.
	 */
	const startUpdate = async (url, version) => {
		hotUpdate.downloadBundleUri(ReactNativeBlobUtil, url, version, {
			updateSuccess: () => {
				log.sys("app ota updated successfully");
			},
			updateFail(message) {
				log.sys("app ota update failed", message);
			},
			restartAfterInstall: false,
		});
	};

	/**
	 * Gets the current version of the app.
	 *
	 * @returns {number} The current version of the app.
	 */
	const getCurrentVersion = () => {
		let version = DeviceInfo.getVersion();
		const app_version = version.replace(/\./g, "");
		return Number(app_version);
	};

	/**
	 * Checks for updates and applies them if available.
	 */
	const onCheckVersion = () => {
		codepush_api_version(1000)
			.then(async (data) => {
				if (data?.status == "success") {
					const result = data.history;
					const currentVersion = getCurrentVersion() || (await hotUpdate.getCurrentVersion());
					if (result?.latest_version > currentVersion) {
						let file_URL =
							Platform.OS === "ios"
								? result?.uploaded_path?.ios && result?.uploaded_path?.ios
								: result?.uploaded_path?.android && result?.uploaded_path?.android;
						if (file_URL) {
							let SUB_URL = "codepush/download_bundle";
							let Frame_URL = `http://ftp.iinvsys.com:55528/${SUB_URL}?url=${file_URL}`;
							startUpdate(Frame_URL, result.latest_version);
						}
					}
				} else {
				}
			})
			.catch((err) => log.err("onCheckVersion codepush_api_version", err));
	};
};

// const rollBack = async () => {
//     const rs = await hotUpdate.rollbackToPreviousBundle();
//     if (rs) {
//      Alert.alert("Rollback success", "Restart to apply", [
//       {
//        text: "Ok",
//        onPress: () => hotUpdate.resetApp(),
//        style: "cancel"
//       }
//      ]);
//     } else {
//      Alert.alert("Oops", "No bundle to rollback", [
//       {
//        text: "cancel",
//        onPress: () => {},
//        style: "cancel"
//       }
//      ]);
//     }
//    };
