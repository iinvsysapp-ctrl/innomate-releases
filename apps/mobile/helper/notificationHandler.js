import { setShareScreen, storage, store } from "@packages/shared";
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

	const { content, notifyType, user, ...params } = remoteMessage.data;
	console.error(JSON.stringify(remoteMessage?.data));
	if (
		content == "Firmware update is available for your device." ||
		notifyType == 10 ||
		"Firmware Update Available"
	)
		navigate("Notification", { ...params, tab: "Devices" });
};
