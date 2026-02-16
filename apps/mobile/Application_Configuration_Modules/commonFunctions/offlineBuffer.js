import AsyncStorage from "@react-native-async-storage/async-storage";
import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender";
import {
	getoffline_buffer,
	getoffline_buffer_api,
	getTransaction,
	setoffline_buffer,
	setoffline_buffer_api,
	getAllDeviceList,
} from "../pojoFile/common_pojo";
import {
	edit_admin,
	addDevice,
	deleteDevice,
	addAppidAPI,
	device_details_edit,
	SettingsUpdate,
	device_details_overall_editAPI,
	edit_router_credentials,
	deviceVersionUpdate,
	age_gender_new_aiml_api,
	device_details_update_api,
	updateDeviceBasedOnIdAPI,
} from "../api/auth/http_api";
import { saveConsole } from "../applicationLog/console";
import { body } from "../encode_decode_Module/encode/encode";
import { setAsyncStorage } from "../commonFunctions/common_appStateHandler";
import EventEmitter from "react-native-eventemitter";
import { serialNumberUnauthorisedByServer } from "../commonFunctions/CallBack";
import {
	API_IDS,
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../commonConfiguration/commonConstants";
import { PRODUCT_TYPE } from "../../constants";
import { store } from "@packages/shared";
/* var identifier = if its to device "device" else "api"
input format for device = offline_buffer_storage(device_id ,{json : json_data})
input format for API = api_buffer_storage({data : data ,id :Number})
for API, id is created for switch to call which api function is it should pre defind in the function itself.
*/
var a = true;
var infoLog = "[info] ";
var warnLog = "[warn] ";
var js = "offlineBuffer.js ";
export const offline_buffer_storage = async (serial_no, data) => {
	//  saveConsole("store offline buffer", serial_no, data);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "60",
		`Data1 : ${JSON.stringify(data)} Data2 : ${JSON.stringify(serial_no)}`,
	);
	var buffer = await getoffline_buffer();
	var timestamp = new Date().getTime();
	if (serial_no && buffer[serial_no] && data) {
		Array.isArray(data) ? (buffer[serial_no] = buffer[serial_no].concat(data)) : null;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[7] + "61",
			`Data1 : ${JSON.stringify(buffer)} Data2 : ${JSON.stringify(buffer[serial_no])}`,
		);

		setoffline_buffer(buffer);
		await setAsyncStorage(
			["offlinebuffer"],
			[buffer],
			"offline_buffer_storage " + js,
			MODULE_NUMBER[7] + "63",
		);
	} else if (data) {
		buffer[serial_no] = [];
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[7] + "62",
			`Data1 : ${JSON.stringify(buffer)}`,
		);
		setoffline_buffer(buffer);
		await setAsyncStorage(
			["offlinebuffer"],
			[buffer],
			"offline_buffer_storage " + js,
			MODULE_NUMBER[7] + "64",
		);
		offline_buffer_storage(serial_no, data);
	}
};

export const api_buffer_storage = async (data) => {
	try {
		var offline_buffer_api = await getoffline_buffer_api();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[7] + "7",
			`Data : ${JSON.stringify(data)} Offline_buffer_api : ${JSON.stringify(offline_buffer_api)}`,
		);
		if (Array.isArray(offline_buffer_api)) {
			offline_buffer_api.push(data);
			setoffline_buffer_api(offline_buffer_api);
			await setAsyncStorage(
				["offlinebuffer_api"],
				[offline_buffer_api],
				"api_buffer_storage " + js,
				MODULE_NUMBER[7] + "11",
			);
		}
	} catch (err) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[7] + "8",
			`Data : ${JSON.stringify(err)}`,
		);
	}
};

