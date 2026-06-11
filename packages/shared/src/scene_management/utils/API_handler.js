import { apiService, toastSuccess } from "@packages/shared";
import { SCENE_APIS } from "../config";

const getAllScene = async () => {
	const payload = {
		url: SCENE_APIS.GET_SCENE_LIST,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (!response) throw new Error("Network error");
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.scenes || [];
	}
	return [];
};

const getSceneSerialNumbers = async (sceneId) => {
	try {
		const payload = {
			method: "get",
			url: `${SCENE_APIS.GET_SCENE_SERIAL_NUMBERS}?scene_id=${sceneId}`,
		};
		return await apiService(payload);
	} catch (error) {
		console.error(error);
	}
};

const mapSceneData = async (flag, scene_id, pageNum) => {
	const payload = {
		url: `v3/scenes/mapping-with-switches?scene_id=${scene_id}&mapped_only=${flag}&page=${pageNum}&limit=10`,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (!response) throw new Error("Network error");
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || {};
	}
	return { data: [], total_pages: 1 };
};

const removeScene = async (scene_id) => {
	const payload = {
		method: "delete",
		url: `${SCENE_APIS.REMOVE_SCENE}?scene_id=${scene_id}`,
		data: "",
	};

	const response = await apiService(payload);
	return response;
};
const getAddedSceneData = async (scene_id, pageNum) => {
	const payload = {
		method: "get",
		url: `v3/get-user-switches?scene_id=${scene_id}&page=${pageNum}&limit=10`,
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || {};
	}
};

const getInitialSceneData = async (pageNum) => {
	const payload = {
		method: "get",
		url: `v3/scenes/locations-with-devices/?page=${pageNum}&limit=10`,
		data: "",
	};
	const response = await apiService(payload);
	if (!response) throw new Error("Network error");
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || {};
	}
};

const updateSceneData = async (scene_id, data) => {
	const payload = {
		url: `v3/scenes/update-scene?scene_id=${scene_id}`,
		method: "put",
		data: { scene_id: scene_id, ...data },
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		toastSuccess("Scene Updated Successfully");
	}
};

const createSceneData = async (data) => {
	const payload = { url: "v3/scenes/create", data: data };
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		toastSuccess("Scene Created Successfully");
	}
};

const updateDimmerData = async (sceneId) => {
	const payload = {
		url: `v3/scenes/update-dimmer?scene_id=${sceneId}`,
		method: "put",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
	}
};

export {
	getAllScene,
	getSceneSerialNumbers,
	mapSceneData,
	removeScene,
	getAddedSceneData,
	getInitialSceneData,
	updateSceneData,
	createSceneData,
	updateDimmerData,
};
