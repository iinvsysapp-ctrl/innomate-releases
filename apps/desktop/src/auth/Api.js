import { Navigate } from "react-router-dom";
import { store } from "@packages/shared";
import { saveConsoles } from "../core/logManager.js";
import { API, ERROR, INFO } from ".././core/Constant.js";

let globalShowError = null;

// Initialize the error handler
export const initializeErrorHandler = (showError) => {
	globalShowError = showError;
};

// Helper function to handle API errors
const handleApiError = (error) => {
	// Check if it's a network error
	if (!error.response || error.code === "ECONNABORTED" || error.message === "Network Error") {
		console.log("Network error detected:", error.message);
		if (globalShowError) {
			globalShowError(); // Just show error, no retry
		}
	} else {
		console.warn("API error:", error.response?.status || error.message);
	}
	throw error;
};

// getApiCall with automatic error handling
export const getApiCall = async (data, path) => {
	try {
		console.log(
			`${INFO} ${API} getApiCall function called payload path, data : ${JSON.stringify(
				path,
			)} ${JSON.stringify(data)}`,
		);

		const response = await window.electron.makeHttpsGetRequest(path, data);

		console.log(
			`${INFO} ${API} getApiCall function called response  : ${JSON.stringify(response.body)}`,
		);
		return response;
	} catch (error) {
		console.log(
			`${ERROR} ${API} getApiCall function called response ERROR : ${JSON.stringify(error)}`,
		);
		handleApiError(error);
	}
};

// postApiCall with automatic error handling
export const postApiCall = async (data, path, tokenID = undefined) => {
	var token = tokenID ? tokenID : await store.getState().authToken;
	token = token ? token : "";

	try {
		saveConsoles(
			`${INFO} ${API} postAPICall function called payload token, path, data : ${JSON.stringify(
				token,
			)} ${JSON.stringify(path)} ${JSON.stringify(data)}`,
		);

		const response = await window.electron.makeHttpsPostRequestLoginLogout(
			"/" + path,
			data,
			token,
		);

		console.log("response login", response);
		saveConsoles(
			`${INFO} ${API} postAPICall function called response response.statusCode, response.headers, response.body : ${JSON.stringify(
				response.statusCode,
			)} ${JSON.stringify(response.headers)} ${response.body}`,
		);
		return response;
	} catch (error) {
		saveConsoles(
			`${ERROR} ${API} postAPICall function called response ERROR : ${JSON.stringify(error)}`,
		);
		handleApiError(error);
	}
};

// deleteApiCall with automatic error handling
export const deleteApiCall = async (data, path, tokenID = undefined) => {
	let token = tokenID ? tokenID : await store.getState().authToken;
	token = token ? token : "";

	try {
		saveConsoles(
			`${INFO} ${API} deleteApiCall function called payload token, path, data : ${JSON.stringify(
				token,
			)} ${JSON.stringify(path)} ${JSON.stringify(data)}`,
		);

		const response = await window.electron.makeHttpsDeleteRequest("/" + path, data, token);

		console.log("response delete", response);
		saveConsoles(
			`${INFO} ${API} deleteApiCall function called response statusCode, headers, body : ${JSON.stringify(
				response.statusCode,
			)} ${JSON.stringify(response.headers)} ${JSON.stringify(response.body)}`,
		);
		return response;
	} catch (error) {
		saveConsoles(
			`${ERROR} ${API} deleteApiCall function called ERROR : ${JSON.stringify(error)}`,
		);
		handleApiError(error);
	}
};

// getApiCallWithBaseUrl with automatic error handling
export const getApiCallWithBaseUrl = async (baseUrl, subUrl) => {
	try {
		console.log(
			`${INFO} ${API} getApiCallWithBaseUrl function called payload path, data : ${JSON.stringify(
				baseUrl,
			)} ${JSON.stringify(subUrl)}`,
		);

		const response = await window.electron.makeHttpsGetRequestWithBaseUrl(baseUrl, subUrl);

		console.log(
			`${INFO} ${API} getApiCall function called response  : ${JSON.stringify(response.body)}`,
		);
		return response;
	} catch (error) {
		console.log(
			`${ERROR} ${API} getApiCall function called response ERROR : ${JSON.stringify(error)}`,
		);
		handleApiError(error);
	}
};

// analyticsPostApiCall with automatic error handling
export const analyticsPostApiCall = async (data, path) => {
	var token = await store.getState().authToken;
	token = token ? token : "";

	try {
		saveConsoles(
			`${INFO} ${API} analyticsPostApiCall function called payload : ${JSON.stringify(
				token,
			)} ${JSON.stringify(path)} ${JSON.stringify(data)}`,
		);

		const response = await window.electron.makeHttpsPostRequestStatistics(
			"/web/" + path,
			data,
			token,
		);

		saveConsoles(
			`${INFO} ${API} analyticsPostApiCall function called response  ${JSON.stringify(
				response.statusCode,
			)} ${JSON.stringify(response.headers)} ${response.body}`,
		);
		return response.body;
	} catch (error) {
		saveConsoles(
			`${ERROR} ${API} analyticsPostApiCall function called response ERROR : ${JSON.stringify(
				error,
			)}`,
		);
		handleApiError(error);
	}
};

const loginAuthenticated = () => {
	let userId = sessionStorage.getItem("otpData") ? true : false;
	return userId !== false;
};

const loginUnAuthenticated = () => {
	let userId = sessionStorage.getItem("otpData") ? true : false;
	return userId !== true;
};

export const ProtectedRoutes = ({ element }) => {
	if (loginAuthenticated()) {
		return element;
	} else {
		return <Navigate to="/" />;
	}
};

export const UnProtectedRoutes = ({ element }) => {
	if (loginUnAuthenticated()) {
		return element;
	} else {
		return <Navigate to="/" />;
	}
};
