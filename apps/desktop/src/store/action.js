import {
	allpanelStateUpdate,
	allStateUpdate,
	onOffStateUpdate,
	panelStateUpdate,
	switch_index_allocation,
} from "./AppStatehandler.js";
import { store } from "@packages/shared";

export const modeState = (mode) => ({
	type: "DEVICE_MODE",
	payload: mode,
});

export const switch_details = (panel_name, rawCount, invCount, rawIndex, invIndex) => {
	let switch_details = switch_index_allocation(
		panel_name,
		rawCount,
		invCount,
		rawIndex,
		invIndex,
	);
	return {
		type: "DEVICE_MODE",
		payload: switch_details,
	};
};
export const PanelAllInformation_Update = async (switchesInfo) => {
	// console.log("inside remove connection action", switchesInfo);
	try {
		const switchesInfoUpdate = await allpanelStateUpdate(switchesInfo);
		// console.error("switchesInfoUpdate", JSON.stringify(switchesInfoUpdate));
		return {
			type: "PANEL_INFO",
			panelInfo: switchesInfoUpdate,
		};
	} catch (error) {
		console.log("remove connection details redux error", error);
		return error;
	}
};
export const PanelInformation_Update = async (serial_no, switchesInfo) => {
	let prevData = store.getState().panelInfo;
	// console.log("inside panel action", serial_no, prevData);
	try {
		const switchesInfoUpdate = await panelStateUpdate(serial_no, switchesInfo, prevData);
		return {
			type: "PANEL_INFO",
			panelInfo: switchesInfoUpdate,
		};
	} catch (error) {
		console.log("remove connection details redux error", error);
		return error;
	}
};

export const PeriodicData_Structure_Form = async (RetrievedData) => {
	return {
		type: "PERIODIC_DATA",
		periodic_data: RetrievedData,
	};
};

export const reset_Periodic_data = async () => {
	return {
		type: "PERIODIC_DATA",
		periodic_data: {},
	};
};

export const reset_Panel_data = async () => {
	return {
		type: "PANEL_INFO",
		panelInfo: {},
	};
};

export const setId = (id) => ({
	type: "SELECTEDID",
	Id: id,
});

export const OnOff_Structure_Form = async (relay_details, RetrievedData) => {
	try {
		let prevData = store.getState().onOff_data || {};
		const onOffUpdate = await allStateUpdate(relay_details, RetrievedData, prevData);
		return {
			type: "ONOFF",
			onOff_data: onOffUpdate,
		};
	} catch (error) {
		console.log("OnOff redux error", error);
		return;
	}
};

export const reset_OnOff = async () => {
	try {
		return {
			type: "ONOFF",
			onOff_data: {},
		};
	} catch (error) {
		console.log("OnOff redux error", error);
		return;
	}
};

export const reset_Loader = async () => {
	try {
		return {
			type: "LOADER",
			loader: {},
		};
	} catch (error) {
		console.log("OnOff redux error", error);
		return;
	}
};

export const settingInfoUpdate = (settingData) => {
	return {
		type: "SETTINGS",
		settingsDetails: settingData,
	};
};
export const Loader_Update = async (relay_details, RetrievedData) => {
	try {
		let prevData = store.getState().loader || {};
		const loader_info = await allStateUpdate(relay_details, RetrievedData, prevData);

		return {
			type: "LOADER",
			loader: loader_info,
		};
	} catch (error) {
		console.log("LOADER redux error", error);
		return;
	}
};

export const setDeviceState = async (data, serial_no) => {
	try {
		const deviceState = {
			deviceStateType: data,
			serial_no: serial_no,
		};
		return {
			type: "DEVICE_STATE",
			deviceState: deviceState,
		};
	} catch (error) {
		console.log("device state redux error", error);
		return;
	}
};

export const updateAllState = (data) => ({
	type: "ALL_STATE_UPDATE",
	authToken: data.authToken,
	user_token: data.user_token,
	associativeDevice: data.associativeDevice,
	userDetails: data.userDetails,
	smokeDectorAlaramSound: data.smokeDectorAlaramSound,
	loader: data.loader,
	seletedId: data.seletedId,
});
