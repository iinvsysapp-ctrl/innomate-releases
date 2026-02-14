import { BleManager } from "react-native-ble-plx";
import BleManagerAndroid from "react-native-ble-manager";
import BleManagerIos from "react-native-ble-manager-iinvsys-ios";
import { Platform } from "react-native";
// import Ble_Manager from "react-native-ble-manager";
const Ble_Manager = Platform.OS === "android" ? BleManagerAndroid : BleManagerIos;
Ble_Manager.start({ showAlert: true });
const bleManagerPLX = new BleManager();
export { bleManagerPLX, Ble_Manager };
