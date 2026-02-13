import AsyncStorage from "@react-native-async-storage/async-storage";
import {
	getAsyncStorage,
	removeAsyncStorage,
	setAsyncStorage,
} from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import { lightTheme } from "../config/theme";
import { ON_BOARDING, USERTOKEN } from "../constants";
import {
	allpanelStateUpdate,
	connectivityStateUpdate,
	loadingStateUpdate,
	onOffStateUpdate,
	panelStateUpdate,
	remove_StateUpdate,
	removeLoadingHandler,
} from "../Store/appStateHandler";
import { store } from "./store";
import { setSwitchesDetails_Temp } from "../Application_Configuration_Modules/pojoFile/common_pojo";

const [
	PERIODIC_DATA,
	CONNECTION_TYPE,
	LOGOUT,
	GUESTLOGIN,
	ADDDEVICE,
	DELETEDEVICE,
	ONOFF,
	LOADING,
	DEVICESTATUS,
	DEVICESTATEUPDATE,
	ALLDEVICESTATE,
	LANGUAGE,
	USERDETAILS,
	SHOW_UPDATE_SCREEN,
	HIDE_UPDATE_SCREEN,
	APP_THEME,
	USER_TOKEN,
	ONBOARDING,
	PROFILE_INFO,
	SHARESCREEN,
	PANELINFO,
	LOADER,
	SETTINGINFO,
	SYSTEM_INFO,
	ANALYTICS_CARD_STATE,
] = [
	"PERIODIC_DATA",
	"CONNECTION_TYPE",
	"LOGOUT",
	"GUESTLOGIN",
	"ADDDEVICE",
	"DELETEDEVICE",
	"ONOFF",
	"LOADING",
	"DEVICESTATUS",
	"DEVICESTATEUPDATE",
	"ALLDEVICESTATE",
	"LANGUAGE",
	"USERDETAILS",
	"SHOW_UPDATE_SCREEN",
	"HIDE_UPDATE_SCREEN",
	"APP_THEME",
	"USER_TOKEN",
	"ONBOARDING",
	"PROFILE_INFO",
	"SHARESCREEN",
	"PANELINFO",
	"LOADER",
	"SETTINGINFO",
	"SYSTEM_INFO",
	"ANALYTICS_CARD_STATE",
];

const initialState = {
	periodic_data: {},
	onOff_data: {},
	connection_type: {},
	loading_data: {},
	showUpdateScreen: false,
	app_theme: lightTheme,
	user_token: null,
	onboarding: false,
	profileInfo: {},
	shareScreen: {},
	panelInfo: {},
	loaderInfo: false,
	isTablet: false,
	settingsDetails: {},
	analytics_card_update: {
		cardData: "energy",
		prevCardState: "",
		energyTargetTime: 0,
		durationTargetTime: 0,
		device_id: null,
		switchId: null,
	},
};

const analyticsCardUpdate = (data) => {
	return async (dispatch) => {
		dispatch({
			type: ANALYTICS_CARD_STATE,
			analytics_card_update: data,
		});
	};
};

const updateApptheme = (data) => {
	return {
		type: APP_THEME,
		app_theme: data,
	};
};
const profileInfoAction = (data) => {
	return {
		type: PROFILE_INFO,
		profileInfo: data,
	};
};
const screenSharedAction = async (data) => {
	await AsyncStorage.setItem("SCREEN_SHARED", JSON.stringify(data));
	return {
		type: SHARESCREEN,
		shareScreen: data,
	};
};

const screenSharedActionUpdate = async () => {
	let SHARED_DATA = await AsyncStorage.getItem("SCREEN_SHARED");
	return {
		type: SHARESCREEN,
		shareScreen: SHARED_DATA ? JSON.parse(SHARED_DATA) : {},
	};
};

const screenSharedActionRemove = async () => {
	removeAsyncStorage(["SCREEN_SHARED"]);
	return {
		type: SHARESCREEN,
		shareScreen: {},
	};
};

const getUserToken = async () => {
	let token = await AsyncStorage.getItem(USERTOKEN);

	return {
		type: USER_TOKEN,
		user_token: token,
	};
};

const getOnboarding = async () => {
	let status = await getAsyncStorage(ON_BOARDING);

	return {
		type: ONBOARDING,
		onboarding: status,
	};
};

const setSystemInfo = async (data) => {
	return {
		type: SYSTEM_INFO,
		isTablet: data,
	};
};

const setOnboarding = (data) => {
	setAsyncStorage([ON_BOARDING], [data]);

	return {
		type: ONBOARDING,
		onboarding: data,
	};
};

const setUserToken = async (data) => {
	await setAsyncStorage([USERTOKEN], [data]);

	return {
		type: USER_TOKEN,
		user_token: data,
	};
};

const removeUserToken = () => {
	return {
		type: USER_TOKEN,
		user_token: null,
	};
};

