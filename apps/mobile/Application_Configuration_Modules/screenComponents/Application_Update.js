import { Linking, BackHandler, Platform, Alert } from "react-native";
import Globalstrings from "../Localisation/Localisation";
import LocalStrings from "../../config/localization";
import DeviceInfo from "react-native-device-info";
import { appUpdate } from "../api/auth/http_api";
import { APP_IDENTIFIER, PRODUCT_TYPE, ios_AppLink } from "../../constants";
import { log } from "@packages/shared";
import DialogService from "../Component_Layer/DialogBox/popUpClass";
// import { Alert } from "react-native";

/**
 *
 * @param {*} isforceUpdate
 * `forceUpdateAlert` - boolean for force update
 * Displays the popup if version updates availave
 */
export const UpdateAvailableAlert = (isforceUpdate) => {
	log.sys("UpdateAvailableAlert isforceUpdate", isforceUpdate);

	return new Promise((resolve, reject) => {
		DialogService.show({
			model: 3,
			title: Globalstrings.updateRequired,

			desc: isforceUpdate
				? LocalStrings.AnUpdateToSmartGeyserIsRequiredToContinue
				: Globalstrings.thereIsANewVersionOfTheApp,
			but1Text: !isforceUpdate ? Globalstrings.notNow : "",
			but1Func: () => {
				// props.closeUpdateAlert;
				!isforceUpdate ? resolve() : null;
			},
			but2Text: Globalstrings.update,
			but2Func: () => {
				forceAppUpdate();
				// BackHandler.exitApp();
				resolve();
			},
		});

		// Alert.alert(
		//  Globalstrings.updateRequired,
		//  isforceUpdate
		//   ? LocalStrings.AnUpdateToSmartGeyserIsRequiredToContinue
		//   : Globalstrings.thereIsANewVersionOfTheApp,
		//  [
		//   isforceUpdate
		//    ? {}
		//    : {
		//       text: Globalstrings.notNow,
		//       onPress: () => {
		//        // props.closeUpdateAlert;
		//        resolve();
		//       },
		//       style: "cancel",
		//      },
		//   {
		//    text: Globalstrings.update,
		//    onPress: () => {
		//     forceAppUpdate();
		//     // BackHandler.exitApp();
		//     resolve();
		//    },
		//   },
		//  ]
		// );
	});
};

const forceAppUpdate = () => {
	if (Platform.OS === "android") {
		Linking.openURL(`market://details?id=${APP_IDENTIFIER}`);
	} else {
		Linking.openURL(ios_AppLink);
	}
};

export const get_App_Update_Available_Check = async () => {
	log.sys("update available check function called");
	return new Promise((resolve, reject) => {
		var data = {
			app_version: DeviceInfo.getVersion(),
			product_type: PRODUCT_TYPE,
		};

		appUpdate(data)
			.then((response) => {
				if (response) {
					var temp = response?.app_update;
					if (response?.status == "success") {
						if (temp == "updates available") {
							UpdateAvailableAlert(false)
								.then((res) => {
									log.sys("UpdateAvailableAlert Promise func return", res);
									resolve(true);
								})
								.catch((err) => {
									resolve(true);
								});
						} else if (temp == "force update") {
							UpdateAvailableAlert(true)
								.then((res) => {
									log.sys("UpdateAvailableAlert Promise func return", res);
									resolve(true);
								})
								.catch((err) => {
									resolve(true);
								});
						} else if (temp == "no update") {
							log.sys("No App Version Update Available");
							resolve(true);
						}
					} else {
						resolve(true);
						log.sys("App Version Check API failed response", response?.status);
					}
				} else {
					resolve(true);
				}
			})
			.catch((error) => {
				resolve(true);
				log.err("get_App_Update_Available_Check func", error);
			});
	});
};
