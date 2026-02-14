import { Linking, BackHandler, Platform, Alert } from "react-native";
import Globalstrings from "../Localisation/Localisation";
import LocalStrings from "../../config/localization";
import DeviceInfo from "react-native-device-info";
import { appUpdate } from "../api/auth/http_api";
import { APP_IDENTIFIER, PRODUCT_TYPE, ios_AppLink } from "../../constants";
import { saveConsole } from "../applicationLog/console";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
import DialogService from "../Component_Layer/DialogBox/popUpClass";
// import { Alert } from "react-native";

/**
 *
 * @param {*} isforceUpdate
 * `forceUpdateAlert` - boolean for force update
 * Displays the popup if version updates availave
 */
export const UpdateAvailableAlert = (isforceUpdate) => {
 saveConsole(
  LOG_TYPE[0],
  CONSOLE_MODE[6],
  MODULE_NUMBER[15] + "3",
  `Data: UpdateAvailableAlert isforceUpdate ${isforceUpdate}`
 );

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
 saveConsole(
  LOG_TYPE[0],
  CONSOLE_MODE[6],
  MODULE_NUMBER[15] + "1",
  `update available check function called`
 );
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
         saveConsole(
          LOG_TYPE[0],
          CONSOLE_MODE[6],
          MODULE_NUMBER[15] + "4",
          `Data: UpdateAvailableAlert Promise func return ${res}`
         );
         resolve(true);
        })
        .catch((err) => {
         resolve(true);
        });
      } else if (temp == "force update") {
       UpdateAvailableAlert(true)
        .then((res) => {
         saveConsole(
          LOG_TYPE[0],
          CONSOLE_MODE[6],
          MODULE_NUMBER[15] + "5",
          `Data: UpdateAvailableAlert Promise func return ${res}`
         );
         resolve(true);
        })
        .catch((err) => {
         resolve(true);
        });
      } else if (temp == "no update") {
       saveConsole(
        LOG_TYPE[0],
        CONSOLE_MODE[6],
        MODULE_NUMBER[15] + "6",
        `Data: No App Version Update Available`
       );
       resolve(true);
      }
     } else {
      resolve(true);
      saveConsole(
       LOG_TYPE[0],
       CONSOLE_MODE[6],
       MODULE_NUMBER[15] + "7",
       `Data: App Version Check API failed response ${response?.status}`
      );
     }
    } else {
     resolve(true);
    }
   })
   .catch((error) => {
    resolve(true);
    saveConsole(
     LOG_TYPE[2],
     CONSOLE_MODE[6],
     MODULE_NUMBER[15] + "8",
     `Data: get_App_Update_Available_Check func error  ${error}`
    );
   });
 });
};
