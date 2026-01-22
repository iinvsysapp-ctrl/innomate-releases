import messaging from "@react-native-firebase/messaging"; // firebase messaging module
import {
  getAsyncStorage,
  setAsyncStorage,
} from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import {
  CONSOLE_MODE,
  LOG_TYPE,
  MODULE_NUMBER,
} from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { handleNotificationTap } from "../helper/notificationHandler";

/* handling notifications events -
1. The app is in the background state.
2. The app is in the exit state.
*/
export const NotificationHandler = () => {
  messaging().onMessage(async (remoteMessage) => {
    saveConsole(
      LOG_TYPE[0],
      CONSOLE_MODE[6],
      MODULE_NUMBER[16] + "1",
      `Data: A new FCM message arrived ${JSON.stringify(remoteMessage)}`
    );

    // handleNotificationTap(remoteMessage);
  });
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {});
  messaging().onNotificationOpenedApp((remoteMessage) => {
    saveConsole(
      LOG_TYPE[0],
      CONSOLE_MODE[6],
      MODULE_NUMBER[16] + "2",
      `Data: onNotificationOpenedApp ${JSON.stringify(remoteMessage)}`
    );

    handleNotificationTap(remoteMessage);
  });
  messaging()
    .getInitialNotification()
    .then(
      (remoteMessage) => {
        if (remoteMessage) {
          saveConsole(
            LOG_TYPE[0],
            CONSOLE_MODE[6],
            MODULE_NUMBER[16] + "3",
            `Data: Notification caused app to open from quit state ${JSON.stringify(
              remoteMessage
            )}`
          );

          handleNotificationTap(remoteMessage);
        }
      },
      (err) => {
        saveConsole(
          LOG_TYPE[2],
          CONSOLE_MODE[6],
          MODULE_NUMBER[16] + "4",
          `Data: NotificationHandler failure response ${err}`
        );
      }
    )
    .catch((error) => {
      saveConsole(
        LOG_TYPE[2],
        CONSOLE_MODE[6],
        MODULE_NUMBER[16] + "5",
        `Data: NotificationHandler catch failure ${error}`
      );
    });
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    saveConsole(
      LOG_TYPE[0],
      CONSOLE_MODE[6],
      MODULE_NUMBER[16] + "6",
      `Data: Message handled in the background ${JSON.stringify(remoteMessage)}`
    );
  });
};

/* To grab the FCM token of the user’s app with React Native, we can use Firebase’s getToken() function, which is available in the @react-native-firebase/messaging package. */
export const getFCMToken = async () => {
  try {
    const token = await messaging().getToken();
    saveConsole(
      LOG_TYPE[0],
      CONSOLE_MODE[6],
      MODULE_NUMBER[16] + "7",
      `Data: FCM-TOKEN Created ${token}`
    );
    saveConsole(
      LOG_TYPE[0],
      CONSOLE_MODE[6],
      MODULE_NUMBER[16] + "8",
      `Data: FCM-TOKEN Type ${typeof token}`
    );
    _storeFCMTokenLocally(token); //func call to store fcm-token locally
  } catch (e) {}
};

/* Storing FCM-TOKEN locally using AsyncStorage */
const _storeFCMTokenLocally = async (token) => {
  try {
    await setAsyncStorage(
      ["pushNotifyToken"],
      [token],
      "storeFCMTokenLocally FcmToken.js",
      MODULE_NUMBER[16] + "9"
    );
    saveConsole(
      LOG_TYPE[0],
      CONSOLE_MODE[6],
      MODULE_NUMBER[16] + "9",
      `Data: Stored FCM-TOKEN Locally Success ${token}`
    );
  } catch (error) {
    // Error saving data
    saveConsole(
      LOG_TYPE[2],
      CONSOLE_MODE[6],
      MODULE_NUMBER[16] + "10",
      `Data: Error Saving FCM-TOKEN Locally ${error}`
    );
  }
};

/* Function to Retrieve FCM-TOKEN locally using AsyncStorage */
export const _retrieveFCMTokenLocally = async () => {
  try {
    const pushNotifyToken = await getAsyncStorage("pushNotifyToken", MODULE_NUMBER[6] + "12");
    if (pushNotifyToken !== null) {
      // We have token!!
      saveConsole(
        LOG_TYPE[0],
        CONSOLE_MODE[6],
        MODULE_NUMBER[16] + "12",
        `Data: Retrieved FCM-TOKEN Locally Success ${pushNotifyToken}`
      );
      return pushNotifyToken;
    } else {
      saveConsole(
        LOG_TYPE[0],
        CONSOLE_MODE[6],
        MODULE_NUMBER[16] + "13",
        `Data: No FCM-TOKEN found`
      );
      return null;
    }
  } catch (error) {
    // Error retrieving token
    saveConsole(
      LOG_TYPE[2],
      CONSOLE_MODE[6],
      MODULE_NUMBER[16] + "14",
      `Data: Error Retrieving FCM-TOKEN`
    );
    return null;
  }
};
