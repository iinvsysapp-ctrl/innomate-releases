import { Alert, PermissionsAndroid, Platform } from "react-native";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import { offline_msg_info_json } from "../Application_Configuration_Modules/commonFunctions/functionJson";
import { SUB_URL } from "../constants";
import { APP_CONFIG } from "@packages/shared";
import { socketEmit_Events } from "../InstantSocket/InstantSocketIntialize";
import ReactNativeBlobUtil from "react-native-blob-util";
import { apiService } from "@packages/shared";

const getSerialNumbers = async (last_time_sync_data) => {
	try {
		const payload = {
			baseUrl: APP_CONFIG.BASEURL1,
			url: `latest_timestamp`,
			data: last_time_sync_data,
		};
		return await apiService(payload);
	} catch (error) {
		throw new Error("Unable to fetch scene serial numbers", error);
	}
};

export const refreshAnalytics = async (last_time_sync_data, setUpdateStatus) => {
	try {
		const response = await getSerialNumbers(last_time_sync_data);
		if (!(response?.status >= 200 && response?.status <= 299)) {
			throw new Error(`Invalid response status: ${response?.status}`);
		}

		const data = response?.data;
		if (!data) throw new Error("Analytics data not found");

		if (!Array.isArray(data.latest) || data.latest === 0) {
			toastShow("No devices found");
			return;
		}

		const socketFrame = {
			user_id: last_time_sync_data?.user_id,
			device_info: [],
		};

		for (const value of data.latest) {
			var { frame } = await offline_msg_info_json(
				value?.latest_swt_on_time + value?.latest_swt_on_off_dur || 0,
				1,
			);
			socketFrame.device_info.push({
				serial_no: value.serial_no,
				frame: frame,
			});
		}

		if (socketFrame.device_info.length > 0) {
			socketEmit_Events(socketFrame, "5");
		}
	} catch (err) {
		setUpdateStatus && setUpdateStatus(false);
	}
};

export const fetchChildren = async (_id = null, user_id = null, share_status = null) => {
	return new Promise(async (resolve) => {
		const payload = {
			method: "get",
			url:
				_id != null
					? `${SUB_URL.ANALYTICS_GET_HIERARCHY}?location_id=${_id}&shared=${
							share_status ? true : false
					  }&assignedFrom=${user_id}`
					: `${SUB_URL.ANALYTICS_GET_HIERARCHY}?shared=false`,
		};

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			resolve(response?.data);
		} else {
			resolve([]);
		}
	});
};
export const fetchShareUserChildren = async (_id = null) => {
	return new Promise(async (resolve) => {
		const payload = {
			method: "post",
			url: SUB_URL.ANALYTICS_SHARE_HIERARCHY_LEVEL,
			data: {
				assignedFrom: _id,
			},
		};

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			resolve(response?.data?.locations);
		} else {
			resolve([]);
		}
	});
};

export const getTopHierarchyListAPI = async (shareScreenInfo) => {
	if (shareScreenInfo?.isSharedScreen) {
		let sharedChildren = await fetchShareUserChildren(shareScreenInfo?.user_id);
		if (sharedChildren?.length > 0) {
			return sharedChildren;
		}
	} else {
		let children = await fetchChildren();
		if (children?.data?.length > 0) {
			return children?.data;
		}
	}
};

export const getFinalSelectedObject = async (nodes) => {
	if (nodes.length === 0) return null;

	for (let i = nodes.length - 1; i >= 0; i--) {
		const node = nodes[i];

		// Switch is selected
		if (node?.isSwitchLevel && node?.selected && i > 0) {
			const deviceNode = nodes[i - 1];
			return {
				device_id: deviceNode?.selected?._id || null,
				switch_id: node.selected._id,
				//  node_type: node.selected.node_type,
				node_type: deviceNode?.selected?.node_type,
				selected: node.selected,
			};
		}

		// Device is selected
		if (node?.isDeviceSelection && node?.selected) {
			return {
				device_id: node.selected._id,
				device_location_id: node?._id,
			};
		}

		// General selection (e.g. room, floor, etc.)
		if (node?.selected) {
			return {
				selected: node.selected,
			};
		}
	}

	return null;
};

export const epoch_To_Date_Conversion = (data) => {
	// Create a new Date object from the timestamp
	const dateEpoch = new Date(data);

	// Format it to the desired format YYYY-DD-MM
	const formattedDate = `${dateEpoch.getFullYear()}-${String(dateEpoch.getMonth() + 1).padStart(
		2,
		"0",
	)}-${String(dateEpoch.getDate()).padStart(2, "0")}`;
	return formattedDate;
	// Output: 2023-07-08
};

export const downloadExcel = async (url) => {
	try {
		/* ---------- ANDROID PERMISSION ---------- */
		if (Platform.OS === "android" && Platform.Version < 33) {
			const granted = await PermissionsAndroid.request(
				PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
			);
			if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
				Alert.alert("Storage permission denied");
				return;
			}
		}

		const { fs, config } = ReactNativeBlobUtil;
		const fileName = `Statistics_Report_${Date.now()}.xlsx`;

		const filePath =
			Platform.OS === "android"
				? `${fs.dirs.DownloadDir}/${fileName}`
				: `${fs.dirs.DocumentDir}/${fileName}`;

		/* ---------- DOWNLOAD CONFIG ---------- */
		const options =
			Platform.OS === "android"
				? {
						fileCache: true,
						addAndroidDownloads: {
							useDownloadManager: true,
							notification: true,
							path: filePath,
							title: fileName,
							description: "Downloading Excel report",
							mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
						},
				  }
				: {
						fileCache: true,
						path: filePath,
				  };

		/* ---------- DOWNLOAD ---------- */
		await config(options).fetch("GET", url);

		Alert.alert(
			"Download completed",
			Platform.OS === "android"
				? "File saved in Downloads folder"
				: "File saved in Files → On My iPhone",
		);
	} catch (error) {
		console.error("Excel download failed", error);
		Alert.alert("Download failed");
	}
};