export const device_buffer = async (serial_no) => {
	try {
		var [buffer, alldevices] = await Promise.all([getoffline_buffer(), getAllDeviceList()]);

		saveConsole(
			"offlineBuffer.js device_buffer func ==> ",
			JSON.stringify(buffer),
			buffer[serial_no],
			buffer[serial_no].length,
		);
		var selectedDevice = alldevices?.findIndex(function (element) {
			return element.serial_no == serial_no;
		});
		if (serial_no && selectedDevice >= 0) {
			const connectivity =
				store.getState().deviceStatus_state.connection[alldevices[selectedDevice].serial_no]
					.connection || false;
			// const connectivity =
			// 	store.getState().Connection_type_status.connection_type[
			// 		alldevices[selectedDevice].serial_no
			// 	].connection || false;
			if (connectivity && buffer[serial_no].length) {
				var { frame, ack } = await body(buffer[serial_no][0].json, 1);
				var ack = getTransaction();
				buffer[serial_no][0].ack = ack;
				saveConsole("offline buffer send", frame, ack);
				sendMessage(frame, serial_no);
			} else {
				saveConsole(
					infoLog,
					js,
					"alldevices[selectedDevice].connection " + connectivity,
					"buffer[device_id].length " + buffer[serial_no].length,
				);
			}
		} else {
			saveConsole(
				infoLog,
				js,
				"selectedDevice " + selectedDevice,
				serial_no && selectedDevice >= 0,
			);
		}
	} catch (e) {
		saveConsole("error in device buffer", e);
	}
};

export const remove_buffer = async (serial_no, ack) => {
	var buffer = await getoffline_buffer();
	saveConsole("offline buffer removal processing", ack, buffer);
	if (buffer[serial_no] && buffer[serial_no].length) {
		var ind = buffer[serial_no]?.findIndex(function (element) {
			return element.ack == ack;
		});
		if (ind >= 0) {
			buffer[serial_no].splice(ind, 1);
			setoffline_buffer(buffer);
			saveConsole("offline removed", buffer[serial_no]);
			await setAsyncStorage(["offlinebuffer"], [buffer], "remove_buffer " + js);
		}
	}
};

export const NewbufferForDuplicateRemoving = async (serial_no) => {
	var buffer = await getoffline_buffer_api();
	saveConsole("CheckNewbufferForDuplicateRemovingBefore===============>", buffer);
	if (buffer.length) {
		var NewBuffervalue = buffer.filter((element, index) => {
			return element.data.serial_no != serial_no
				? element
				: element.id != 3 && element.id != 5 && element.id != 1;
		});
		await updateNewOfflineBuffer(NewBuffervalue);
	}
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "Buffer storage before add device API",
		`buffer data ${JSON.stringify(buffer)} Modified data ${JSON.stringify(NewBuffervalue)} `,
	);
	return true;
};

const updateNewOfflineBuffer = async (storageData) => {
	//  saveConsole(" api buffer storage", storageData);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "4",
		`Data : ${JSON.stringify(storageData)}`,
	);
	// var offline_buffer_api = await getoffline_buffer_api();
	//  offline_buffer_api.push(data);
	//  saveConsole("storageData ------------->", storageData);
	setoffline_buffer_api(storageData);
	await setAsyncStorage(
		["offlinebuffer_api"],
		[storageData],
		"updateNewOfflineBuffer " + js,
		MODULE_NUMBER[7] + "9",
	);
};

/**
 * @description Age and Gender offline buffer storage function
 * @param {*} data
 */
export const age_gender_offline_replace_storage = async (data) => {
	// saveConsole(" age_gender_offline_replace_storage ==>", data);
	var buffer = await getoffline_buffer_api();
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "5",
		`Data : ${JSON.stringify(data)} Buffer : ${JSON.stringify(buffer)}`,
	);
	if (buffer.length) {
		var index = buffer?.findIndex((ele) => ele.id == data.id);
		//  saveConsole("index found or not ==>", index);
		saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[7] + "6", `Data : ${index}`);
		if (index != -1) {
			buffer[index].data = data.data;
			await updateNewOfflineBuffer(buffer);
		} else {
			api_buffer_storage(data);
		}
	} else {
		api_buffer_storage(data);
	}
};
// geyser info offline data update storage
export const offline_replace_storage = async (geyser_data) => {
	//  saveConsole("geyser_data ====> calling.....", geyser_data);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "1",
		`Data : ${JSON.stringify(geyser_data)}`,
	);
	var buffer = await getoffline_buffer_api();
	//  saveConsole("buffer.length", buffer.length);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "2",
		`Data length : ${buffer.length} Data : ${JSON.stringify(buffer)}`,
	);
	if (buffer.length) {
		var index = buffer?.findIndex(
			(element, index) =>
				element.data.serial_no == geyser_data.data.serial_no && element.id == geyser_data.id,
		);
		// saveConsole("index buffer  ==> ", index);
		saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[7] + "3", `Data : ${index}`);
		if (index != -1) {
			Object.assign(buffer[index].data, geyser_data.data);

			await updateNewOfflineBuffer(buffer);
		} else {
			api_buffer_storage(geyser_data);
		}
	} else {
		api_buffer_storage(geyser_data);
	}
};

