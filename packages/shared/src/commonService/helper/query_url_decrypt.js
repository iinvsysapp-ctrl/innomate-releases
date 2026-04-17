import CryptoJS from "crypto-js";
import { getDeviceDataAPI } from "./common_api";

const getDeviceDataFromURL = async () => {
	// Key must be set via VITE_DEVICEID_SECRET_KEY environment variable — never hardcode
	const DEVICEID_SECRET_KEY = import.meta.env.VITE_DEVICEID_SECRET_KEY;
	if (!DEVICEID_SECRET_KEY) {
		return undefined;
	}
	const hash = window.location.hash;
	const queryString = hash.includes("?") ? hash.split("?")[1] : "";
	const queryParams = new URLSearchParams(queryString);
	const encryptedData = queryParams.get("id");
	if (encryptedData) {
		try {
			const bytes = CryptoJS.AES.decrypt(decodeURIComponent(encryptedData), DEVICEID_SECRET_KEY);
			const decrypted = bytes.toString(CryptoJS.enc.Utf8);
			const data = JSON.parse(decrypted);
			const deviceData = await getDeviceDataAPI(data);
			if (deviceData) {
				return deviceData;
			}
		} catch (err) {
			// Decryption failed — invalid or tampered URL parameter
		}
	}
};

export { getDeviceDataFromURL };
