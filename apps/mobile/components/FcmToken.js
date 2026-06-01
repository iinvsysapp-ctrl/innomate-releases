import messaging from "@react-native-firebase/messaging"; // firebase messaging module
import { MODULE_NUMBER, getAsyncStorage, setAsyncStorage, } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import { } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { handleNotificationTap, handleNotifyAction } from "../helper/notificationHandler";
import { log } from "@packages/shared";

/* handling notifications events -
1. The app is in the background state.
2. The app is in the exit state.
*/
export const NotificationHandler = () => {
	messaging().onMessage(async (remoteMessage) => {
		try {
			log.sys("A new FCM message arrived", remoteMessage);
			handleNotifyAction(remoteMessage);
			// handleNotificationTap(remoteMessage);
		} catch (error) {
			log.err("onMessage", error);
		}
	});
	messaging().setBackgroundMessageHandler(async (remoteMessage) => {});
	messaging().onNotificationOpenedApp((remoteMessage) => {
		log.sys("onNotificationOpenedApp", remoteMessage);

		handleNotificationTap(remoteMessage);
	});
	messaging()
		.getInitialNotification()
		.then(
			(remoteMessage) => {
				try {
					if (remoteMessage) {
						log.sys("Notification caused app to open from quit state", remoteMessage);

						handleNotificationTap(remoteMessage);
					}
				} catch (error) {
					log.err("getInitialNotification", error);
				}
			},
			(err) => {
				log.sys("NotificationHandler failure response", err);
			}
		)
		.catch((error) => {
			log.err("NotificationHandler catch failure", error);
		});
	messaging().setBackgroundMessageHandler(async (remoteMessage) => {
		try {
			log.sys("Message handled in the background", remoteMessage);
			console.log(JSON.stringify(remoteMessage?.notification));
			handleNotifyAction(remoteMessage);
		} catch (error) {
			log.err("setBackgroundMessageHandler", error);
		}
	});
};

/* To grab the FCM token of the user’s app with React Native, we can use Firebase’s getToken() function, which is available in the @react-native-firebase/messaging package. */
export const getFCMToken = async () => {
	try {
		const token = await messaging().getToken();
		log.sys("FCM-TOKEN Created", token);
		log.sys("FCM-TOKEN Type", typeof token);
		_storeFCMTokenLocally(token); //func call to store fcm-token locally
	} catch (e) {
		log.err("getFCMToken", e);
	}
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
		log.sys("Stored FCM-TOKEN Locally Success", token);
	} catch (error) {
		// Error saving data
		log.err("Saving FCM-TOKEN Locally", error);
	}
};

/* Function to Retrieve FCM-TOKEN locally using AsyncStorage */
export const _retrieveFCMTokenLocally = async () => {
	try {
		const pushNotifyToken = await getAsyncStorage("pushNotifyToken", MODULE_NUMBER[6] + "12");
		if (pushNotifyToken !== null) {
			// We have token!!
			log.sys("Retrieved FCM-TOKEN Locally Success", pushNotifyToken);
			return pushNotifyToken;
		} else {
			log.sys("No FCM-TOKEN found");
			return null;
		}
	} catch (error) {
		// Error retrieving token
		log.err("Retrieving FCM-TOKEN", error);
		return null;
	}
};
