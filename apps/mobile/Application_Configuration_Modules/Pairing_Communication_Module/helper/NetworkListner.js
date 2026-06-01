import { log } from "@packages/shared";
import NetInfo from "@react-native-community/netinfo";
export var internetState = false;
export const networkListner = () => {
	unsubscribe = NetInfo.addEventListener((state) => {
		log.sys("network state", { isInternetReachable: state.isInternetReachable, state: state });
		internetState = state.isInternetReachable;
	});
};