const PeriodicData_Structure_Form = async (RetrievedData) => {
	return {
		type: PERIODIC_DATA,
		periodic_data: RetrievedData,
	};
};

const OnOff_Structure_Form = async (serial_no, RetrievedData, prevData) => {
	try {
		const onOffUpdate = await onOffStateUpdate(serial_no, RetrievedData, prevData);
		return {
			type: ONOFF,
			onOff_data: onOffUpdate,
		};
	} catch (error) {
		return;
	}
};

const Loading_Structure_Form = async (serial_no, RetrievedData, switchId) => {
	const loading_status = store.getState().Loading_status.loading_data;

	try {
		const loadingUpdate = await loadingStateUpdate(
			serial_no,
			RetrievedData,
			loading_status,
			switchId,
		);
		return {
			type: LOADING,
			loading_data: loadingUpdate,
		};
	} catch (error) {
		return;
	}
};

const removeLoadingRedux = async (serial_no) => {
	const loading_status = store.getState().Loading_status.loading_data;

	try {
		const loadingUpdate = await removeLoadingHandler(serial_no, loading_status);
		return {
			type: LOADING,
			loading_data: loadingUpdate,
		};
	} catch (error) {
		return;
	}
};

const Remove_Loader_Data = async () => {
	try {
		return {
			type: LOADING,
			loading_data: {},
		};
	} catch (error) {
		return;
	}
};

const Connection_type = async (serial_no, RetrievedData, connection_data, type) => {
	try {
		const connectionUpdate = await connectivityStateUpdate(
			serial_no,
			RetrievedData,
			type,
			connection_data,
		);

		return {
			type: CONNECTION_TYPE,
			connection_type: connectionUpdate,
		};
	} catch (error) {
		return;
	}
};

const remove_AllConnection = () => {
	try {
		return {
			type: CONNECTION_TYPE,
			connection_type: {},
		};
	} catch (error) {
		return error;
	}
};

const Remove_connectivity_Update = async (serial_no) => {
	const prevData = store.getState().Connection_type_status.connection_type;

	try {
		const connectionUpdate = await remove_StateUpdate(prevData, serial_no);

		return {
			type: CONNECTION_TYPE,
			connection_type: connectionUpdate,
		};
	} catch (error) {
		return error;
	}
};

const showUpdateScreen = () => ({
	type: SHOW_UPDATE_SCREEN,
});

const hideUpdateScreen = () => ({
	type: HIDE_UPDATE_SCREEN,
});

const PanelInformation_Update = async (serial_no, switchesInfo, prevData) => {
	try {
		const switchesInfoUpdate = await panelStateUpdate(serial_no, switchesInfo, prevData);
		return {
			type: PANELINFO,
			switchesInfo: switchesInfoUpdate,
		};
	} catch (error) {
		return error;
	}
};

const PanelAllInformation_Update = async (switchesInfo) => {
	try {
		const switchesInfoUpdate = await allpanelStateUpdate(switchesInfo);
		return {
			type: PANELINFO,
			switchesInfo: switchesInfoUpdate,
		};
	} catch (error) {
		return error;
	}
};

const LoaderInfoUpdate = (connectivityLoader) => {
	return {
		type: LOADER,
		loaderInfo: connectivityLoader,
	};
};

const settingInfoUpdate = (settingData) => {
	return {
		type: SETTINGINFO,
		settingsDetails: settingData,
	};
};

export {
	PERIODIC_DATA,
	CONNECTION_TYPE,
	initialState,
	LOGOUT,
	GUESTLOGIN,
	ADDDEVICE,
	DELETEDEVICE,
	ONOFF,
	LOADING,
	DEVICESTATUS,
	DEVICESTATEUPDATE,
	ALLDEVICESTATE,
	LANGUAGE,
	USERDETAILS,
	SHOW_UPDATE_SCREEN,
	HIDE_UPDATE_SCREEN,
	APP_THEME,
	USER_TOKEN,
	ONBOARDING,
	PROFILE_INFO,
	SHARESCREEN,
	PANELINFO,
	LOADER,
	SETTINGINFO,
	SYSTEM_INFO,
	ANALYTICS_CARD_STATE,
	PeriodicData_Structure_Form,
	Connection_type,
	OnOff_Structure_Form,
	Loading_Structure_Form,
	Remove_connectivity_Update,
	showUpdateScreen,
	hideUpdateScreen,
	updateApptheme,
	getUserToken,
	setUserToken,
	removeUserToken,
	getOnboarding,
	setOnboarding,
	profileInfoAction,
	screenSharedAction,
	screenSharedActionUpdate,
	screenSharedActionRemove,
	PanelInformation_Update,
	PanelAllInformation_Update,
	LoaderInfoUpdate,
	settingInfoUpdate,
	setSystemInfo,
	Remove_Loader_Data,
	analyticsCardUpdate,
	removeLoadingRedux,
	remove_AllConnection,
};
