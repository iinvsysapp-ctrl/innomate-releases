import { Linking, Platform } from "react-native";
import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { APP_CONFIG, log, setShowUpdateScreen, store } from "@packages/shared";
import SpInAppUpdates, { IAUUpdateKind } from "sp-react-native-in-app-updates";
import DeviceInfo from "react-native-device-info";
import VersionCheck from "react-native-version-check";
import semver from "semver";
const AndroidUpdate = async (inAppUpdates) => {
	try {
		await inAppUpdates.startUpdate({
			updateType: IAUUpdateKind.IMMEDIATE,
		});
		const result = await inAppUpdates.checkNeedsUpdate();
		log.sys("UPDATE RESULT", result);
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
			log.err("checking for updates after cancellation", checkError);
		}
	}
};

export const checkForUpdates = async () => {
	log.sys("CHECKING FOR APP UPDATES...");
	if (!APP_CONFIG.CONSOLE) {
		if (Platform.OS == "android") {
			const inAppUpdates = new SpInAppUpdates(true);
			try {
				const result = await inAppUpdates.checkNeedsUpdate();
				log.sys("INITIAL UPDATE CHECK", result);
				// if (result.shouldUpdate) {
				if (result && result.shouldUpdate) {
					AndroidUpdate(inAppUpdates);
				}
			} catch (error) {
				log.err("CHECK FOR UPDATES", error);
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
			} catch (error) {
				log.err("iOS version check", error);
			}
		}
	}
};

export const openAppStore = async () => {
	const appStoreUrl = await VersionCheck.getAppStoreUrl({
		appID: "6748644192",
		//  APPLICATION_NAME == "service_person" ? APP_ID_IOS.SERVICE_PERSON : APP_ID_IOS.CUSTOMER,
	});
	if (appStoreUrl) {
		try {
			await Linking.openURL(appStoreUrl);
		} catch (error) {
			log.err("openAppStore", error);
		}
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
		try {
			await Linking.openURL(playStoreUrl);
		} catch (error) {
			log.err("openPlayStore", error);
		}
	}
};
