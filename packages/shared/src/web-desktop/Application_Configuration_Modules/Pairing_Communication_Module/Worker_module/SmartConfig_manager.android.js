// import Smartconfig from "react-native-smartconfig-lw";
import { NativeModules } from "react-native";
const { SmartconfigAndroid } = NativeModules;

/** 
 *
 * @param {*} SSID ssid of the router
 * @param {*} PASSWORD password of the router
 */
export const startSmartConfig = async (SSID, PASSWORD) => {
  return new Promise((resolve, reject) => {
    SmartconfigAndroid.start({
      type: "esptouch", //or airkiss, now doesn't not effect
      ssid: SSID,
      bssid: "filter-device", //"" if not need to filter (don't use null)
      password: PASSWORD,
      timeout: 0, //now doesn't not effect
    })
      .then(async function (results) {
        resolve(results);
      })
      .catch(async function (error) {
        reject(error);
      });
  });
};

/**
 *
 */
export const stopSmartConfig = () => {
  SmartconfigAndroid.stop();
};
