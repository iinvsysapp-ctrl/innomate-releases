import { Linking, Platform } from "react-native";
import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { APP_CONFIG } from "../constants";
import { store } from "../Redux_Architecture/store";
import SpInAppUpdates, { IAUUpdateKind } from "sp-react-native-in-app-updates";
import DeviceInfo from "react-native-device-info";
import VersionCheck from "react-native-version-check";
import semver from "semver";
import RNExitApp from "react-native-exit-app";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import { setShowUpdateScreen } from "@packages/shared/src/redux/slice/ui_slice";

const AndroidUpdate = async (inAppUpdates) => {
	try {
		await inAppUpdates.startUpdate({
			updateType: IAUUpdateKind.IMMEDIATE,
		});
		const result = await inAppUpdates.checkNeedsUpdate();
		saveConsole("UPDATE RESULT:", result);
		if (result?.shouldUpdate) {
			DialogService.show({
				model: 3,
				title: Globalstrings.update_required,
				desc: Globalstrings.app_update_must_descrip,
				but1Text: Globalstrings.cancel,
				but2Text: Globalstrings.update,
				but1Func: () => {
					// store.dispatch(showUpdateScreen());
					store.dispatch(setShowUpdateScreen(true));
				},
				but2Func: () => AndroidUpdate(inAppUpdates),
			});
		}
	} catch (error) {
		try {
			const result = await inAppUpdates.checkNeedsUpdate();
			if (result && result.shouldUpdate) {
				DialogService.show({
					model: 3,
					title: Globalstrings.update_required,
					desc: Globalstrings.app_update_must_descrip,
					but1Text: Globalstrings.cancel,
					but2Text: Globalstrings.update,
					but1Func: () => {
						store.dispatch(setShowUpdateScreen(true));
					},
					but2Func: () => AndroidUpdate(inAppUpdates),
				});
			}
		} catch (checkError) {
			saveConsole("Error checking for updates after cancellation:", checkError);
		}
	}
};

export const checkForUpdates = async () => {
	saveConsole("CHECKING FOR APP UPDATES...");
	if (!APP_CONFIG.CONSOLE) {
		if (Platform.OS == "android") {
			const inAppUpdates = new SpInAppUpdates(true);
			try {
				const result = await inAppUpdates.checkNeedsUpdate();
				saveConsole("INITIAL UPDATE CHECK:", result);
				// if (result.shouldUpdate) {
				if (result && result.shouldUpdate) {
					AndroidUpdate(inAppUpdates);
				}
			} catch (error) {
				saveConsole("CHECK FOR UPDATES ERROR:", error);
			}
		} else {
			try {
				const currentVersion = DeviceInfo.getVersion();
				const latestVersion = await VersionCheck.getLatestVersion();
				if (semver.lt(currentVersion, latestVersion)) {
					DialogService.show({
						model: 3,
						title: Globalstrings.update_required,
						desc: Globalstrings.app_update_must_descrip,
						but1Text: Globalstrings.cancel,
						but2Text: Globalstrings.update,
						but1Func: () => {
							store.dispatch(setShowUpdateScreen(true));
						},
						but2Func: openAppStore,
					});
				}
			} catch (error) {}
		}
	}
};

export const openAppStore = async () => {
	const appStoreUrl = await VersionCheck.getAppStoreUrl({
		appID: "6748644192",
		//  APPLICATION_NAME == "service_person" ? APP_ID_IOS.SERVICE_PERSON : APP_ID_IOS.CUSTOMER,
	});
	if (appStoreUrl) {
		Linking.openURL(appStoreUrl);
	}
};

export const openPlayStore = async () => {
	const playStoreUrl = await VersionCheck.getPlayStoreUrl({
		packageName:
			//    APPLICATION_NAME === "service_person"
			//     ? "com.iinvsys.connectsei_proserv_2"
			// :
			"com.iinvsys.caazasmart",
	});
	if (playStoreUrl) {
		Linking.openURL(playStoreUrl);
	}
};
