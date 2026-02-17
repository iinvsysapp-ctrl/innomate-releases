import NetInfo from "@react-native-community/netinfo";
import { saveConsole } from "../../applicationLog/console";

export var internetState = false;
export const networkListner = () => {
 unsubscribe = NetInfo.addEventListener((state) => {
  saveConsole("network state", state.isInternetReachable, state);
  internetState = state.isInternetReachable;
 });
};
