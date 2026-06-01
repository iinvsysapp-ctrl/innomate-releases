import { apiService, toastSuccess, log } from "@packages/shared";
import { SCENE_APIS } from "../config";

const getAllScene = async () => {
	try {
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
	} catch (error) {
		log.err("getAllScene: failed to fetch scene list", error);
		return null;
	}
};

const getSceneSerialNumbers = async (sceneId) => {
	try {
		const payload = {
			method: "get",
			url: `${SCENE_APIS.GET_SCENE_SERIAL_NUMBERS}?scene_id=${sceneId}`,
		};
		return await apiService(payload);
	} catch (error) {
		log.err("getSceneSerialNumbers: failed to fetch scene serial numbers", error);
	}
};

const mapSceneData = async (flag, scene_id, pageNum) => {
	try {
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
	} catch (error) {
		log.err("mapSceneData: failed to fetch scene mapping", error);
		return null;
	}
};

const removeScene = async (scene_id) => {
	try {
		const payload = {
			method: "delete",
			url: `${SCENE_APIS.REMOVE_SCENE}?scene_id=${scene_id}`,
			data: "",
		};

		const response = await apiService(payload);
		return response;
	} catch (error) {
		log.err("removeScene: failed to remove scene", error);
		return null;
	}
};
const getAddedSceneData = async (scene_id, pageNum) => {
	try {
		const payload = {
			method: "get",
			url: `v3/get-user-switches?scene_id=${scene_id}&page=${pageNum}&limit=10`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data || {};
		}
	} catch (error) {
		log.err("getAddedSceneData: failed to fetch added scene data", error);
		return null;
	}
};

const getInitialSceneData = async (pageNum) => {
	try {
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
	} catch (error) {
		log.err("getInitialSceneData: failed to fetch initial scene data", error);
		return null;
	}
};

const updateSceneData = async (scene_id, data) => {
	try {
		const payload = {
			url: `v3/scenes/update-scene?scene_id=${scene_id}`,
			method: "put",
			data: { scene_id: scene_id, ...data },
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			toastSuccess("Scene Updated Successfully");
		}
	} catch (error) {
		log.err("updateSceneData: failed to update scene", error);
		throw error;
	}
};

const createSceneData = async (data) => {
	try {
		const payload = { url: "v3/scenes/create", data: data };
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			toastSuccess("Scene Created Successfully");
		}
	} catch (error) {
		log.err("createSceneData: failed to create scene", error);
		throw error;
	}
};

const updateDimmerData = async (sceneId) => {
	try {
		const payload = {
			url: `v3/scenes/update-dimmer?scene_id=${sceneId}`,
			method: "put",
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
		}
	} catch (error) {
		log.err("updateDimmerData: failed to update dimmer data", error);
		return null;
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
