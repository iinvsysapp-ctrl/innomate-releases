// // src/redux/application_action.js
// import {
// 	getStorageItem,
// 	setStorageItem,
// 	removeStorageItem,
// 	updateStorageItem,
// } from "../utils/storageAdapter";

// import {
// 	setLoading,
// 	setError,
// 	setUserDetailsDirect,
// 	clearUser,
// 	setLanguage as setLanguageAction,
// 	setConnection,
// 	setAssociativeDevice,
// 	setPeriodicData,
// 	setSetingsDetails,
// 	setDeviceState,
// 	setOnOffState,
// } from "./slice/application_slice";
// import { connectivityStateUpdate, updateSpecificDevice } from "./helper";

// const USER_KEY = "USER_DETAILS";
// const LANGUAGE_KEY = "APP_LANGUAGE";

// export const fetchUserDetails = () => async (dispatch) => {
// 	dispatch(setLoading(true));
// 	try {
// 		const data = await getStorageItem(USER_KEY);
// 		dispatch(setUserDetailsDirect(data ?? {}));
// 		return data;
// 	} catch (err) {
// 		dispatch(setError(err.message));
// 	} finally {
// 		dispatch(setLoading(false));
// 	}
// };

// export const saveUserDetails = (data) => async (dispatch) => {
// 	dispatch(setLoading(true));
// 	try {
// 		await setStorageItem(USER_KEY, data);
// 		dispatch(setUserDetailsDirect(data));
// 	} catch (err) {
// 		dispatch(setError(err.message));
// 	} finally {
// 		dispatch(setLoading(false));
// 	}
// };

// export const updateUserDetailsPartial = (partial) => async (dispatch) => {
// 	dispatch(setLoading(true));
// 	try {
// 		const updated = await updateStorageItem(USER_KEY, partial);
// 		dispatch(setUserDetailsDirect(updated));
// 	} catch (err) {
// 		dispatch(setError(err.message));
// 	} finally {
// 		dispatch(setLoading(false));
// 	}
// };

// export const removeAllData = () => async (dispatch) => {
// 	dispatch(setLoading(true));
// 	try {
// 		await removeStorageItem(USER_KEY);
// 		await removeStorageItem(LANGUAGE_KEY);
// 		dispatch(clearUser());
// 	} catch (err) {
// 		dispatch(setError(err.message));
// 	} finally {
// 		dispatch(setLoading(false));
// 	}
// };

// export const saveLanguage = (lang) => async (dispatch) => {
// 	try {
// 		await setStorageItem(LANGUAGE_KEY, lang);
// 		dispatch(setLanguageAction(lang));
// 	} catch (err) {
// 		dispatch(setError(err.message));
// 	}
// };

// export const Connection_type =
// 	(serial_no, RetrievedData, connection_data, type) => async (dispatch) => {
// 		try {
// 			const connectionUpdate = await connectivityStateUpdate(
// 				serial_no,
// 				RetrievedData,
// 				type,
// 				connection_data,
// 			);

// 			dispatch(setConnection(connectionUpdate));
// 		} catch (error) {
// 			return;
// 		}
// 	};

// export const UpdateAssociativeDevice = (data) => (dispatch) => {
// 	try {
// 		console.warn("data in action", data);
// 		dispatch(setAssociativeDevice(data));
// 	} catch (error) {
// 		return;
// 	}
// };

// export const settingInfoUpdate = (data) => {
// 	try {
// 		dispatch(setSetingsDetails(data));
// 	} catch (error) {
// 		return;
// 	}
// };

// export const UpdateDeviceData = (data) => async (dispatch, getState) => {
// 	try {
// 		const prevData = getState().associativeDevice || [];

// 		const updatedDevices = prevData.map((dev) =>
// 			dev.serial_no === data.serial_no ? data : dev,
// 		);

// 		dispatch(setAssociativeDevice(updatedDevices));
// 	} catch (error) {
// 		// optional error handling
// 	}
// };

// export const PeriodicData_Structure_Form = (data) => async (dispatch) => {
// 	try {
// 		dispatch(setPeriodicData(data));
// 	} catch (error) {
// 		return;
// 	}
// };

// export const DeviceState = (data, serial_no) => (dispatch) => {
// 	try {
// 		const deviceState = {
// 			deviceStateType: data,
// 			serial_no: serial_no,
// 		};
// 		dispatch(setDeviceState(deviceState));
// 	} catch (error) {
// 		console.log("device state redux error", error);
// 		return;
// 	}
// };

// export const OnOff_Structure_Form =
// 	async (serial_no, RetrievedData, prevData) => (dispatch) => {
// 		try {
// 			const onOffUpdate = updateSpecificDevice(serial_no, RetrievedData, prevData);
// 			dispatch(setOnOffState(onOffUpdate));
// 		} catch (error) {
// 			return;
// 		}
// 	};
