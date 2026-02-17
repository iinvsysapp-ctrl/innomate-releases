import Ble_Manager from "react-native-ble-manager";
import {
 CHAR_UUID_WRITE,
 CHAR_UUID_WRITE_OTA,
 SERVICE_UUID,
 getDeviceMTU,
} from "../config/bleConfiguration";
import { saveConsole } from "../../applicationLog/console";
import Globalstrings from "../../Localisation/Localisation";
import { toastShow } from "../../screenComponents/All_toast";
const errorTag = "[error]";
const JSFile = "bleMEssageSender";
export const BLEWriteMessages = async (serialnumber, mac_address, frame, bool) => {
  return new Promise(async (resolve, reject) => {
   try {
    if (Platform.OS === "android") {
     await Ble_Manager.writeWithoutResponse(
      mac_address,
      SERVICE_UUID,
      bool ? CHAR_UUID_WRITE_OTA : CHAR_UUID_WRITE,
      frame,
      getDeviceMTU(serialnumber) - 3,
      1
     )
      .then(
       () => {
        resolve("BLE Sent Success || if condition || BLEWriteMessages 1");
       },
       (error) => {
        saveConsole(errorTag, JSFile, "else condition || BleManager.write error A: ", error);
        reject(error);
       }
      )
      .catch((err) => {
       toastShow(Globalstrings.ConnectFailedPleaseRetry);
       saveConsole(errorTag, JSFile, "else condition || BleManager.write error B: ", error);
       reject(err);
      });
    } else {
     if (bool) {
      await Ble_Manager.writeWithoutResponse(
       mac_address,
       SERVICE_UUID,
       CHAR_UUID_WRITE_OTA,
       frame,
       getDeviceMTU(serialnumber) - 3,
       1
      )
       .then(
        () => {
         resolve("BLE Sent Success || else condition ");
        },
        (error) => {
         saveConsole(errorTag, JSFile, "else condition || BleManager.write error C: ", error);
         reject(error);
        }
       )
       .catch((err) => {
        toastShow(Globalstrings.ConnectFailedPleaseRetry);
        saveConsole(errorTag, JSFile, "else condition || BleManager.write error D: ", error);
        var error = {
         status: 8081,
         peripheral: pher,
        };
        reject(err);
       });
     } else {
      await Ble_Manager.write(
       mac_address,
       SERVICE_UUID,
       CHAR_UUID_WRITE,
       frame,
       getDeviceMTU(serialnumber) - 3
      )
       .then(
        () => {
         resolve("BLE Sent Success || else condition ");
        },
        (error) => {
         saveConsole(errorTag, JSFile, "else condition || BleManager.write error C: ", error);
         reject(error);
        }
       )
       .catch((err) => {
        toastShow(Globalstrings.ConnectFailedPleaseRetry);
        saveConsole(errorTag, JSFile, "else condition || BleManager.write error D: ", error);
        var error = {
         status: 8081,
         peripheral: pher,
        };
        reject(err);
       });
     }
    }
   } catch (err) {
    saveConsole(errorTag, JSFile, "catch block || error in BLE Write E", err);
   }
  });
 };
