import CryptoJS from "crypto-js";
import { getDeviceDataAPI } from "./common_api";

const getDeviceDataFromURL = async () => {
  const isReactNative =
    typeof navigator !== "undefined" && navigator.product === "ReactNative";
  if (!isReactNative) {
    const DEVICEID_SECRET_KEY = "deviceId_secret_key";
    const hash = window.location.hash;
    const queryString = hash.includes("?") ? hash.split("?")[1] : "";
    const queryParams = new URLSearchParams(queryString);
    const encryptedData = queryParams.get("id");
    if (encryptedData) {
      try {
        const bytes = CryptoJS.AES.decrypt(
          decodeURIComponent(encryptedData),
          DEVICEID_SECRET_KEY,
        );
        const decrypted = bytes.toString(CryptoJS.enc.Utf8);
        const data = JSON.parse(decrypted);
        const deviceData = await getDeviceDataAPI(data);
        if (deviceData) {
          console.log(deviceData, "deviceData");
          return deviceData;
        }
      } catch (err) {
        //console.error("Decryption failed", err);
      }
    }
  }
};

export { getDeviceDataFromURL };