export const api_buffer_call = async () => {
	var buffer = await getoffline_buffer_api();

	if (buffer && buffer.length && a) {
		remove_api_buffer(0);
		a = false;
	}
};

export const remove_api_buffer = async (i) => {
	var buffer = await getoffline_buffer_api();

	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "12",
		`Date : ${JSON.stringify(buffer)} buffer.length : ${buffer.length} buffer[i]?.id : ${
			buffer[i]?.id
		}`,
	);
	if (buffer.length && buffer[i]?.id) {
		switch (buffer[i].id) {
			case 1: // api id's need to be declareed here(id means just an identification for which api function need to call)
				addDevice(buffer[i].data, MODULE_NUMBER[7] + "51")
					.then(async (res) => {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "13",
							`RECV API_ID: ${API_IDS[2]} Data : ${JSON.stringify(res)}`,
						);
						// saveConsole("api checking case 1 addDevice", res);
						// saveConsole("File Name: offlineBuffer.js, ADD DEVICE API RESPONSE", res);
						if (res) {
							if (res?.status == "success") {
								EventEmitter.emit("Device_ID_Update_Function", res.data);
								res.status == "success" || "failed"
									? (buffer.splice(i, 1),
									  setoffline_buffer_api(buffer),
									  await setAsyncStorage(
											["offlinebuffer_api"],
											[buffer],
											"remove_api_buffer " + js,
											MODULE_NUMBER[7] + "14",
									  ),
									  saveConsole(
											LOG_TYPE[0],
											CONSOLE_MODE[6],
											MODULE_NUMBER[7] + "15",
											`Data : ${JSON.stringify(buffer)}`,
									  ),
									  buffer.length ? remove_api_buffer(0) : (a = true))
									: remove_api_buffer(0),
									(a = true);
							} else if (res?.status_code == 1001) {
								serialNumberUnauthorisedByServer(buffer[i].data.serial_no, buffer, i);

								//issue set a state true in this block
							}
							//  res.status == "success" || "failed"
							//   ? (buffer.splice(i, 1),
							//     setoffline_buffer_api(buffer),
							//     await setAsyncStorage(
							//      ["offlinebuffer_api"],
							//      [buffer],
							//      "remove_api_buffer " + js,
							//      MODULE_NUMBER[7] + "14"
							//     ),
							//     saveConsole(
							//      LOG_TYPE[0],
							//      CONSOLE_MODE[6],
							//      MODULE_NUMBER[7] + "15",
							//      `Data : ${JSON.stringify(buffer)}`
							//     ),
							//     buffer.length ? remove_api_buffer(0) : (a = true))
							//   : remove_api_buffer(0),
							//   (a = true);
							// }
							else {
								a = true;
								//  saveConsole("addDevice response failed", res);
							}
						} else {
							a = true;
						}
					})
					.catch((e) => {
						a = true;
						//  saveConsole("addDevice response  error failed", res);
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "16",
							`RECV API_ID: ${API_IDS[2]} Data : ${JSON.stringify(e)}`,
						);
					});
				break;
			case 2: // api id's need to be declareed here(id means just an identification for which api function need to call)
				if (PRODUCT_TYPE !== "5") {
					edit_admin(buffer[i].data, MODULE_NUMBER[7] + "52")
						.then(async (res) => {
							// saveConsole("api checking case 2 edit_admin ", res);
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE[3],
								MODULE_NUMBER[7] + "17",
								`RECV API_ID: ${API_IDS[5]} Data : ${JSON.stringify(res)}`,
							);
							if (res) {
								if (res?.status == "success") {
									buffer.splice(i, 1),
										setoffline_buffer_api(buffer),
										await setAsyncStorage(
											["offlinebuffer_api"],
											[buffer],
											"remove_api_buffer(edit_admin)" + js,
											MODULE_NUMBER[7] + "18",
										),
										buffer.length ? remove_api_buffer(i) : (a = true);
								} else {
									if (res.message == "Given serial number or user_id not found") {
										var filter_data = buffer.filter(
											(element) => element?.data?.serial_no == buffer[i].data?.serial_no,
										);
										if (filter_data.length) {
											var filter_Id = filter_data.filter((ele) => ele.id == 1);
											if (filter_Id.length) {
												//  saveConsole("edit_admin - Entering into filter data success");
												// recursive function call needs to be done
												remove_api_buffer(i + 1);
											} else {
												// need to remove app_id or admin Config
												saveConsole(
													"edit_admin - entering into filter data filter_Id.length",
													filter_Id.length,
												);
												saveConsole(
													LOG_TYPE[0],
													CONSOLE_MODE[6],
													MODULE_NUMBER[7] + "19",
													`Date : ${filter_Id.length}`,
												);
												buffer.splice(i, 1);
												setoffline_buffer_api(buffer);
												await setAsyncStorage(
													["offlinebuffer_api"],
													[buffer],
													"remove_api_buffer(edit_admin)" + js,
													MODULE_NUMBER[7] + "20",
												);
												buffer.length ? remove_api_buffer(i) : (a = true);
											}
										} else {
											// need to remove app_id or admin Config
											saveConsole(
												"edit_admin - entering into filter filter_data.length",
												filter_data.length,
											);
											saveConsole(
												LOG_TYPE[0],
												CONSOLE_MODE[6],
												MODULE_NUMBER[7] + "21",
												`Date : ${filter_data.length}`,
											);

											buffer.splice(i, 1);
											setoffline_buffer_api(buffer);
											await setAsyncStorage(
												["offlinebuffer_api"],
												[buffer],
												"remove_api_buffer(edit_admin)" + js,
												MODULE_NUMBER[7] + "22",
											);
											buffer.length ? remove_api_buffer(i) : (a = true);
										}
									} else if (res?.status_code == 1001) {
										let bufferData = await remove_API_Buffer(buffer, i);
										bufferData?.length ? remove_api_buffer(0) : (a = true);
									} else {
										//  saveConsole("edit_admin response message getting failed", res);
										remove_api_buffer(i + 1);
									}
								}
							} else {
								a = true;
								//  saveConsole("edit_admin response failed", res);
							}
						})
						.catch((e) => {
							a = true;
							// saveConsole("edit_admin error failed", e);
							saveConsole(
								LOG_TYPE[2],
								CONSOLE_MODE[3],
								MODULE_NUMBER[7] + "23",
								`RECV API_ID: ${API_IDS[5]} Data : ${JSON.stringify(e)}`,
							);
						});
				}
				break;
			case 3:
				addAppidAPI(buffer[i].data, MODULE_NUMBER[7] + "53")
					.then(async (response) => {
						// saveConsole("api checking case 3 addAppidAPI", response);
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "24",
							`RECV API_ID: ${API_IDS[6]} Data : ${JSON.stringify(response)}`,
						);

						if (response) {
							if (response?.status == "success") {
								buffer.splice(i, 1),
									setoffline_buffer_api(buffer),
									saveConsole(
										LOG_TYPE[0],
										CONSOLE_MODE[6],
										MODULE_NUMBER[7] + "25",
										`Data: ${JSON.stringify(buffer)}  buffer.length : ${buffer.length}`,
									),
									await setAsyncStorage(
										["offlinebuffer_api"],
										[buffer],
										"remove_api_buffer(edit_admin)" + js,
										MODULE_NUMBER[7] + "26",
									),
									buffer.length ? remove_api_buffer(i) : (a = true);
							} else {
								if (response.message == "Given serial number or user_id not found") {
									var filter_data = buffer.filter(
										(element) => element?.data?.serial_no == buffer[i].data?.serial_no,
									);
									if (filter_data.length) {
										var filter_Id = filter_data.filter((ele) => ele.id == 1);
										if (filter_Id.length) {
											//  saveConsole("addAppidAPI - entering into filter data success");
											// recursive function call needs to be done
											remove_api_buffer(i + 1);
										} else {
											// need to remove app_id or admin Config
											saveConsole(
												"addAppidAPI - entering into filter data filter_Id.length",
												filter_Id.length,
											);
											saveConsole(
												LOG_TYPE[0],
												CONSOLE_MODE[6],
												MODULE_NUMBER[7] + "27",
												`Data: ${filter_Id.length}`,
											);
											buffer.splice(i, 1);
											setoffline_buffer_api(buffer);
											await setAsyncStorage(
												["offlinebuffer_api"],
												[buffer],
												"remove_api_buffer(edit_admin)" + js,
												MODULE_NUMBER[7] + "46",
											);
											buffer.length ? remove_api_buffer(i) : (a = true);
										}
									} else {
										// need to remove app_id or admin Config
										// saveConsole(
										//  "addAppidAPI - entering into filter filter_data.length",
										//  filter_data.length
										// );
										saveConsole(
											LOG_TYPE[0],
											CONSOLE_MODE[6],
											MODULE_NUMBER[7] + "28",
											`Data: ${filter_data.length}`,
										);
										buffer.splice(i, 1);
										setoffline_buffer_api(buffer);
										await setAsyncStorage(
											["offlinebuffer_api"],
											[buffer],
											"remove_api_buffer(edit_admin)" + js,
											MODULE_NUMBER[7] + "29",
										);
										buffer.length ? remove_api_buffer(i) : (a = true);
									}
								} else if (response?.status_code == 1001) {
									let bufferData = await remove_API_Buffer(buffer, i);

									bufferData?.length ? remove_api_buffer(0) : (a = true);
								} else {
									//  saveConsole("App_id response message getting failed", response);
									remove_api_buffer(i + 1);
								}
							}
						} else {
							a = true;
							//  saveConsole("addAppidAPI response failed", response);
						}
					})
					.catch((error) => {
						a = true;
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "30",
							`RECV API_ID: ${API_IDS[6]} Data : ${JSON.stringify(error)}`,
						);
					});
				break;
			case 4:
				device_details_update_api(buffer[i].data, MODULE_NUMBER[7] + "54")
					.then(async (response) => {
						// saveConsole(
						//  "Offline buffer device details update api response ===> ",
						//  response,
						//  buffer[i].data
						// );
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "31",
							`RECV API_ID: ${API_IDS[10]} Data : ${JSON.stringify(response)}`,
						);
						if (response) {
							if (response?.status == "success" || "failed") {
								buffer.splice(i, 1),
									setoffline_buffer_api(buffer),
									await setAsyncStorage(
										["offlinebuffer_api"],
										[buffer],
										"remove_api_buffer " + js,
										MODULE_NUMBER[7] + "32",
									),
									buffer.length ? remove_api_buffer(i) : (a = true);
							} else if (response?.status_code == 1001) {
								let bufferData = await remove_API_Buffer(buffer, i);
								bufferData?.length ? remove_api_buffer(0) : (a = true);
							} else {
							}
						} else {
							a = true;
							//  saveConsole("device_details_overall_editAPI response failed", response);
						}
					})
					.catch((error) => {
						a = true;
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "33",
							`RECV API_ID: ${API_IDS[10]} Data : ${JSON.stringify(error)}`,
						);
						// saveConsole("device_details_overall_editAPI error failed", error);
					});
				break;
			case 5:
				deleteDevice(buffer[i].data, MODULE_NUMBER[7] + "55")
					.then(async (res) => {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "34",
							`RECV API_ID: ${API_IDS[1]} Data : ${JSON.stringify(res)}`,
						);
						// saveConsole("api checking case 5 deleteDevice ", res);
						if (res) {
							if (res?.status == "success" || "failed") {
								buffer.splice(i, 1),
									setoffline_buffer_api(buffer),
									await setAsyncStorage(
										["offlinebuffer_api"],
										[buffer],
										"remove_api_buffer " + js,
										MODULE_NUMBER[7] + "35",
									),
									buffer.length ? remove_api_buffer(i) : (a = true);
							} else if (response?.status_code == 1001) {
								let bufferData = await remove_API_Buffer(buffer, i);
								bufferData?.length ? remove_api_buffer(0) : (a = true);
							} else {
							}
						} else {
							a = true;
							//  saveConsole("deleteDevice check failed", res);
						}
					})
					.catch((e) => {
						a = true;
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "36",
							`RECV API_ID: ${API_IDS[1]} Data : ${JSON.stringify(e)}`,
						);
						// saveConsole(" deleteDevice check error", e);
					});
				break;
			case 6:
				deviceVersionUpdate(buffer[i].data, MODULE_NUMBER[7] + "56")
					.then(async (response) => {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "37",
							`RECV API_ID: ${API_IDS[11]} Data : ${JSON.stringify(response)}`,
						);
						// saveConsole("deviceVersionUpdate API update in offline sync resp", response);
						if (response) {
							if (response?.status == "success" || "failed") {
								buffer.splice(i, 1),
									setoffline_buffer_api(buffer),
									await setAsyncStorage(
										["offlinebuffer_api"],
										[buffer],
										"remove_api_buffer " + js,
										MODULE_NUMBER[7] + "38",
									),
									buffer.length ? remove_api_buffer(i) : (a = true);
							} else if (response?.status_code == 1001) {
								let bufferData = await remove_API_Buffer(buffer, i);
								bufferData?.length ? remove_api_buffer(0) : (a = true);
							} else {
							}
						} else {
							a = true;
							//  saveConsole("deviceVersionUpdate API update check failed", response);
						}
					})
					.catch((error) => {
						a = true;
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "39",
							`RECV API_ID: ${API_IDS[11]} Data : ${JSON.stringify(error)}`,
						);
						// saveConsole(error, "Error");
					});
				break;
			case 7:
				age_gender_new_aiml_api(buffer[i].data, MODULE_NUMBER[7] + "57")
					.then(async (response) => {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "40",
							`RECV API_ID: ${API_IDS[24]} Data : ${JSON.stringify(response)}`,
						);
						// saveConsole("response age_gender_new_aiml_api ", response, buffer[i].data);
						if (response) {
							if (response?.status == "success" || "failed") {
								buffer.splice(i, 1),
									setoffline_buffer_api(buffer),
									await setAsyncStorage(
										["offlinebuffer_api"],
										[buffer],
										"remove_api_buffer " + js,
										MODULE_NUMBER[7] + "41",
									),
									buffer.length ? remove_api_buffer(i) : (a = true);
							} else if (response?.status_code == 1001) {
								let bufferData = await remove_API_Buffer(buffer, i);
								bufferData?.length ? remove_api_buffer(0) : (a = true);
							} else {
								remove_api_buffer(i);
							}
						} else {
							a = true;
							//  saveConsole("device_details_overall_editAPI response failed", response);
						}
					})
					.catch((error) => {
						a = true;
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "42",
							`RECV API_ID: ${API_IDS[24]} Data : ${JSON.stringify(error)}`,
						);
						// saveConsole("device_details_overall_editAPI error failed", error);
					});
				break;
			case 8:
				updateDeviceBasedOnIdAPI(buffer[i].data, MODULE_NUMBER[7] + "58")
					.then(async (response) => {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "43",
							`RECV API_ID: ${API_IDS[16]} Data : ${JSON.stringify(response)}`,
						);
						// saveConsole("response updateDeviceBasedOnIdAPI ", response, buffer[i].data);
						if (response) {
							if (response?.status == "success" || "failed") {
								buffer.splice(i, 1),
									setoffline_buffer_api(buffer),
									await setAsyncStorage(
										["offlinebuffer_api"],
										[buffer],
										"remove_api_buffer " + js,
										MODULE_NUMBER[7] + "44",
									),
									buffer.length ? remove_api_buffer(i) : (a = true);
							} else if (response?.status_code == 1001) {
								let bufferData = await remove_API_Buffer(buffer, i);
								bufferData?.length ? remove_api_buffer(0) : (a = true);
							} else {
								remove_api_buffer(i);
							}
						} else {
							a = true;
							//  saveConsole("updateDeviceBasedOnIdAPI response failed", response);
						}
					})
					.catch((error) => {
						a = true;
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[3],
							MODULE_NUMBER[7] + "45",
							`RECV API_ID: ${API_IDS[16]} Data : ${JSON.stringify(error)}`,
						);
						// saveConsole("updateDeviceBasedOnIdAPI error failed", error);
					});
				break;
			default:
				break;
		}
	} else {
		a = true;
	}
};

export const offline_api_length = async () => {
	var buffer = await getoffline_buffer_api();

	var len = buffer.length ? buffer.length : 0;
	return len;
};

export const remove_allbuffer = async (serial_no) => {
	var buffer = await getoffline_buffer();
	if (buffer[serial_no]) {
		buffer[serial_no] = null;
		setoffline_buffer(buffer);
		await setAsyncStorage(["offlinebuffer"], [buffer], "remove_allbuffer " + js);
	}
};

export const remove_API_Buffer = async (buffer, i) => {
	buffer.splice(i, 1),
		setoffline_buffer_api(buffer),
		await setAsyncStorage(
			["offlinebuffer_api"],
			[buffer],
			"remove_api_buffer " + js,
			MODULE_NUMBER[7] + "14",
		),
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[7] + "15",
			`Data : ${JSON.stringify(buffer)}`,
		);
	return buffer;
};
