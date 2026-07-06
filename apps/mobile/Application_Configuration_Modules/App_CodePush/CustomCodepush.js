import hotUpdate from "react-native-ota-hot-update";
import { Platform } from "react-native";
import ReactNativeBlobUtil from "react-native-blob-util";
import { useEffect, useRef } from "react";
import { codepush_api_version } from "../api/auth/http_api";
import { saveConsole, appEventEmitter, APP_CONFIG } from "@packages/shared";
import DeviceInfo from "react-native-device-info";

export const CustomCodepush = () => {
	const pendingUpdate = useRef(null);
	const isUpdating = useRef(false);

	useEffect(() => {
		onCheckVersion();

		const handleUpdatePress = () => {
			if (pendingUpdate.current && !isUpdating.current) {
				isUpdating.current = true;
				startUpdate(pendingUpdate.current.url, pendingUpdate.current.version);
			}
		};
		const handleCheckNow = () => {
			if (pendingUpdate.current) {
				appEventEmitter.emit("OTA_UPDATE_AVAILABLE");
			}
		};

		appEventEmitter.on("TRIGGER_OTA_UPDATE", handleUpdatePress);
		appEventEmitter.on("OTA_CHECK_NOW", handleCheckNow);
		return () => {
			appEventEmitter.off("TRIGGER_OTA_UPDATE", handleUpdatePress);
			appEventEmitter.off("OTA_CHECK_NOW", handleCheckNow);
		};
	}, []);

	const startUpdate = async (url, version) => {
		appEventEmitter.emit("OTA_UPDATE_PROGRESS", { percent: 0 });

		hotUpdate.downloadBundleUri(ReactNativeBlobUtil, url, version, {
			progress: (received, total) => {
				const percent = total > 0 ? Math.round((received / total) * 100) : 0;
				appEventEmitter.emit("OTA_UPDATE_PROGRESS", { percent });
			},
			updateSuccess: () => {
				saveConsole("app ota updated successfully");
				isUpdating.current = false;
				appEventEmitter.emit("OTA_UPDATE_PROGRESS", { percent: 100, done: true });
			},
			updateFail: (message) => {
				saveConsole("app ota update failed", message);
				isUpdating.current = false;
				appEventEmitter.emit("OTA_UPDATE_PROGRESS", { percent: 0, failed: true });
			},
			restartAfterInstall: true,
		});
	};

	const getCurrentVersion = () => {
		let version = DeviceInfo.getVersion();
		return Number(version.replace(/\./g, ""));
	};

	const onCheckVersion = () => {
		codepush_api_version(1000)
			.then(async (data) => {
				if (data?.status == "success") {
					const result = data.history;
					const currentVersion = getCurrentVersion() || (await hotUpdate.getCurrentVersion());
					if (result?.latest_version > currentVersion) {
						let file_URL =
							Platform.OS === "ios" ? result?.uploaded_path?.ios : result?.uploaded_path?.android;
						if (file_URL) {
							let SUB_URL = "codepush/download_bundle";
							let Frame_URL = `${APP_CONFIG.FILE_SERVICE}/${SUB_URL}?url=${file_URL}`;
							// let Frame_URL = `http://192.168.15.71:55523/codepush/download_bundle?url=${file_URL}`;
							pendingUpdate.current = { url: Frame_URL, version: result.latest_version };
							appEventEmitter.emit("OTA_UPDATE_AVAILABLE");
						}
					}
				}
			})
			.catch((err) => saveConsole("ota check failed", err));
	};

	return null;
};
