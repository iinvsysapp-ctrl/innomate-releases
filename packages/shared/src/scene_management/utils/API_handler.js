import { apiService } from "@packages/shared";
import { SCENE_APIS } from "../constant";

const getAllScene = async () => {
	const payload = {
		url: SCENE_APIS.GET_SCENE_LIST,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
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
		throw new Error("Unable to fetch scene serial numbers");
	}
};

const mapSceneData = async (scene_id, pageNum) => {
	const payload = {
		url: `users/get-scene-mapping?scene_id=${scene_id}&page=${pageNum}`,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || {};
	}
	return { sceneMapping: [], totalPages: 1 };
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

export { getAllScene, getSceneSerialNumbers, mapSceneData, removeScene };
