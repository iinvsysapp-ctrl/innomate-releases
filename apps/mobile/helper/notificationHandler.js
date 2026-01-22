import { navigate } from "../components/navigationService";

export const handleNotificationTap = async (remoteMessage) => {
  if (!remoteMessage?.data) return;

  const { notifyType, user, ...params } = remoteMessage.data;
  navigate("Notification", params);
  // switch (notifyType) {
  //   case "11":

  //     break;
  //   default:
  //     break;
  // }
};
