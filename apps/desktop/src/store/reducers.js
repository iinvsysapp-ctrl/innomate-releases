// src/reducers/index.js
const initialState = {
	associativeDevice: [],
	user_token: null,
	userDetails: null,
	smokeDectorAlaramSound: null,
	authToken: null,
	seletedId: null,
	panelInfo: {},
	periodic_data: {},
	loader: {},
	deviceState: {},
	onOff_data: {},
	selectedDevice: {
		device_info: null,
		index: null,
		serialNumber: null,
	},
	settingsDetails: {},
};

const rootReducer = (state = initialState, action) => {
	switch (action.type) {
		case "ASSOCIATIVEDEVICE":
			return {
				...state,
				associativeDevice: [...action.payload],
			};
		case "SELECTED_DEVICE":
			return {
				...state,
				selectedDevice: {
					device_info: action.payload.device_info,
					index: action.payload.index,
					serialNumber: action.payload.serialNumber,
				},
			};

		case "CLEAR_SELECTED_DEVICE":
			return {
				...state,
				selectedDevice: {
					device_info: null,
					index: null,
					serialNumber: null,
				},
			};
		case "SELECTEDID":
			return { ...state, seletedId: action.payload };
		case "LOGOUT":
			return { ...state, associativeDevice: action.payload };
		case "USERTOKEN":
			return { ...state, user_token: action.payload };
		case "USER_DETAILS":
			return { ...state, userDetails: { ...action.payload } };
		case "SMOKE_SOUND":
			return { ...state, smokeDectorAlaramSound: action.payload };
		case "AUTH_TOKEN":
			return { ...state, authToken: action.payload };

		case "DEVICE_STATE":
			return {
				...state,
				deviceState: {
					...state.deviceState,
					[action.deviceState.serial_no]: action.deviceState || {},
				},
			};
		case "LOADER":
			return {
				...state,
				loader: {
					...state.loader,
					...(action.loader || {}),
				},
			};

		case "PANEL_INFO":
			return {
				...state,
				panelInfo: action.panelInfo,
			};
		case "PERIODIC_DATA":
			return {
				...state,
				periodic_data: {
					...state.periodic_data,
					...(action.periodic_data || {}),
				},
			};
		case "ONOFF":
			return {
				...state,
				onOff_data: {
					...state.onOff_data,
					...(action.onOff_data || {}),
				},
			};
		case "SETTINGS":
			return {
				...state,
				settingsDetails: {
					...state.settingsDetails,
					...(action.settingsDetails || {}),
				},
			};

		case "ALL_STATE_UPDATE":
			return {
				...state,
				authToken: action.authToken ?? state.authToken,
				user_token: action.user_token ?? state.user_token,
				associativeDevice: action.associativeDevice ?? state.associativeDevice,
				userDetails: action.userDetails ?? state.userDetails,
				seletedId: action.seletedId ?? state.seletedId,
				periodic_data: action.periodic_data ?? state.periodic_data, // keep old value
				panelInfo: action.panelInfo ?? state.panelInfo,
			};
		default:
			return state;
	}
};

export default rootReducer;
