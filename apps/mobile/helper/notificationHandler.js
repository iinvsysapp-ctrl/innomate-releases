import messaging from "@react-native-firebase/messaging";
import {
	saveConsole,
	setShareScreen,
	storage,
	store,
	tabForNotifyType,
} from "@packages/shared";
import { navigate } from "../components/navigationService";

const shareRemoveViaNotify = async () => {
	const profileInfo = store.getState().user_state?.profileInfo;
	let nextUserData = {
		user_name: profileInfo?.username,
		image: profileInfo?.profile_img,
		user_id: profileInfo?._id,
		type: [],
	};
	const ownerPayload = { ...nextUserData, isSharedScreen: false };
	store.dispatch(setShareScreen(ownerPayload));
	await storage.setItem("SCREEN_SHARED", JSON.stringify(ownerPayload));
};

export const handleNotifyAction = async (remoteMessage) => {
	console.log(JSON.stringify(remoteMessage?.data), "handleNotifyAction============>");
	if (!remoteMessage?.data) return;

	const { notifyType, user, ...params } = remoteMessage?.data;
	switch (notifyType) {
		case "Shared Access Revoked":
			shareRemoveViaNotify();
			break;
		default:
			break;
	}
};

export const handleNotificationTap = async (remoteMessage) => {
	if (!remoteMessage?.data) return;
	const { notifyType } = remoteMessage.data;

	const tab = tabForNotifyType(notifyType);
	if (tab) {
		navigate("Notification", { ...remoteMessage.data, tab });
	} else {
		navigate("initalScreen", { screen: "DashBoard" });
	}
};

export const getNotificationToken = async () => {
	try {
		const token =
			(await Promise.race([
				messaging()
					.getToken()
					.catch(() => ""),
				new Promise((r) => setTimeout(() => r(""), 4000)),
			])) || "";
		if (token) {
			return token;
		}
	} catch (e) {
		saveConsole("getNotificationToken", e);
	}
	return "";
};
