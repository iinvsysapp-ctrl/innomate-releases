import { MODULE_NUMBER, offline_index_remove, removeNotificationData, removeall_schedules, } from "../Application_Configuration_Modules/commonFunctions/Listeners";
import {
	app_id_encode, getLoginState, log, setTempAppIdConfig, } from "@packages/shared";
import { remove_allbuffer } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer";
import {
	getAsyncStorage, setAsyncStorage, } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import { } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
var js = "Appid_handling.js";
export const getstored_appid = async function (serial_no) {
	var appid_storage = await getAsyncStorage("AppidStorage");

	appid_storage = appid_storage ? appid_storage : {};
	if (appid_storage[serial_no]) {
		//* return if available in storage else return zero
		return appid_storage[serial_no];
	} else {
		appid_storage[serial_no] = { app_id: 0, token_key: 0 };
		await setAsyncStorage(["AppidStorage"], [appid_storage], "getstored_appid" + js);

		return appid_storage[serial_no];
	}
};

export const store_app_id = async function (serial_no, app_id, token) {
	var appid_storage = await getAsyncStorage("AppidStorage");
	appid_storage = appid_storage ? appid_storage : {};
	appid_storage[serial_no] = { app_id: app_id, token_key: token };
	setTempAppIdConfig({ app_id: app_id, token_key: token }, serial_no);
	await setAsyncStorage(["AppidStorage"], [appid_storage], "store_app_id" + js);
};

export const appid_availability = async function (allDevices, user) {
	var is_request = 1;
	var stored = await getstored_appid(allDevices.serial_no);
	//  saveConsole("checks received from server and storage", stored);
	log.sys("Checks App_ID received from server and storage", stored);
	// * checks storage if avialble send this app id otherwise request device to add me as app
	stored.app_id > 0 && stored.token_key > 0 ? (is_request = 1) : (is_request = 0);
	return app_id_encode(
		1,
		user,
		is_request,
		is_request == 1 ? stored.app_id : 0,
		is_request == 1 ? stored.token_key : 0,
	);
};

export const removeappIdprocess = async function (data) {};

export const removeDevice_clearalldata = async function (
	serial_no,
	userid,
	removeDevice,
	alldevice,
) {
	log.sys("DEVICE_DETAILS Serial_No: CURR_ASSO_DATA: UPDATE_VALUE", { serial_no, data2: JSON.stringify( alldevice, ), data3: JSON.stringify({ serial_no: serial_no, user_id: userid }) });
	return new Promise(async (resolve, reject) => {
		try {
			await removeDevice(
				{
					serial_no: serial_no,
					// user_id: userid,
				},
				alldevice,
				MODULE_NUMBER[13] + "35",
			);
			remove_allbuffer(serial_no);
			removeall_schedules(1, serial_no);
			offline_index_remove(serial_no);
			removeNotificationData(serial_no);
			resolve(true);
		} catch (e) {
			reject(e);
		}
	});
};
